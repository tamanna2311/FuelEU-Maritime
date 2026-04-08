// Pool domain entity

export interface PoolEntity {
    id: number;
    year: number;
    createdAt: Date;
    members: PoolMemberEntity[];
}

export interface PoolMemberEntity {
    shipId: string;
    cbBefore: number;
    cbAfter: number;
}

export interface CreatePoolInput {
    year: number;
    members: { shipId: string; cbBefore: number }[];
}

/**
 * Validate pool can be created: sum of all adjusted CBs must be >= 0.
 */
export function validatePoolSum(members: { cbBefore: number }[]): boolean {
    const sum = members.reduce((acc, m) => acc + m.cbBefore, 0);
    return sum >= 0;
}

/**
 * Greedy allocation algorithm for pooling (Article 21):
 * 1. Sort members descending by CB (surplus ships first)
 * 2. Transfer surplus to deficit ships
 * 3. Deficit ship cannot exit worse than before
 * 4. Surplus ship cannot exit negative
 */
export function allocatePool(
    members: { shipId: string; cbBefore: number }[]
): PoolMemberEntity[] {
    // Sort descending by cbBefore (surplus first)
    const sorted = [...members].sort((a, b) => b.cbBefore - a.cbBefore);

    const result: PoolMemberEntity[] = sorted.map((m) => ({
        shipId: m.shipId,
        cbBefore: m.cbBefore,
        cbAfter: m.cbBefore,
    }));

    // Greedy: surplus ships donate to deficit ships
    for (let i = 0; i < result.length; i++) {
        if (result[i].cbAfter <= 0) continue; // Skip deficit ships

        for (let j = result.length - 1; j > i; j--) {
            if (result[j].cbAfter >= 0) continue; // Skip surplus ships

            const deficit = Math.abs(result[j].cbAfter);
            const availableSurplus = result[i].cbAfter; // Cannot go below 0

            const transfer = Math.min(availableSurplus, deficit);

            result[i].cbAfter -= transfer;
            result[j].cbAfter += transfer;

            // If this surplus ship is fully depleted, move to next
            if (result[i].cbAfter <= 0) break;
        }
    }

    return result;
}
