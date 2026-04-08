// Unit tests for domain logic and core use-cases
import { computePercentDiff, isCompliant } from '../core/domain/Route';
import { computeComplianceBalance } from '../core/domain/ComplianceBalance';
import { canBank, canApply } from '../core/domain/BankEntry';
import { validatePoolSum, allocatePool } from '../core/domain/Pool';
import { TARGET_INTENSITY_2025 } from '../shared/constants';

describe('Route Domain', () => {
    describe('computePercentDiff', () => {
        it('should compute percentage difference correctly', () => {
            // ((88.0 / 91.0) - 1) * 100 = -3.2967...
            const result = computePercentDiff(88.0, 91.0);
            expect(result).toBeCloseTo(-3.2967, 2);
        });

        it('should return 0 when baseline is 0', () => {
            expect(computePercentDiff(88.0, 0)).toBe(0);
        });

        it('should return positive for higher comparison', () => {
            const result = computePercentDiff(93.5, 91.0);
            expect(result).toBeGreaterThan(0);
        });
    });

    describe('isCompliant', () => {
        it('should be compliant when intensity <= target', () => {
            expect(isCompliant(88.0, TARGET_INTENSITY_2025)).toBe(true);
        });

        it('should not be compliant when intensity > target', () => {
            expect(isCompliant(91.0, TARGET_INTENSITY_2025)).toBe(false);
        });

        it('should be compliant when intensity == target', () => {
            expect(isCompliant(TARGET_INTENSITY_2025, TARGET_INTENSITY_2025)).toBe(true);
        });
    });
});

describe('ComplianceBalance Domain', () => {
    describe('computeComplianceBalance', () => {
        it('should compute positive CB (surplus) for lower intensity', () => {
            // CB = (89.3368 - 88.0) * 4800 * 41000 = 1.3368 * 196800000 = 263,082,240
            // Actually: 1.3368 * 196_800_000
            const result = computeComplianceBalance(88.0, 4800);
            expect(result).toBeGreaterThan(0);
            const expected = (TARGET_INTENSITY_2025 - 88.0) * 4800 * 41000;
            expect(result).toBeCloseTo(expected, 0);
        });

        it('should compute negative CB (deficit) for higher intensity', () => {
            // CB = (89.3368 - 91.0) * 5000 * 41000 = -1.6632 * 205000000
            const result = computeComplianceBalance(91.0, 5000);
            expect(result).toBeLessThan(0);
        });

        it('should compute CB for R001: Container HFO 2024', () => {
            const result = computeComplianceBalance(91.0, 5000);
            const expected = (89.3368 - 91.0) * 5000 * 41000;
            expect(result).toBeCloseTo(expected, 0);
        });

        it('should compute CB for R002: BulkCarrier LNG 2024', () => {
            const result = computeComplianceBalance(88.0, 4800);
            expect(result).toBeGreaterThan(0); // 88.0 < 89.3368 → surplus
        });

        it('should use default target if not specified', () => {
            const result = computeComplianceBalance(89.3368, 1000);
            expect(result).toBeCloseTo(0, 0);
        });
    });
});

describe('BankEntry Domain', () => {
    describe('canBank', () => {
        it('should allow banking positive CB', () => {
            expect(canBank(1000)).toBe(true);
        });

        it('should not allow banking zero CB', () => {
            expect(canBank(0)).toBe(false);
        });

        it('should not allow banking negative CB', () => {
            expect(canBank(-500)).toBe(false);
        });
    });

    describe('canApply', () => {
        it('should allow applying within available amount', () => {
            expect(canApply(500, 1000)).toBe(true);
        });

        it('should allow applying exact available amount', () => {
            expect(canApply(1000, 1000)).toBe(true);
        });

        it('should not allow over-applying', () => {
            expect(canApply(1500, 1000)).toBe(false);
        });

        it('should not allow applying zero', () => {
            expect(canApply(0, 1000)).toBe(false);
        });

        it('should not allow applying negative', () => {
            expect(canApply(-100, 1000)).toBe(false);
        });
    });
});

describe('Pool Domain', () => {
    describe('validatePoolSum', () => {
        it('should validate when sum is positive', () => {
            const members = [
                { cbBefore: 1000 },
                { cbBefore: -500 },
            ];
            expect(validatePoolSum(members)).toBe(true);
        });

        it('should validate when sum is zero', () => {
            const members = [
                { cbBefore: 500 },
                { cbBefore: -500 },
            ];
            expect(validatePoolSum(members)).toBe(true);
        });

        it('should reject when sum is negative', () => {
            const members = [
                { cbBefore: 200 },
                { cbBefore: -500 },
            ];
            expect(validatePoolSum(members)).toBe(false);
        });
    });

    describe('allocatePool', () => {
        it('should transfer surplus to deficit ships', () => {
            const members = [
                { shipId: 'S1', cbBefore: 1000 },
                { shipId: 'S2', cbBefore: -400 },
            ];
            const result = allocatePool(members);

            const s1 = result.find((m) => m.shipId === 'S1')!;
            const s2 = result.find((m) => m.shipId === 'S2')!;

            // S1 donates 400 to S2
            expect(s1.cbAfter).toBe(600);
            expect(s2.cbAfter).toBe(0);
        });

        it('should not make surplus ship negative', () => {
            const members = [
                { shipId: 'S1', cbBefore: 300 },
                { shipId: 'S2', cbBefore: -500 },
            ];
            const result = allocatePool(members);

            const s1 = result.find((m) => m.shipId === 'S1')!;
            expect(s1.cbAfter).toBeGreaterThanOrEqual(0);
        });

        it('should handle multiple surplus and deficit ships', () => {
            const members = [
                { shipId: 'S1', cbBefore: 500 },
                { shipId: 'S2', cbBefore: 200 },
                { shipId: 'S3', cbBefore: -300 },
                { shipId: 'S4', cbBefore: -100 },
            ];
            const result = allocatePool(members);

            // Total surplus: 700, total deficit: -400
            // After allocation, all deficits should be covered
            const s3 = result.find((m) => m.shipId === 'S3')!;
            const s4 = result.find((m) => m.shipId === 'S4')!;
            expect(s3.cbAfter).toBe(0);
            expect(s4.cbAfter).toBe(0);

            // No surplus ship should go negative
            result.forEach((m) => {
                if (members.find((o) => o.shipId === m.shipId)!.cbBefore > 0) {
                    expect(m.cbAfter).toBeGreaterThanOrEqual(0);
                }
            });
        });

        it('should preserve total balance', () => {
            const members = [
                { shipId: 'S1', cbBefore: 1000 },
                { shipId: 'S2', cbBefore: -400 },
                { shipId: 'S3', cbBefore: 200 },
            ];
            const result = allocatePool(members);

            const totalBefore = members.reduce((s, m) => s + m.cbBefore, 0);
            const totalAfter = result.reduce((s, m) => s + m.cbAfter, 0);

            expect(totalAfter).toBeCloseTo(totalBefore, 0);
        });
    });
});
