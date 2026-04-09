import { useState } from 'react';
import { Pool } from '../../core/domain/types';
import { complianceApi, poolApi } from '../infrastructure/apiClient';

interface PoolMemberInput {
    shipId: string;
    cbBefore: number;
    selected: boolean;
}

export default function PoolingTab() {
    const [year, setYear] = useState(2024);
    const [members, setMembers] = useState<PoolMemberInput[]>([]);
    const [pool, setPool] = useState<Pool | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const shipIds = ['R001', 'R002', 'R003', 'R004', 'R005'];

    const fetchAdjustedCBs = async () => {
        try {
            setLoading(true);
            setError('');
            setPool(null);
            const results: PoolMemberInput[] = [];

            for (const shipId of shipIds) {
                try {
                    // First compute CB, then get adjusted
                    await complianceApi.getCB(shipId, year);
                    const adjusted = await complianceApi.getAdjustedCB(shipId, year);
                    results.push({
                        shipId: adjusted.shipId,
                        cbBefore: adjusted.adjustedCbGco2eq,
                        selected: true,
                    });
                } catch {
                    // Ship may not have routes for this year, skip
                }
            }

            setMembers(results);
        } catch (err: any) {
            setError(err.response?.data?.error || 'Failed to fetch adjusted CBs');
        } finally {
            setLoading(false);
        }
    };

    const toggleMember = (shipId: string) => {
        setMembers(prev =>
            prev.map(m => m.shipId === shipId ? { ...m, selected: !m.selected } : m)
        );
    };

    const selectedMembers = members.filter(m => m.selected);
    const poolSum = selectedMembers.reduce((s, m) => s + m.cbBefore, 0);
    const poolValid = poolSum >= 0 && selectedMembers.length >= 2;

    const handleCreatePool = async () => {
        try {
            setLoading(true);
            setError('');
            const result = await poolApi.create({
                year,
                members: selectedMembers.map(m => ({
                    shipId: m.shipId,
                    cbBefore: m.cbBefore,
                })),
            });
            setPool(result);
        } catch (err: any) {
            setError(err.response?.data?.error || 'Failed to create pool');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            {/* Year Selection */}
            <div className="card">
                <h3 className="text-lg font-semibold mb-4">Pooling — Article 21</h3>
                <div className="flex gap-4 items-end">
                    <div>
                        <label className="block text-sm text-gray-400 mb-1">Year</label>
                        <select className="select-field" value={year} onChange={e => setYear(Number(e.target.value))}>
                            <option value={2024}>2024</option>
                            <option value={2025}>2025</option>
                        </select>
                    </div>
                    <button className="btn-primary" onClick={fetchAdjustedCBs} disabled={loading}>
                        {loading ? 'Loading...' : 'Fetch Adjusted CBs'}
                    </button>
                </div>
            </div>

            {error && <div className="bg-red-900/50 text-red-300 p-3 rounded-lg">{error}</div>}

            {/* Members Selection */}
            {members.length > 0 && !pool && (
                <>
                    <div className="card overflow-x-auto">
                        <h3 className="text-lg font-semibold mb-4">Select Pool Members</h3>
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="table-header">
                                    <th className="px-4 py-3 text-center">Include</th>
                                    <th className="px-4 py-3 text-left">Ship ID</th>
                                    <th className="px-4 py-3 text-right">Adjusted CB (gCO₂eq)</th>
                                    <th className="px-4 py-3 text-center">Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {members.map(m => (
                                    <tr key={m.shipId} className="border-t border-maritime-700/30 hover:bg-maritime-800/40">
                                        <td className="px-4 py-3 text-center">
                                            <input
                                                type="checkbox"
                                                checked={m.selected}
                                                onChange={() => toggleMember(m.shipId)}
                                                className="w-4 h-4 accent-blue-500"
                                            />
                                        </td>
                                        <td className="px-4 py-3 font-mono text-blue-400">{m.shipId}</td>
                                        <td className={`px-4 py-3 text-right font-mono ${m.cbBefore > 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                                            {m.cbBefore > 0 ? '+' : ''}{(m.cbBefore / 1e6).toFixed(2)}M
                                        </td>
                                        <td className="px-4 py-3 text-center">
                                            {m.cbBefore > 0 ? (
                                                <span className="px-2 py-1 rounded-full text-xs bg-emerald-900/50 text-emerald-400">Surplus</span>
                                            ) : (
                                                <span className="px-2 py-1 rounded-full text-xs bg-red-900/50 text-red-400">Deficit</span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Pool Sum Indicator */}
                    <div className={`card flex items-center justify-between ${poolSum >= 0 ? 'border-emerald-500/50' : 'border-red-500/50'}`}>
                        <div>
                            <p className="text-sm text-gray-400">Pool Sum</p>
                            <p className={`text-2xl font-bold ${poolSum >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                                {poolSum >= 0 ? '+' : ''}{(poolSum / 1e6).toFixed(2)}M gCO₂eq
                            </p>
                        </div>
                        <div className={`w-4 h-4 rounded-full ${poolSum >= 0 ? 'bg-emerald-500' : 'bg-red-500'}`}></div>
                    </div>

                    <button
                        className="btn-success w-full py-3 text-lg"
                        onClick={handleCreatePool}
                        disabled={!poolValid || loading}
                    >
                        {!poolValid
                            ? (selectedMembers.length < 2 ? 'Select at least 2 members' : 'Pool sum must be ≥ 0')
                            : 'Create Pool'}
                    </button>
                </>
            )}

            {/* Pool Result */}
            {pool && (
                <div className="card">
                    <h3 className="text-lg font-semibold mb-4">
                        Pool Created — <span className="text-emerald-400">#{pool.id}</span>
                    </h3>
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="table-header">
                                <th className="px-4 py-3 text-left">Ship ID</th>
                                <th className="px-4 py-3 text-right">CB Before</th>
                                <th className="px-4 py-3 text-right">CB After</th>
                                <th className="px-4 py-3 text-right">Change</th>
                            </tr>
                        </thead>
                        <tbody>
                            {pool.members.map(m => (
                                <tr key={m.shipId} className="border-t border-maritime-700/30">
                                    <td className="px-4 py-3 font-mono text-blue-400">{m.shipId}</td>
                                    <td className={`px-4 py-3 text-right font-mono ${m.cbBefore > 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                                        {(m.cbBefore / 1e6).toFixed(2)}M
                                    </td>
                                    <td className={`px-4 py-3 text-right font-mono ${m.cbAfter > 0 ? 'text-emerald-400' : m.cbAfter === 0 ? 'text-gray-400' : 'text-red-400'}`}>
                                        {(m.cbAfter / 1e6).toFixed(2)}M
                                    </td>
                                    <td className="px-4 py-3 text-right font-mono text-gray-400">
                                        {((m.cbAfter - m.cbBefore) / 1e6).toFixed(2)}M
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
