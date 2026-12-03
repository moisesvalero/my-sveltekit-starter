import { db } from '$lib/server/db/client';

export interface ConsumeCreditsParams {
  userId: string;
  amount: number;
  description?: string;
  metadata?: Record<string, unknown>;
}

export interface AddCreditsParams {
  userId: string;
  amount: number;
  description?: string;
  type?: 'PURCHASE' | 'ADJUSTMENT' | 'REFUND';
  metadata?: Record<string, unknown>;
}

export interface GrantPurchaseCreditsParams {
  userId: string;
  provider: 'STRIPE' | 'POLAR';
  paymentIntentId: string;
  productId: string;
  priceId: string;
  amountPaidInCents: number;
  currency?: string;
  credits: number;
  description: string;
  metadata?: Record<string, unknown>;
}

function assertPositiveInteger(amount: number, fieldName = 'Credit amount'): void {
  if (!Number.isSafeInteger(amount) || amount <= 0) {
    throw new Error(`${fieldName} must be a positive integer`);
  }
}

function serializeMetadata(metadata?: Record<string, unknown>) {
  return metadata ? JSON.parse(JSON.stringify(metadata)) : undefined;
}

export async function getCreditBalance(userId: string): Promise<number> {
  const record = await db.creditBalance.findUnique({
    where: { userId }
  });

  return record ? record.balance : 0;
}

export async function addCredits({
  userId,
  amount,
  description = 'Credits purchase',
  type = 'PURCHASE',
  metadata
}: AddCreditsParams) {
  assertPositiveInteger(amount);

  return db.$transaction(async (tx) => {
    const isPurchase = type === 'PURCHASE';
    const updated = await tx.creditBalance.upsert({
      where: { userId },
      create: {
        userId,
        balance: amount,
        totalPurchased: isPurchase ? amount : 0,
        totalConsumed: 0
      },
      update: {
        balance: { increment: amount },
        ...(isPurchase ? { totalPurchased: { increment: amount } } : {})
      }
    });

    const balanceAfter = updated.balance;
    const balanceBefore = balanceAfter - amount;

    await tx.creditTransaction.create({
      data: {
        balanceId: updated.id,
        type,
        amount,
        balanceBefore,
        balanceAfter,
        description,
        metadata: serializeMetadata(metadata)
      }
    });

    return updated;
  });
}

function isPrismaUniqueViolation(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as { code?: unknown }).code === 'P2002'
  );
}

/**
 * Idempotently records a payment purchase and grants credits inside a single atomic transaction.
 * Duplicate webhook deliveries with the same `(provider, paymentIntentId)` are safely ignored,
 * including simultaneous concurrent deliveries that race on the unique constraint (`P2002`).
 */
export async function grantPurchaseCredits({
  userId,
  provider,
  paymentIntentId,
  productId,
  priceId,
  amountPaidInCents,
  currency = 'usd',
  credits,
  description,
  metadata
}: GrantPurchaseCreditsParams): Promise<{ duplicated: boolean; balance: number }> {
  assertPositiveInteger(credits);

  if (!userId.trim() || !paymentIntentId.trim()) {
    throw new Error('userId and paymentIntentId are required');
  }

  const normalizedAmount =
    Number.isSafeInteger(amountPaidInCents) && amountPaidInCents >= 0 ? amountPaidInCents : 0;

  try {
    return await db.$transaction(async (tx) => {
      const existing = await tx.purchase.findUnique({
        where: {
          provider_paymentIntentId: {
            provider,
            paymentIntentId
          }
        }
      });

      if (existing) {
        const current = await tx.creditBalance.findUnique({ where: { userId } });
        return { duplicated: true, balance: current?.balance ?? 0 };
      }

      await tx.purchase.create({
        data: {
          userId,
          provider,
          paymentIntentId,
          productId,
          priceId,
          amount: normalizedAmount,
          currency: currency.toLowerCase(),
          status: 'COMPLETED',
          metadata: serializeMetadata(metadata)
        }
      });

      const updated = await tx.creditBalance.upsert({
        where: { userId },
        create: {
          userId,
          balance: credits,
          totalPurchased: credits,
          totalConsumed: 0
        },
        update: {
          balance: { increment: credits },
          totalPurchased: { increment: credits }
        }
      });

      const balanceAfter = updated.balance;
      const balanceBefore = balanceAfter - credits;

      await tx.creditTransaction.create({
        data: {
          balanceId: updated.id,
          type: 'PURCHASE',
          amount: credits,
          balanceBefore,
          balanceAfter,
          description,
          metadata: serializeMetadata({ ...metadata, provider, paymentIntentId })
        }
      });

      return { duplicated: false, balance: balanceAfter };
    });
  } catch (error) {
    if (isPrismaUniqueViolation(error)) {
      const current = await getCreditBalance(userId);
      return { duplicated: true, balance: current };
    }
    throw error;
  }
}

export async function consumeCredits({
  userId,
  amount,
  description = 'Service consumption',
  metadata
}: ConsumeCreditsParams): Promise<{
  success: boolean;
  balance: number;
  error?: string;
}> {
  assertPositiveInteger(amount);

  return db.$transaction(async (tx) => {
    const decremented = await tx.creditBalance.updateMany({
      where: {
        userId,
        balance: { gte: amount }
      },
      data: {
        balance: { decrement: amount },
        totalConsumed: { increment: amount }
      }
    });

    if (decremented.count === 0) {
      const existing = await tx.creditBalance.findUnique({
        where: { userId }
      });

      return {
        success: false,
        balance: existing?.balance ?? 0,
        error: 'Insufficient credits'
      };
    }

    const updated = await tx.creditBalance.findUniqueOrThrow({
      where: { userId }
    });

    const balanceAfter = updated.balance;
    const balanceBefore = balanceAfter + amount;

    await tx.creditTransaction.create({
      data: {
        balanceId: updated.id,
        type: 'CONSUMPTION',
        amount,
        balanceBefore,
        balanceAfter,
        description,
        metadata: serializeMetadata(metadata)
      }
    });

    return {
      success: true,
      balance: balanceAfter
    };
  });
}
