// ApplyBanked use-case — apply banked surplus to current deficit
import { canApply } from '../domain/BankEntry';
import { BankingRepository } from '../ports/BankingRepository';
import { ComplianceRepository } from '../ports/ComplianceRepository';

export interface ApplyResult {
    cbBefore: number;
    applied: number;
    cbAfter: number;
}

export class ApplyBanked {
    constructor(
        private bankingRepo: BankingRepository,
        private complianceRepo: ComplianceRepository
    ) { }

    async execute(shipId: string, year: number, amount: number): Promise<ApplyResult> {
        const compliance = await this.complianceRepo.findByShipAndYear(shipId, year);
        if (!compliance) {
            throw new Error(`No compliance data for ship ${shipId} in year ${year}`);
        }

        const totalBanked = await this.bankingRepo.getTotalBanked(shipId, year);

        if (!canApply(amount, totalBanked)) {
            throw new Error(
                `Cannot apply ${amount}: available banked surplus is ${totalBanked}`
            );
        }

        // Create a negative bank entry to represent applying banked surplus
        await this.bankingRepo.create({
            shipId,
            year,
            amountGco2eq: -amount,
        });

        // Update compliance balance
        const updatedCB = compliance.cbGco2eq + amount;
        await this.complianceRepo.upsert({
            shipId,
            year,
            cbGco2eq: updatedCB,
        });

        return {
            cbBefore: compliance.cbGco2eq,
            applied: amount,
            cbAfter: updatedCB,
        };
    }
}
