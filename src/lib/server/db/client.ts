import { building, dev } from '$app/environment';
import { env } from '$env/dynamic/private';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '$generated/prisma/client';

const DEV_FALLBACK_URL = 'postgresql://postgres:password@localhost:5432/sveltekit_agent_db';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function createPrismaClient(): PrismaClient {
  const connectionString = env.DATABASE_URL || (building || dev ? DEV_FALLBACK_URL : '');

  if (!connectionString) {
    throw new Error('DATABASE_URL environment variable is required in production');
  }

  const adapter = new PrismaPg({ connectionString });
  return new PrismaClient({
    adapter,
    log: dev ? ['error', 'warn'] : ['error']
  });
}

export function getDb(): PrismaClient {
  if (!globalForPrisma.prisma) {
    globalForPrisma.prisma = createPrismaClient();
  }
  return globalForPrisma.prisma;
}

/**
 * Lazy Proxy over the singleton PrismaClient so importing server modules
 * never opens a PostgreSQL pool during build or on public routes without DB usage.
 */
export const db: PrismaClient = new Proxy({} as PrismaClient, {
  get(_target, prop, receiver) {
    const client = getDb();
    const value = Reflect.get(client, prop, receiver);
    return typeof value === 'function' ? value.bind(client) : value;
  }
});
