import { beforeEach, describe, expect, it, vi } from 'vitest';

const mockTx = {
  creditBalance: {
    upsert: vi.fn(),
    updateMany: vi.fn(),
    findUnique: vi.fn(),
    findUniqueOrThrow: vi.fn()
  },
  creditTransaction: {
    create: vi.fn()
  },
  purchase: {
    findUnique: vi.fn(),
    create: vi.fn()
  }
};

vi.mock('$lib/server/db/client', () => ({
  db: {
    creditBalance: {
      findUnique: vi.fn()
    },
    $transaction: vi.fn(async (cb: (tx: typeof mockTx) => Promise<unknown>) => cb(mockTx))
  }
}));

import { addCredits, consumeCredits, grantPurchaseCredits } from './credits';

describe('atomic credit ledger', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('rejects non-positive, fractional, or NaN credit amounts', async () => {
    for (const invalid of [0, -10, 1.5, Number.NaN, Number.POSITIVE_INFINITY]) {
      await expect(addCredits({ userId: 'u1', amount: invalid })).rejects.toThrow(
        /positive integer/i
      );
      await expect(consumeCredits({ userId: 'u1', amount: invalid })).rejects.toThrow(
        /positive integer/i
      );
    }
  });

  it('does not increment totalPurchased on REFUND or ADJUSTMENT', async () => {
    mockTx.creditBalance.upsert.mockResolvedValue({ id: 'cb1', userId: 'u1', balance: 150 });
    mockTx.creditTransaction.create.mockResolvedValue({ id: 'tx1' });

    await addCredits({ userId: 'u1', amount: 50, type: 'REFUND' });

    const upsertArg = mockTx.creditBalance.upsert.mock.calls[0][0];
    expect(upsertArg.create.totalPurchased).toBe(0);
    expect(upsertArg.update).toEqual({ balance: { increment: 50 } });
  });

  it('uses atomic conditional updateMany for consumeCredits and rejects insufficient balance', async () => {
    mockTx.creditBalance.updateMany.mockResolvedValue({ count: 0 });
    mockTx.creditBalance.findUnique.mockResolvedValue({ balance: 10 });

    const result = await consumeCredits({ userId: 'u1', amount: 50 });

    expect(mockTx.creditBalance.updateMany).toHaveBeenCalledWith({
      where: { userId: 'u1', balance: { gte: 50 } },
      data: { balance: { decrement: 50 }, totalConsumed: { increment: 50 } }
    });
    expect(result).toEqual({ success: false, balance: 10, error: 'Insufficient credits' });
    expect(mockTx.creditTransaction.create).not.toHaveBeenCalled();
  });

  it('records transaction with exact before/after balance when consumeCredits succeeds', async () => {
    mockTx.creditBalance.updateMany.mockResolvedValue({ count: 1 });
    mockTx.creditBalance.findUniqueOrThrow.mockResolvedValue({ id: 'cb1', balance: 75 });
    mockTx.creditTransaction.create.mockResolvedValue({ id: 'tx2' });

    const result = await consumeCredits({ userId: 'u1', amount: 25 });

    expect(result).toEqual({ success: true, balance: 75 });
    expect(mockTx.creditTransaction.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          balanceBefore: 100,
          balanceAfter: 75,
          amount: 25,
          type: 'CONSUMPTION'
        })
      })
    );
  });

  it('skips duplicate webhook deliveries idempotently in grantPurchaseCredits', async () => {
    mockTx.purchase.findUnique.mockResolvedValue({ id: 'p_existing' });
    mockTx.creditBalance.findUnique.mockResolvedValue({ balance: 500 });

    const result = await grantPurchaseCredits({
      userId: 'u1',
      provider: 'STRIPE',
      paymentIntentId: 'pi_123',
      productId: 'pack-pro',
      priceId: 'price_123',
      amountPaidInCents: 4000,
      credits: 500,
      description: 'Stripe order'
    });

    expect(result).toEqual({ duplicated: true, balance: 500 });
    expect(mockTx.purchase.create).not.toHaveBeenCalled();
    expect(mockTx.creditBalance.upsert).not.toHaveBeenCalled();
  });

  it('handles concurrent P2002 unique constraint races idempotently in grantPurchaseCredits', async () => {
    mockTx.purchase.findUnique.mockResolvedValue(null);
    mockTx.purchase.create.mockRejectedValue({ code: 'P2002' });
    const { db } = await import('$lib/server/db/client');
    vi.mocked(db.creditBalance.findUnique).mockResolvedValue({ balance: 500 } as never);

    const result = await grantPurchaseCredits({
      userId: 'u1',
      provider: 'POLAR',
      paymentIntentId: 'ord_race',
      productId: 'pack-pro',
      priceId: 'price_pro',
      amountPaidInCents: 4000,
      credits: 500,
      description: 'Polar order'
    });

    expect(result).toEqual({ duplicated: true, balance: 500 });
  });
});
