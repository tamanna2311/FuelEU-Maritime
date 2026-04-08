// GetAdjustedCB use-case — returns CB after bank applications
import { ComplianceBalanceEntity } from '../domain/ComplianceBalance';
import { ComplianceRepository } from '../ports/ComplianceRepository';
import { BankingRepository } from '../ports/BankingRepository';

export interface AdjustedCB extends ComplianceBalanceEntity {
    bankedApplied: number;
    adjustedCbGco2eq: number;
}

export class GetAdjustedCB {
    constructor(
        private complianceRepo: ComplianceRepository,
        private bankingRepo: BankingRepository
    ) { }

    async execute(shipId: string, year: number): Promise<AdjustedCB> {
        const compliance = await this.complianceRepo.findByShipAndYear(shipId, year);
        if (!compliance) {
            throw new Error(`No compliance data for ship ${shipId} in year ${year}`);
        }

        const totalBanked = await this.bankingRepo.getTotalBanked(shipId, year);

        return {
            ...compliance,
            bankedApplied: totalBanked,
            adjustedCbGco2eq: compliance.cbGco2eq + totalBanked,
        };
    }
}
