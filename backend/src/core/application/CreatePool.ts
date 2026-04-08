// CreatePool use-case — Article 21: pooling
import { allocatePool, validatePoolSum, PoolEntity, CreatePoolInput } from '../domain/Pool';
import { PoolRepository } from '../ports/PoolRepository';

export class CreatePool {
    constructor(private poolRepo: PoolRepository) { }

    async execute(input: CreatePoolInput): Promise<PoolEntity> {
        // Validate: sum of CBs must be >= 0
        if (!validatePoolSum(input.members)) {
            const sum = input.members.reduce((acc, m) => acc + m.cbBefore, 0);
            throw new Error(
                `Pool creation rejected: sum of CBs (${sum.toFixed(2)}) is negative. Must be >= 0.`
            );
        }

        if (input.members.length < 2) {
            throw new Error('A pool must have at least 2 members');
        }

        // Run greedy allocation
        const allocatedMembers = allocatePool(input.members);

        // Validate post-conditions
        for (const member of allocatedMembers) {
            const original = input.members.find((m) => m.shipId === member.shipId)!;

            // Deficit ship cannot exit worse
            if (original.cbBefore < 0 && member.cbAfter < original.cbBefore) {
                throw new Error(
                    `Allocation error: deficit ship ${member.shipId} would exit worse (${member.cbAfter} < ${original.cbBefore})`
                );
            }

            // Surplus ship cannot exit negative
            if (original.cbBefore > 0 && member.cbAfter < 0) {
                throw new Error(
                    `Allocation error: surplus ship ${member.shipId} would exit negative (${member.cbAfter})`
                );
            }
        }

        return this.poolRepo.create(input.year, allocatedMembers);
    }
}
