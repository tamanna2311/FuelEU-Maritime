// SetBaseline use-case
import { RouteEntity } from '../domain/Route';
import { RouteRepository } from '../ports/RouteRepository';

export class SetBaseline {
    constructor(private routeRepo: RouteRepository) { }

    async execute(routeId: string): Promise<RouteEntity> {
        const route = await this.routeRepo.findByRouteId(routeId);
        if (!route) {
            throw new Error(`Route ${routeId} not found`);
        }
        return this.routeRepo.setBaseline(routeId);
    }
}
