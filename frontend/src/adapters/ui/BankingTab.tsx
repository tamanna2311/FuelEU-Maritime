import { useState } from 'react';
import { ComplianceBalance, BankResult } from '../../core/domain/types';
import { complianceApi, bankingApi } from '../infrastructure/apiClient';

export default function BankingTab() {
    const [shipId, setShipId] = useState('R001');
    const [year, setYear] = useState(2024);
    const [cb, setCb] = useState<ComplianceBalance | null>(null);
    const [bankResult, setBankResult] = useState<BankResult | null>(null);
    const [amount, setAmount] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const fetchCB = async () => {
        try {
            setLoading(true);
            setError('');
            const data = await complianceApi.getCB(shipId, year);
            setCb(data);
            setBankResult(null);
        } catch (err: any) {
            setError(err.response?.data?.error || 'Failed to compute CB');
        } finally {
            setLoading(false);
        }
    };

    const handleBank = async () => {
        try {
            setLoading(true);
            setError('');
            const data = await bankingApi.bank(shipId, year, Number(amount));
            setBankResult(data);
        } catch (err: any) {
            setError(err.response?.data?.error || 'Failed to bank surplus');
        } finally {
            setLoading(false);
        }
    };

    const handleApply = async () => {
        try {
            setLoading(true);
            setError('');
            const data = await bankingApi.apply(shipId, year, Number(amount));
            setBankResult(data);
        } catch (err: any) {
            setError(err.response?.data?.error || 'Failed to apply banked surplus');
        } finally {
            setLoading(false);
        }
    };

    const cbPositive = cb && cb.cbGco2eq > 0;

    return (
        <div className="space-y-6">
            {/* Input Controls */}
            <div className="card">
                <h3 className="text-lg font-semibold mb-4">Compliance Balance Lookup</h3>
                <div className="flex flex-wrap gap-4 items-end">
                    <div>
                        <label className="block text-sm text-gray-400 mb-1">Ship ID</label>
                        <select className="select-field" value={shipId} onChange={e => setShipId(e.target.value)}>
                            {['R001', 'R002', 'R003', 'R004', 'R005'].map(id => (
                                <option key={id} value={id}>{id}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm text-gray-400 mb-1">Year</label>
                        <select className="select-field" value={year} onChange={e => setYear(Number(e.target.value))}>
                            <option value={2024}>2024</option>
                            <option value={2025}>2025</option>
                        </select>
                    </div>
                    <button className="btn-primary" onClick={fetchCB} disabled={loading}>
                        {loading ? 'Computing...' : 'Compute CB'}
                    </button>
                </div>
            </div>

            {error && <div className="bg-red-900/50 text-red-300 p-3 rounded-lg">{error}</div>}

            {/* CB Result KPIs */}
            {cb && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="kpi-card">
                        <p className="text-sm text-gray-400 mb-1">Ship ID</p>
                        <p className="text-2xl font-bold text-blue-400">{cb.shipId}</p>
                    </div>
                    <div className="kpi-card">
                        <p className="text-sm text-gray-400 mb-1">Year</p>
                        <p className="text-2xl font-bold">{cb.year}</p>
                    </div>
                    <div className="kpi-card">
                        <p className="text-sm text-gray-400 mb-1">Compliance Balance</p>
                        <p className={`text-2xl font-bold ${cb.cbGco2eq > 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                            {cb.cbGco2eq > 0 ? '+' : ''}{(cb.cbGco2eq / 1e6).toFixed(2)}M gCO₂eq
                        </p>
                        <p className={`text-xs mt-1 ${cb.cbGco2eq > 0 ? 'text-emerald-300' : 'text-red-300'}`}>
                            {cb.cbGco2eq > 0 ? '✅ Surplus' : '❌ Deficit'}
                        </p>
                    </div>
                </div>
            )}

            {/* Banking Actions */}
            {cb && (
                <div className="card">
                    <h3 className="text-lg font-semibold mb-4">Banking Actions (Article 20)</h3>
                    <div className="flex flex-wrap gap-4 items-end">
                        <div>
                            <label className="block text-sm text-gray-400 mb-1">Amount (gCO₂eq)</label>
                            <input
                                type="number"
                                className="input-field"
                                value={amount}
                                onChange={e => setAmount(e.target.value)}
                                placeholder="Enter amount"
                            />
                        </div>
                        <button className="btn-success" onClick={handleBank} disabled={!cbPositive || loading || !amount}>
                            Bank Surplus
                        </button>
                        <button className="btn-warning" onClick={handleApply} disabled={loading || !amount}>
                            Apply Banked
                        </button>
                    </div>
                    {!cbPositive && (
                        <p className="text-amber-400 text-sm mt-2">⚠ Banking is disabled: CB is not positive (no surplus to bank)</p>
                    )}
                </div>
            )}

            {/* Bank Result */}
            {bankResult && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="kpi-card">
                        <p className="text-sm text-gray-400 mb-1">CB Before</p>
                        <p className="text-xl font-bold">{(bankResult.cbBefore / 1e6).toFixed(2)}M</p>
                    </div>
                    <div className="kpi-card">
                        <p className="text-sm text-gray-400 mb-1">Applied</p>
                        <p className="text-xl font-bold text-blue-400">{(bankResult.applied / 1e6).toFixed(2)}M</p>
                    </div>
                    <div className="kpi-card">
                        <p className="text-sm text-gray-400 mb-1">CB After</p>
                        <p className={`text-xl font-bold ${bankResult.cbAfter > 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                            {(bankResult.cbAfter / 1e6).toFixed(2)}M
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
}
