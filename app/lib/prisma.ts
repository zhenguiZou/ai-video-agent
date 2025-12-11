import { PrismaClient } from '@/app/generated/prisma/client'
import { PrismaBetterSQLite3 } from '@prisma/adapter-better-sqlite3'
import Database from 'better-sqlite3'
import path from 'path'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

// 创建 better-sqlite3 数据库连接
const sqlite = new Database(path.join(process.cwd(), 'prisma', 'dev.db'))

// 创建 Prisma adapter
const adapter = new PrismaBetterSQLite3(sqlite)

// 使用 adapter 初始化 PrismaClient
export const prisma = globalForPrisma.prisma ?? new PrismaClient({ adapter })

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
