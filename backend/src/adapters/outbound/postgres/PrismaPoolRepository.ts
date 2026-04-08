// Prisma implementation of PoolRepository port
import { PoolEntity, PoolMemberEntity } from '../../../core/domain/Pool';
import { PoolRepository } from '../../../core/ports/PoolRepository';
import prisma from '../../../infrastructure/db/prismaClient';

export class PrismaPoolRepository implements PoolRepository {
    async create(year: number, members: PoolMemberEntity[]): Promise<PoolEntity> {
        const pool = await prisma.pool.create({
            data: {
                year,
                members: {
                    create: members.map((m) => ({
                        shipId: m.shipId,
                        cbBefore: m.cbBefore,
                        cbAfter: m.cbAfter,
                    })),
                },
            },
            include: { members: true },
        });

        return {
            id: pool.id,
            year: pool.year,
            createdAt: pool.createdAt,
            members: pool.members.map((m) => ({
                shipId: m.shipId,
                cbBefore: m.cbBefore,
                cbAfter: m.cbAfter,
            })),
        };
    }

    async findById(id: number): Promise<PoolEntity | null> {
        const pool = await prisma.pool.findUnique({
            where: { id },
            include: { members: true },
        });
        if (!pool) return null;

        return {
            id: pool.id,
            year: pool.year,
            createdAt: pool.createdAt,
            members: pool.members.map((m) => ({
                shipId: m.shipId,
                cbBefore: m.cbBefore,
                cbAfter: m.cbAfter,
            })),
        };
    }
}
