// Compliance Balance domain entity

import { MJ_PER_TONNE, TARGET_INTENSITY_2025 } from '../../shared/constants';

export interface ComplianceBalanceEntity {
    shipId: string;
    year: number;
    cbGco2eq: number; // positive = surplus, negative = deficit
}

/**
 * Compute Compliance Balance:
 *   CB = (Target − Actual) × Energy in scope
 *   Energy in scope = fuelConsumption × 41,000 MJ/t
 *
 * Positive CB → Surplus
 * Negative CB → Deficit
 */
export function computeComplianceBalance(
    actualIntensity: number,
    fuelConsumption: number,
    target: number = TARGET_INTENSITY_2025
): number {
    const energyInScope = fuelConsumption * MJ_PER_TONNE;
    return (target - actualIntensity) * energyInScope;
}
