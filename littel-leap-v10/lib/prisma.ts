import { PrismaClient } from "@prisma/client";
import { poolUrl } from "./dbUrl";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: ["error"],
    ...(process.env.DATABASE_URL ? { datasources: { db: { url: poolUrl(process.env.DATABASE_URL) } } } : {}),
  });

// One client per server instance (and per hot-reload in dev), never one per import.
globalForPrisma.prisma = prisma;

