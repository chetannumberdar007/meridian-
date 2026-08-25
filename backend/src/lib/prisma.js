import { PrismaClient } from "@prisma/client";

// Reuse a single PrismaClient instance (important with --watch / hot reload,
// otherwise every reload opens a fresh pool of connections against Supabase).
const globalForPrisma = globalThis;

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
