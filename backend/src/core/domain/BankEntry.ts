// Bank Entry domain entity

export interface BankEntryEntity {
    id: number;
    shipId: string;
    year: number;
    amountGco2eq: number;
    createdAt: Date;
}

/**
 * Validate that banking is only allowed for positive CB (surplus).
 */
export function canBank(cbGco2eq: number): boolean {
    return cbGco2eq > 0;
}

/**
 * Validate that the apply amount does not exceed available banked surplus.
 */
export function canApply(amount: number, availableBanked: number): boolean {
    return amount > 0 && amount <= availableBanked;
}
