// Prisma implementation of BankingRepository port
import { BankEntryEntity } from '../../../core/domain/BankEntry';
import { BankingRepository } from '../../../core/ports/BankingRepository';
import prisma from '../../../infrastructure/db/prismaClient';

export class PrismaBankingRepository implements BankingRepository {
    async findByShipAndYear(shipId: string, year: number): Promise<BankEntryEntity[]> {
        const records = await prisma.bankEntry.findMany({
            where: { shipId, year },
            orderBy: { createdAt: 'desc' },
        });
        return records.map((r) => ({
            id: r.id,
            shipId: r.shipId,
            year: r.year,
            amountGco2eq: r.amountGco2eq,
            createdAt: r.createdAt,
        }));
    }

    async getTotalBanked(shipId: string, year: number): Promise<number> {
        const result = await prisma.bankEntry.aggregate({
            where: { shipId, year },
            _sum: { amountGco2eq: true },
        });
        return result._sum.amountGco2eq ?? 0;
    }

    async create(
        entry: Omit<BankEntryEntity, 'id' | 'createdAt'>
    ): Promise<BankEntryEntity> {
        const record = await prisma.bankEntry.create({
            data: {
                shipId: entry.shipId,
                year: entry.year,
                amountGco2eq: entry.amountGco2eq,
            },
        });
        return {
            id: record.id,
            shipId: record.shipId,
            year: record.year,
            amountGco2eq: record.amountGco2eq,
            createdAt: record.createdAt,
        };
    }
}
