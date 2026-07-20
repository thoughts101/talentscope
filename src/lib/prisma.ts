import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

// On Vercel, the Supabase integration wires POSTGRES_PRISMA_URL (pooled)
// up automatically. Falls back to DATABASE_URL for local dev.
const adapter = new PrismaPg({
  connectionString: process.env.POSTGRES_PRISMA_URL ?? process.env.DATABASE_URL,
});

export const prisma =
  globalForPrisma.prisma ?? new PrismaClient({ adapter });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
