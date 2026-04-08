// Prisma implementation of RouteRepository port
import { RouteEntity } from '../../../core/domain/Route';
import { RouteRepository } from '../../../core/ports/RouteRepository';
import prisma from '../../../infrastructure/db/prismaClient';

export class PrismaRouteRepository implements RouteRepository {
    async findAll(): Promise<RouteEntity[]> {
        return prisma.route.findMany({
            orderBy: { routeId: 'asc' },
        });
    }

    async findByRouteId(routeId: string): Promise<RouteEntity | null> {
        return prisma.route.findUnique({
            where: { routeId },
        });
    }

    async findBaseline(): Promise<RouteEntity | null> {
        return prisma.route.findFirst({
            where: { isBaseline: true },
        });
    }

    async findNonBaseline(): Promise<RouteEntity[]> {
        return prisma.route.findMany({
            where: { isBaseline: false },
            orderBy: { routeId: 'asc' },
        });
    }

    async setBaseline(routeId: string): Promise<RouteEntity> {
        // First, unset all baselines
        await prisma.route.updateMany({
            where: { isBaseline: true },
            data: { isBaseline: false },
        });

        // Then set the new baseline
        return prisma.route.update({
            where: { routeId },
            data: { isBaseline: true },
        });
    }
}
