import { useState, useEffect } from 'react';
import { ComparisonResult } from '../../core/domain/types';
import { routeApi } from '../infrastructure/apiClient';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    ReferenceLine,
} from 'recharts';

const TARGET_INTENSITY = 89.3368;

export default function CompareTab() {
    const [data, setData] = useState<ComparisonResult | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchComparison = async () => {
            try {
                setLoading(true);
                const result = await routeApi.getComparison();
                setData(result);
                setError('');
            } catch (err: any) {
                setError(err.response?.data?.error || 'Failed to fetch comparison data');
            } finally {
                setLoading(false);
            }
        };
        fetchComparison();
    }, []);

    if (loading) return <div className="text-center py-12 text-gray-400">Loading comparison data...</div>;
    if (error) return <div className="bg-red-900/50 text-red-300 p-4 rounded-lg">{error}</div>;
    if (!data) return null;

    const chartData = [
        {
            name: `${data.baseline.routeId} (Baseline)`,
            ghgIntensity: data.baseline.ghgIntensity,
            fill: '#3b82f6',
        },
        ...data.comparisons.map(c => ({
            name: c.route.routeId,
            ghgIntensity: c.route.ghgIntensity,
            fill: c.compliant ? '#10b981' : '#ef4444',
        })),
    ];

    return (
        <div className="space-y-6">
            {/* Target Info */}
            <div className="card">
                <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full bg-amber-400"></div>
                    <span className="text-gray-300">
                        Target Intensity: <strong className="text-white">{TARGET_INTENSITY} gCO₂e/MJ</strong>
                        <span className="text-gray-500 ml-2">(2% below 91.16)</span>
                    </span>
                </div>
            </div>

            {/* Chart */}
            <div className="card">
                <h3 className="text-lg font-semibold mb-4">GHG Intensity Comparison</h3>
                <ResponsiveContainer width="100%" height={350}>
                    <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1e3a5f" />
                        <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                        <YAxis tick={{ fill: '#94a3b8' }} domain={[80, 100]} />
                        <Tooltip
                            contentStyle={{ backgroundColor: '#1e3a5f', border: '1px solid #334155', borderRadius: '8px' }}
                            labelStyle={{ color: '#e2e8f0' }}
                        />
                        <Legend />
                        <ReferenceLine
                            y={TARGET_INTENSITY}
                            stroke="#f59e0b"
                            strokeDasharray="5 5"
                            label={{ value: `Target: ${TARGET_INTENSITY}`, fill: '#f59e0b', position: 'top' }}
                        />
                        <Bar
                            dataKey="ghgIntensity"
                            name="GHG Intensity (gCO₂e/MJ)"
                            radius={[4, 4, 0, 0]}
                        >
                            {chartData.map((entry, index) => (
                                <rect key={index} fill={entry.fill} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>

            {/* Comparison Table */}
            <div className="card overflow-x-auto">
                <h3 className="text-lg font-semibold mb-4">Detailed Comparison</h3>
                <table className="w-full text-sm">
                    <thead>
                        <tr className="table-header">
                            <th className="px-4 py-3 text-left">Route ID</th>
                            <th className="px-4 py-3 text-left">Vessel / Fuel</th>
                            <th className="px-4 py-3 text-right">GHG Intensity</th>
                            <th className="px-4 py-3 text-right">% Diff from Baseline</th>
                            <th className="px-4 py-3 text-center">Compliant</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr className="border-t border-maritime-700/30 bg-blue-900/20">
                            <td className="px-4 py-3 font-mono text-blue-400">{data.baseline.routeId}</td>
                            <td className="px-4 py-3">{data.baseline.vesselType} / {data.baseline.fuelType}</td>
                            <td className="px-4 py-3 text-right font-mono">{data.baseline.ghgIntensity.toFixed(1)}</td>
                            <td className="px-4 py-3 text-right text-gray-500">— (Baseline)</td>
                            <td className="px-4 py-3 text-center">
                                {data.baseline.ghgIntensity <= TARGET_INTENSITY ? '✅' : '❌'}
                            </td>
                        </tr>
                        {data.comparisons.map(c => (
                            <tr key={c.route.routeId} className="border-t border-maritime-700/30 hover:bg-maritime-800/40">
                                <td className="px-4 py-3 font-mono text-blue-400">{c.route.routeId}</td>
                                <td className="px-4 py-3">{c.route.vesselType} / {c.route.fuelType}</td>
                                <td className="px-4 py-3 text-right font-mono">{c.route.ghgIntensity.toFixed(1)}</td>
                                <td className={`px-4 py-3 text-right font-mono ${c.percentDiff < 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                                    {c.percentDiff > 0 ? '+' : ''}{c.percentDiff.toFixed(2)}%
                                </td>
                                <td className="px-4 py-3 text-center text-lg">{c.compliant ? '✅' : '❌'}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
