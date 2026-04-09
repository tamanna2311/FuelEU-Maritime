import { useState, useEffect, useCallback } from 'react';
import { Route } from '../../core/domain/types';
import { routeApi } from '../infrastructure/apiClient';

export default function RoutesTab() {
    const [routes, setRoutes] = useState<Route[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [filterVessel, setFilterVessel] = useState('');
    const [filterFuel, setFilterFuel] = useState('');
    const [filterYear, setFilterYear] = useState('');

    const fetchRoutes = useCallback(async () => {
        try {
            setLoading(true);
            const data = await routeApi.getAll();
            setRoutes(data);
            setError('');
        } catch (err: any) {
            setError(err.response?.data?.error || 'Failed to fetch routes');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { fetchRoutes(); }, [fetchRoutes]);

    const handleSetBaseline = async (routeId: string) => {
        try {
            await routeApi.setBaseline(routeId);
            await fetchRoutes();
        } catch (err: any) {
            setError(err.response?.data?.error || 'Failed to set baseline');
        }
    };

    const vesselTypes = [...new Set(routes.map(r => r.vesselType))];
    const fuelTypes = [...new Set(routes.map(r => r.fuelType))];
    const years = [...new Set(routes.map(r => r.year))];

    const filtered = routes.filter(r =>
        (!filterVessel || r.vesselType === filterVessel) &&
        (!filterFuel || r.fuelType === filterFuel) &&
        (!filterYear || r.year === Number(filterYear))
    );

    if (loading) return <div className="text-center py-12 text-gray-400">Loading routes...</div>;

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap gap-4">
                <select className="select-field" value={filterVessel} onChange={e => setFilterVessel(e.target.value)}>
                    <option value="">All Vessel Types</option>
                    {vesselTypes.map(v => <option key={v} value={v}>{v}</option>)}
                </select>
                <select className="select-field" value={filterFuel} onChange={e => setFilterFuel(e.target.value)}>
                    <option value="">All Fuel Types</option>
                    {fuelTypes.map(f => <option key={f} value={f}>{f}</option>)}
                </select>
                <select className="select-field" value={filterYear} onChange={e => setFilterYear(e.target.value)}>
                    <option value="">All Years</option>
                    {years.map(y => <option key={y} value={String(y)}>{y}</option>)}
                </select>
            </div>

            {error && <div className="bg-red-900/50 text-red-300 p-3 rounded-lg">{error}</div>}

            <div className="card overflow-x-auto">
                <table className="w-full text-sm">
                    <thead>
                        <tr className="table-header">
                            <th className="px-4 py-3 text-left">Route ID</th>
                            <th className="px-4 py-3 text-left">Vessel Type</th>
                            <th className="px-4 py-3 text-left">Fuel Type</th>
                            <th className="px-4 py-3 text-right">Year</th>
                            <th className="px-4 py-3 text-right">GHG Intensity (gCO₂e/MJ)</th>
                            <th className="px-4 py-3 text-right">Fuel Consumption (t)</th>
                            <th className="px-4 py-3 text-right">Distance (km)</th>
                            <th className="px-4 py-3 text-right">Total Emissions (t)</th>
                            <th className="px-4 py-3 text-center">Baseline</th>
                            <th className="px-4 py-3 text-center">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filtered.map(route => (
                            <tr key={route.routeId} className="border-t border-maritime-700/30 hover:bg-maritime-800/40 transition-colors">
                                <td className="px-4 py-3 font-mono text-blue-400">{route.routeId}</td>
                                <td className="px-4 py-3">{route.vesselType}</td>
                                <td className="px-4 py-3">
                                    <span className="px-2 py-1 rounded-full text-xs font-medium bg-maritime-700/60">
                                        {route.fuelType}
                                    </span>
                                </td>
                                <td className="px-4 py-3 text-right">{route.year}</td>
                                <td className="px-4 py-3 text-right font-mono">{route.ghgIntensity.toFixed(1)}</td>
                                <td className="px-4 py-3 text-right font-mono">{route.fuelConsumption.toLocaleString()}</td>
                                <td className="px-4 py-3 text-right font-mono">{route.distance.toLocaleString()}</td>
                                <td className="px-4 py-3 text-right font-mono">{route.totalEmissions.toLocaleString()}</td>
                                <td className="px-4 py-3 text-center">
                                    {route.isBaseline ? (
                                        <span className="text-emerald-400 font-bold">✓ Baseline</span>
                                    ) : (
                                        <span className="text-gray-500">—</span>
                                    )}
                                </td>
                                <td className="px-4 py-3 text-center">
                                    {!route.isBaseline && (
                                        <button
                                            className="btn-primary text-xs"
                                            onClick={() => handleSetBaseline(route.routeId)}
                                        >
                                            Set Baseline
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {filtered.length === 0 && (
                    <div className="text-center py-8 text-gray-500">No routes match filters</div>
                )}
            </div>
        </div>
    );
}
