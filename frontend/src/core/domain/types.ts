// Domain types — no React dependencies

export interface Route {
    id: number;
    routeId: string;
    vesselType: string;
    fuelType: string;
    year: number;
    ghgIntensity: number;
    fuelConsumption: number;
    distance: number;
    totalEmissions: number;
    isBaseline: boolean;
}

export interface ComparisonEntry {
    route: Route;
    percentDiff: number;
    compliant: boolean;
}

export interface ComparisonResult {
    baseline: Route;
    comparisons: ComparisonEntry[];
}

export interface ComplianceBalance {
    shipId: string;
    year: number;
    cbGco2eq: number;
}

export interface AdjustedCB extends ComplianceBalance {
    bankedApplied: number;
    adjustedCbGco2eq: number;
}

export interface BankResult {
    cbBefore: number;
    applied: number;
    cbAfter: number;
}

export interface BankEntry {
    id: number;
    shipId: string;
    year: number;
    amountGco2eq: number;
    createdAt: string;
}

export interface PoolMember {
    shipId: string;
    cbBefore: number;
    cbAfter: number;
}

export interface Pool {
    id: number;
    year: number;
    createdAt: string;
    members: PoolMember[];
}

export interface CreatePoolInput {
    year: number;
    members: { shipId: string; cbBefore: number }[];
}
