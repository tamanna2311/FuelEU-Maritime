// Prisma implementation of ComplianceRepository port
import { ComplianceBalanceEntity } from '../../../core/domain/ComplianceBalance';
import { ComplianceRepository } from '../../../core/ports/ComplianceRepository';
import prisma from '../../../infrastructure/db/prismaClient';

export class PrismaComplianceRepository implements ComplianceRepository {
    async findByShipAndYear(
        shipId: string,
        year: number
    ): Promise<ComplianceBalanceEntity | null> {
        const record = await prisma.shipCompliance.findUnique({
            where: { shipId_year: { shipId, year } },
        });
        if (!record) return null;
        return {
            shipId: record.shipId,
            year: record.year,
            cbGco2eq: record.cbGco2eq,
        };
    }

    async upsert(entity: ComplianceBalanceEntity): Promise<ComplianceBalanceEntity> {
        const record = await prisma.shipCompliance.upsert({
            where: {
                shipId_year: { shipId: entity.shipId, year: entity.year },
            },
            update: { cbGco2eq: entity.cbGco2eq },
            create: {
                shipId: entity.shipId,
                year: entity.year,
                cbGco2eq: entity.cbGco2eq,
            },
        });
        return {
            shipId: record.shipId,
            year: record.year,
            cbGco2eq: record.cbGco2eq,
        };
    }
}
