// GetRoutes use-case
import { RouteEntity } from '../domain/Route';
import { RouteRepository } from '../ports/RouteRepository';

export class GetRoutes {
    constructor(private routeRepo: RouteRepository) { }

    async execute(): Promise<RouteEntity[]> {
        return this.routeRepo.findAll();
    }
}
