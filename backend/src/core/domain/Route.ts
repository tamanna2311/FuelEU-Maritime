// Route domain entity

export interface RouteEntity {
    id: number;
    routeId: string;
    vesselType: string;
    fuelType: string;
    year: number;
    ghgIntensity: number;   // gCO₂e/MJ
    fuelConsumption: number; // tonnes
    distance: number;        // km
    totalEmissions: number;  // tonnes
    isBaseline: boolean;
}

export interface ComparisonResult {
    baseline: RouteEntity;
    comparisons: ComparisonEntry[];
}

export interface ComparisonEntry {
    route: RouteEntity;
    percentDiff: number;
    compliant: boolean;
}

/**
 * Compute percent difference between comparison and baseline GHG intensity.
 * Formula: ((comparison / baseline) − 1) × 100
 */
export function computePercentDiff(comparisonIntensity: number, baselineIntensity: number): number {
    if (baselineIntensity === 0) return 0;
    return ((comparisonIntensity / baselineIntensity) - 1) * 100;
}

/**
 * Determine if a route is compliant based on target intensity.
 */
export function isCompliant(ghgIntensity: number, target: number): boolean {
    return ghgIntensity <= target;
}
