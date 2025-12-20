import { PrismaClient } from '@prisma/client';

const globalForPrisma = global as unknown as { prisma: PrismaClient };

export const prisma = globalForPrisma.prisma || new PrismaClient();

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

export const connectDB = async () => {
    try {
        await prisma.$connect();
        console.log('✅ PostgreSQL connected successfully');
    } catch (error) {
        throw new Error(error instanceof Error ? error.message : 'Connection to PostgreSQL failed!');
    }
};

export default prisma;