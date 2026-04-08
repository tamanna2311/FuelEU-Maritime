// ComputeCB use-case
import { ComplianceBalanceEntity, computeComplianceBalance } from '../domain/ComplianceBalance';
import { ComplianceRepository } from '../ports/ComplianceRepository';
import { RouteRepository } from '../ports/RouteRepository';

export class ComputeCB {
    constructor(
        private complianceRepo: ComplianceRepository,
        private routeRepo: RouteRepository
    ) { }

    async execute(shipId: string, year: number): Promise<ComplianceBalanceEntity> {
        // Find all routes for this ship/year (using routeId as shipId proxy)
        const routes = await this.routeRepo.findAll();
        const shipRoutes = routes.filter(
            (r) => r.routeId === shipId && r.year === year
        );

        if (shipRoutes.length === 0) {
            throw new Error(`No routes found for ship ${shipId} in year ${year}`);
        }

        // Compute CB for each route and sum
        let totalCB = 0;
        for (const route of shipRoutes) {
            totalCB += computeComplianceBalance(route.ghgIntensity, route.fuelConsumption);
        }

        const entity: ComplianceBalanceEntity = {
            shipId,
            year,
            cbGco2eq: totalCB,
        };

        // Store/update snapshot
        return this.complianceRepo.upsert(entity);
    }
}
