// Compliance repository port (outbound)
import { ComplianceBalanceEntity } from '../domain/ComplianceBalance';

export interface ComplianceRepository {
    findByShipAndYear(shipId: string, year: number): Promise<ComplianceBalanceEntity | null>;
    upsert(entity: ComplianceBalanceEntity): Promise<ComplianceBalanceEntity>;
}
