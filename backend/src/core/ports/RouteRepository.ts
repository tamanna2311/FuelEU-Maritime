// Route repository port (outbound)
import { RouteEntity } from '../domain/Route';

export interface RouteRepository {
    findAll(): Promise<RouteEntity[]>;
    findByRouteId(routeId: string): Promise<RouteEntity | null>;
    findBaseline(): Promise<RouteEntity | null>;
    findNonBaseline(): Promise<RouteEntity[]>;
    setBaseline(routeId: string): Promise<RouteEntity>;
}
