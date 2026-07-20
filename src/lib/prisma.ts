import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

// pg's own connectionString parsing overrides any `ssl` option passed
// alongside it, so disabling cert verification has to happen via the
// connection string itself. Recent pg-connection-string versions treat
// sslmode=require as verify-full, which rejects Supabase's pooler
// certificate chain — uselibpqcompat=true restores the previous
// encrypt-but-don't-verify behavior (see the pg deprecation warning).
function withLibpqSslCompat(url: string | undefined) {
  if (!url) return url;
  const parsed = new URL(url);
  parsed.searchParams.set("uselibpqcompat", "true");
  return parsed.toString();
}

// On Vercel, the Supabase integration wires POSTGRES_PRISMA_URL (pooled)
// up automatically. Falls back to DATABASE_URL for local dev.
const adapter = new PrismaPg({
  connectionString: withLibpqSslCompat(
    process.env.POSTGRES_PRISMA_URL ?? process.env.DATABASE_URL,
  ),
});

export const prisma =
  globalForPrisma.prisma ?? new PrismaClient({ adapter });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
