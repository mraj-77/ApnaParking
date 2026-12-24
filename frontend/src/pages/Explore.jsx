import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
    Search,
    SlidersHorizontal,
    MapPin,
    RefreshCw,
    LayoutGrid,
    Map as MapIcon,
    X
} from 'lucide-react';

import api from '../services/api';
import ParkingCard from '../components/ParkingCard';
import ParkingMap from '../components/ParkingMap';

// Display names for the vehicle filter chip
const vehicleLabels = {
    TWO_WHEELER: 'Two wheeler',
    FOUR_WHEELER: 'Four wheeler'
};

export default function Explore() {
    const [params] = useSearchParams();

    const [items, setItems] = useState([]);
    const [search, setSearch] = useState(params.get('area') || '');
    const [area, setArea] = useState('All areas');
    const [vehicle, setVehicle] = useState('All vehicles');
    const [max, setMax] = useState('');
    const [view, setView] = useState('list');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    async function loadParkings() {
        setLoading(true);
        setError('');

        try {
            const response = await api.get('/parkings');
            const data = response.data;

            const parkingList = Array.isArray(data?.parkings)
                ? data.parkings
                : [];

            setItems(parkingList);
        } catch (err) {
            console.error('Parking API error:', err);
            setItems([]);
            setError(
                err.response?.data?.message ||
                'Unable to connect to parking server. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadParkings();
    }, []);

    const areas = useMemo(() => {
        return [
            ...new Set(
                items
                    .map(p => p.area)
                    .filter(Boolean)
            )
        ].sort();
    }, [items]);

    const filtered = useMemo(() => {
        return items
            .filter(parking => {
                if (!parking || parking.status !== 'APPROVED') {
                    return false;
                }

                const name = parking.name || '';
                const parkingArea = parking.area || '';
                const address = parking.address || '';

                const matchesSearch =
                    !search ||
                    `${name} ${parkingArea} ${address} `
                        .toLowerCase()
                        .includes(search.toLowerCase());

                const matchesArea =
                    area === 'All areas' || parkingArea === area;

                const matchesVehicle =
                    vehicle === 'All vehicles' ||
                    parking.vehicleTypes?.includes(vehicle);

                const matchesPrice =
                    !max ||
                    Number(parking.hourlyRate) <= Number(max);

                return (
                    matchesSearch &&
                    matchesArea &&
                    matchesVehicle &&
                    matchesPrice
                );
            })
            .sort((a, b) => {
                return (
                    Number(Boolean(b.verified)) -
                    Number(Boolean(a.verified)) ||
                    Number(b.availableSlots || 0) -
                    Number(a.availableSlots || 0)
                );
            });
    }, [items, search, area, vehicle, max]);

    function resetFilters() {
        setSearch('');
        setArea('All areas');
        setVehicle('All vehicles');
        setMax('');
    }

    // Display only: chips for whichever filters are currently active
    const activeFilters = [
        search && { key: 'search', label: `"${search}"`, clear: () => setSearch('') },
        area !== 'All areas' && { key: 'area', label: area, clear: () => setArea('All areas') },
        vehicle !== 'All vehicles' && {
            key: 'vehicle',
            label: vehicleLabels[vehicle] || vehicle,
            clear: () => setVehicle('All vehicles')
        },
        max && { key: 'max', label: `Up to ₹${max}/hr`, clear: () => setMax('') }
    ].filter(Boolean);

    const labelClass = 'mb-1.5 block text-[11px] font-extrabold uppercase tracking-wider text-slate-500';
    const controlClass =
        'input rounded-xl border-slate-200/90 bg-white transition-all focus:border-brand focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400';

    return (
        <main className="container py-10">

            {/* Header */}
            <div className="relative overflow-hidden rounded-3xl border border-blue-200/70 bg-gradient-to-br from-[#F4F7FF] via-white to-cyan-50/60 px-6 py-8 shadow-sm shadow-blue-950/[0.04] sm:px-10 sm:py-10">
                <div
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-brand via-blue-600 to-cyan-400"
                />
                <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-cyan-400/15 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-24 left-1/4 h-56 w-56 rounded-full bg-blue-500/10 blur-3xl" />

                <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-end">
                    <div>
                        <span className="eyebrow inline-flex items-center gap-1.5 rounded-full border border-blue-200/80 bg-white/90 px-3 py-1 text-brand shadow-2xs">
                            <MapPin size={12} className="text-cyan-500" />
                            PARKING DISCOVERY
                        </span>

                        <h1 className="mt-3 text-4xl font-black tracking-tight text-navy sm:text-5xl">
                            Find your spot.
                        </h1>

                        <p className="mt-2.5 max-w-xl text-sm text-slate-600 sm:text-base">
                            Discover approved parking locations near your destination.
                        </p>
                    </div>

                    {/* View toggle */}
                    <div
                        role="tablist"
                        aria-label="Switch view"
                        className="inline-flex self-start rounded-2xl border border-slate-200/90 bg-white/90 p-1 shadow-sm backdrop-blur md:self-auto"
                    >
                        <button
                            type="button"
                            role="tab"
                            aria-selected={view === 'list'}
                            onClick={() => setView('list')}
                            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${view === 'list'
                                ? 'bg-gradient-to-r from-brand to-cyan-500 text-white shadow-md shadow-blue-600/20'
                                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                                }`}
                        >
                            <LayoutGrid size={16} />
                            List
                        </button>

                        <button
                            type="button"
                            role="tab"
                            aria-selected={view === 'map'}
                            onClick={() => setView('map')}
                            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${view === 'map'
                                ? 'bg-gradient-to-r from-brand to-cyan-500 text-white shadow-md shadow-blue-600/20'
                                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                                }`}
                        >
                            <MapIcon size={16} />
                            Map
                        </button>
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className="mt-6 grid items-end gap-3 rounded-3xl border border-slate-200/90 bg-white p-4 shadow-sm shadow-slate-900/[0.04] sm:grid-cols-2 sm:p-5 lg:grid-cols-[1.6fr_1fr_1fr_1fr_auto]">
                <div>
                    <label className={labelClass}>Search</label>

                    <div className="relative">
                        <Search
                            className="pointer-events-none absolute right-3.5 top-3.5 text-brand"
                            size={18}
                        />

                        <input
                            className={`${controlClass} pr-10`}
                            placeholder="Search area, landmark..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                        />
                    </div>
                </div>

                <div>
                    <label className={labelClass}>Area</label>

                    <select
                        className={controlClass}
                        value={area}
                        onChange={e => setArea(e.target.value)}
                    >
                        <option value="All areas">All areas</option>

                        {areas.map(item => (
                            <option key={item} value={item}>
                                {item}
                            </option>
                        ))}
                    </select>
                </div>

                <div>
                    <label className={labelClass}>Vehicle</label>

                    <select
                        className={controlClass}
                        value={vehicle}
                        onChange={e => setVehicle(e.target.value)}
                    >
                        <option value="All vehicles">All vehicles</option>
                        <option value="TWO_WHEELER">Two wheeler</option>
                        <option value="FOUR_WHEELER">Four wheeler</option>
                    </select>
                </div>

                <div>
                    <label className={labelClass}>Price</label>

                    <select
                        className={controlClass}
                        value={max}
                        onChange={e => setMax(e.target.value)}
                    >
                        <option value="">Any price</option>
                        <option value="25">Up to ₹25/hr</option>
                        <option value="30">Up to ₹30/hr</option>
                        <option value="40">Up to ₹40/hr</option>
                        <option value="50">Up to ₹50/hr</option>
                        <option value="100">Up to ₹100/hr</option>
                    </select>
                </div>

                <button
                    type="button"
                    className="btn btn-outline rounded-xl border-slate-200/90 px-4 py-3 font-bold text-slate-700 transition-all hover:border-brand/45 hover:bg-blue-50/70 hover:text-brand focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 active:scale-95"
                    onClick={resetFilters}
                >
                    <SlidersHorizontal size={16} />
                    Reset
                </button>
            </div>

            {/* Result bar + active filter chips */}
            <div className="mt-6 flex flex-col justify-between gap-3 text-sm sm:flex-row sm:items-center">
                <div className="flex flex-wrap items-center gap-2">
                    <span className="font-extrabold text-slate-900 tabular-nums">
                        {loading ? 'Loading parking...' : `${filtered.length} parking locations`}
                    </span>

                    {activeFilters.map(chip => (
                        <button
                            key={chip.key}
                            type="button"
                            onClick={chip.clear}
                            title="Remove filter"
                            className="group inline-flex items-center gap-1.5 rounded-full border border-blue-200/70 bg-blue-50/70 px-3 py-1 text-xs font-bold text-brand transition-all hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                        >
                            {chip.label}
                            <X size={12} />
                        </button>
                    ))}
                </div>

                <span className="inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-white px-3 py-1 text-xs font-semibold text-slate-500 shadow-2xs">
                    <span
                        className={`h-2 w-2 rounded-full ${loading
                            ? 'animate-pulse bg-amber-400'
                            : error
                                ? 'bg-rose-500'
                                : 'bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.75)]'
                            }`}
                    />
                    {loading ? 'Connecting...' : error ? 'API unavailable' : 'Live API data'}
                </span>
            </div>

            {error && (
                <div className="relative mt-5 overflow-hidden rounded-3xl border border-rose-200/90 bg-gradient-to-br from-rose-50/90 to-red-50/60 p-6 text-center shadow-sm">
                    <div
                        aria-hidden="true"
                        className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-rose-600 to-amber-400"
                    />
                    <p className="font-bold text-rose-700">
                        {error}
                    </p>

                    <button
                        type="button"
                        onClick={loadParkings}
                        className="btn btn-primary mt-4 rounded-xl font-extrabold shadow-md shadow-blue-600/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                    >
                        <RefreshCw size={16} />
                        Retry
                    </button>
                </div>
            )}

            {loading && (
                <div
                    className="mt-5 grid gap-5 md:grid-cols-2 xl:grid-cols-3"
                    aria-label="Fetching approved parking locations"
                >
                    {[0, 1, 2, 3, 4, 5].map(i => (
                        <div
                            key={i}
                            className="h-72 animate-pulse rounded-3xl border border-slate-200/80 bg-gradient-to-br from-slate-100 via-blue-50/50 to-slate-100 motion-reduce:animate-none"
                        />
                    ))}
                </div>
            )}

            {!loading && !error && (
                <>
                    {view === 'map' ? (
                        <div className="isolate mt-5 h-[560px] overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-2 shadow-sm shadow-slate-900/[0.04]">
                            <ParkingMap parkings={filtered} />
                        </div>
                    ) : (
                        <div className="mt-5 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                            {filtered.map((parking, index) => (
                                <ParkingCard
                                    p={parking}
                                    key={parking.id || parking.parkingCode || index}
                                />
                            ))}
                        </div>
                    )}

                    {filtered.length === 0 && (
                        <div className="mt-5 rounded-3xl border-2 border-dashed border-slate-200 bg-slate-50/80 py-16 text-center">
                            <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl border border-blue-100 bg-blue-50 text-brand shadow-2xs">
                                <MapPin size={28} />
                            </span>

                            <h3 className="mt-4 text-xl font-extrabold text-slate-900">
                                No approved parking found
                            </h3>

                            <p className="mt-2 text-sm text-slate-500">
                                No matching approved parking listings are currently available.
                            </p>

                            {activeFilters.length > 0 && (
                                <button
                                    type="button"
                                    onClick={resetFilters}
                                    className="btn btn-outline mt-5 rounded-xl border-slate-200 bg-white font-bold text-slate-700 hover:border-brand/45 hover:text-brand focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                                >
                                    <SlidersHorizontal size={16} />
                                    Clear filters
                                </button>
                            )}
                        </div>
                    )}
                </>
            )}
        </main>
    );
}