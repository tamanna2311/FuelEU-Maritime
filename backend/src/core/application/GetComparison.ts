// GetComparison use-case
import { ComparisonResult, computePercentDiff, isCompliant } from '../domain/Route';
import { RouteRepository } from '../ports/RouteRepository';
import { TARGET_INTENSITY_2025 } from '../../shared/constants';

export class GetComparison {
    constructor(private routeRepo: RouteRepository) { }

    async execute(): Promise<ComparisonResult> {
        const baseline = await this.routeRepo.findBaseline();
        if (!baseline) {
            throw new Error('No baseline route set. Please set a baseline first.');
        }

        const others = await this.routeRepo.findNonBaseline();

        const comparisons = others.map((route) => ({
            route,
            percentDiff: computePercentDiff(route.ghgIntensity, baseline.ghgIntensity),
            compliant: isCompliant(route.ghgIntensity, TARGET_INTENSITY_2025),
        }));

        return { baseline, comparisons };
    }
}
