import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    ArrowRight,
    ArrowUpRight,
    CheckCircle2,
    Clock3,
    MapPin,
    Navigation,
    ShieldCheck,
    Sparkles,
    Search,
    Route,
    Wallet,
    TrendingUp,
    RefreshCw,
    CarFront
} from 'lucide-react';

import api from '../services/api';
import ParkingCard from '../components/ParkingCard';

// How-it-works steps (content unchanged)
const steps = [
    [Search, 'Discover nearby', 'Search parking by area, price and vehicle type.'],
    [CheckCircle2, 'Choose your spot', 'Compare available spaces and review parking details.'],
    [Navigation, 'Arrive with ease', 'Reserve your slot and navigate to your selected location.']
];

const features = [
    [ShieldCheck, 'Approval-led listings', 'Locations go through an admin review before public listing.'],
    [Wallet, 'Transparent pricing', 'See hourly rates before starting a booking.'],
    [Route, 'Map-first discovery', 'Understand where a parking option is located.'],
    [TrendingUp, 'Useful city insights', 'Help operators understand demand and utilization.']
];

// Visual-only animated bay preview for the hero card
const bayPreview = [
    { code: 'A-01', state: 'free' },
    { code: 'A-02', state: 'booked' },
    { code: 'A-03', state: 'free' },
    { code: 'A-04', state: 'reserved' },
    { code: 'B-01', state: 'free' },
    { code: 'B-02', state: 'free' }
];

// Small standalone card: car drives in and parks into bay P-03
function CarParkingCard() {
    return (
        <div className="relative overflow-hidden rounded-2xl border border-blue-200/80 bg-white/95 p-3.5 shadow-lg shadow-blue-950/[0.06] backdrop-blur">
            <div className="flex items-center justify-between text-[11px] font-extrabold text-slate-700">
                <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                    Auto-bay check-in
                </span>
                <span className="apna-parked-badge rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] text-emerald-700">
                    P-03 Parked
                </span>
            </div>

            <div className="relative mt-2.5 h-14 overflow-hidden rounded-xl border border-slate-200/80 bg-gradient-to-r from-navy via-[#0F2344] to-blue-950">
                {/* Lane markings */}
                <div
                    aria-hidden="true"
                    className="absolute inset-x-0 top-1/2 -translate-y-1/2 border-t border-dashed border-amber-300/60"
                />

                {/* Target parking bay on the right */}
                <div
                    aria-hidden="true"
                    className="apna-bay-glow absolute right-2.5 top-1/2 flex h-10 w-16 -translate-y-1/2 flex-col items-center justify-center rounded-lg border-2 border-dashed border-emerald-300/80 bg-emerald-400/15 text-[10px] font-black text-emerald-200"
                >
                    <span>P-03</span>
                </div>

                {/* Animated car driving into the bay */}
                <div
                    aria-hidden="true"
                    className="apna-car-park absolute top-1/2 flex h-9 w-14 -translate-y-1/2 items-center justify-center rounded-lg border border-cyan-200/50 bg-gradient-to-r from-brand to-cyan-400 text-white shadow-md shadow-cyan-500/30"
                >
                    <CarFront size={18} />
                </div>
            </div>
        </div>
    );
}

export default function Home() {
    const [parkings, setParkings] = useState([]);
    const [area, setArea] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // UI only: which "how it works" step is highlighted
    const [activeStep, setActiveStep] = useState(0);

    const navigate = useNavigate();

    async function loadParkings() {
        setLoading(true);
        setError('');

        try {
            const response = await api.get('/parkings');

            const list = Array.isArray(response.data?.parkings)
                ? response.data.parkings
                : [];

            setParkings(
                list.filter(p => p && p.status === 'APPROVED')
            );
        } catch (err) {
            console.error('Parking API error:', err);
            setParkings([]);
            setError('Unable to load parking locations. Please try again.');
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadParkings();
    }, []);

    const areas = [
        ...new Set(
            parkings.map(p => p.area).filter(Boolean)
        )
    ];

    const availableTotal = parkings.reduce(
        (total, p) => total + Number(p.availableSlots || 0),
        0
    );

    function exploreParking() {
        const query = area
            ? `?area=${encodeURIComponent(area)}`
            : '';

        navigate(`/explore${query}`);
    }

    function goToArea(name) {
        navigate(`/explore?area=${encodeURIComponent(name)}`);
    }

    const ActiveIcon = steps[activeStep][0];

    return (
        <>
            <style>{`
                @keyframes apnaFadeUp {
                    from { opacity: 0; transform: translateY(14px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                @keyframes apnaFloat {
                    0%, 100% { transform: translateY(0px); }
                    50% { transform: translateY(-6px); }
                }
                @keyframes apnaLaneScan {
                    0% { transform: translateX(-100%); }
                    100% { transform: translateX(260%); }
                }
                @keyframes apnaCarPark {
                    0% { left: -64px; opacity: 0.2; }
                    15% { opacity: 1; }
                    68% { left: calc(100% - 82px); transform: translateY(-50%) scale(1); }
                    76% { left: calc(100% - 80px); transform: translateY(-50%) scale(0.96); }
                    92% { left: calc(100% - 80px); opacity: 1; }
                    100% { left: calc(100% - 80px); opacity: 0; }
                }
                @keyframes apnaBayGlow {
                    0%, 62% { border-color: rgba(110, 231, 183, 0.7); background-color: rgba(52, 211, 153, 0.14); }
                    72%, 94% { border-color: rgba(52, 211, 153, 1); background-color: rgba(16, 185, 129, 0.32); }
                    100% { border-color: rgba(110, 231, 183, 0.7); background-color: rgba(52, 211, 153, 0.14); }
                }
                @keyframes apnaParkedBadge {
                    0%, 66% { opacity: 0.55; }
                    74%, 95% { opacity: 1; }
                    100% { opacity: 0.55; }
                }
                .apna-fade-up {
                    animation: apnaFadeUp 0.6s cubic-bezier(0.22, 1, 0.36, 1) both;
                }
                .apna-float {
                    animation: apnaFloat 4.5s ease-in-out infinite;
                }
                .apna-lane-scan {
                    animation: apnaLaneScan 3.2s linear infinite;
                }
                .apna-car-park {
                    animation: apnaCarPark 4.4s cubic-bezier(0.22, 1, 0.36, 1) infinite;
                }
                .apna-bay-glow {
                    animation: apnaBayGlow 4.4s ease-in-out infinite;
                }
                .apna-parked-badge {
                    animation: apnaParkedBadge 4.4s ease-in-out infinite;
                }
                @media (prefers-reduced-motion: reduce) {
                    .apna-fade-up, .apna-float, .apna-lane-scan, .apna-car-park, .apna-bay-glow, .apna-parked-badge {
                        animation: none !important;
                    }
                }
            `}</style>

            {/* HERO SECTION */}
            <section className="relative overflow-hidden bg-gradient-to-b from-[#EEF4FF] via-[#F6F9FF] to-white">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-brand via-blue-600 to-cyan-400"
                />
                {/* Subtle background grid + ambient glows */}
                <div
                    className="pointer-events-none absolute inset-0 opacity-[0.35]"
                    style={{
                        backgroundImage:
                            'radial-gradient(circle at 1px 1px, #CBD5E1 1px, transparent 0)',
                        backgroundSize: '28px 28px'
                    }}
                />
                <div className="pointer-events-none absolute -right-24 -top-32 h-[560px] w-[560px] rounded-full bg-blue-200/55 blur-3xl" />
                <div className="pointer-events-none absolute -left-24 bottom-0 h-[420px] w-[420px] rounded-full bg-cyan-200/50 blur-3xl" />

                <div className="container relative grid items-center gap-12 py-16 lg:grid-cols-[1.1fr_.9fr] lg:gap-16 lg:py-24">
                    <div className="apna-fade-up">
                        <div className="inline-flex items-center gap-2 rounded-full border border-blue-200/80 bg-white/95 px-3.5 py-2 text-[11px] font-bold tracking-wider text-brand shadow-sm shadow-blue-900/5 backdrop-blur">
                            <span className="grid h-5 w-5 place-items-center rounded-full bg-blue-50 text-brand">
                                <Sparkles size={12} />
                            </span>
                            SMARTER PARKING DISCOVERY
                        </div>

                        <h1 className="mt-7 max-w-2xl text-5xl font-extrabold leading-[1.05] tracking-tight text-slate-900 sm:text-6xl lg:text-[68px]">
                            Find Parking.
                            <br />
                            <span className="bg-gradient-to-r from-brand via-blue-600 to-cyan-500 bg-clip-text text-transparent">
                                Skip the Traffic.
                            </span>
                        </h1>

                        <p className="mt-6 max-w-xl text-base leading-8 text-slate-500 sm:text-lg">
                            Discover approved parking spaces, compare hourly
                            prices and find available parking near your destination.
                        </p>

                        {/* Search Bar */}
                        <div className="mt-9 flex max-w-xl flex-col gap-2 rounded-2xl border border-slate-200/90 bg-white/95 p-2 shadow-xl shadow-blue-950/[0.06] backdrop-blur transition-all duration-200 focus-within:border-brand focus-within:ring-4 focus-within:ring-amber-400/35 sm:flex-row">
                            <div className="flex flex-1 items-center gap-3 px-3.5">
                                <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-blue-50">
                                    <MapPin className="text-brand" size={18} />
                                </div>

                                <input
                                    className="w-full bg-transparent py-3 font-medium text-slate-800 outline-none placeholder:text-slate-400"
                                    placeholder="Search area or landmark..."
                                    value={area}
                                    onChange={e => setArea(e.target.value)}
                                    onKeyDown={e => {
                                        if (e.key === 'Enter') {
                                            exploreParking();
                                        }
                                    }}
                                />
                            </div>

                            <button
                                type="button"
                                className="btn btn-primary rounded-xl px-6 py-3.5 font-extrabold shadow-md shadow-blue-600/20 transition-all hover:shadow-lg hover:shadow-blue-600/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                                onClick={exploreParking}
                            >
                                Explore parking <ArrowRight size={17} />
                            </button>
                        </div>

                        {/* Small animated car parking card */}
                        <div className="mt-4 max-w-xl">
                            <CarParkingCard />
                        </div>

                        {/* Quick area picks */}
                        {areas.length > 0 && (
                            <div className="mt-4 flex max-w-xl flex-wrap items-center gap-2">
                                <span className="mr-1 text-xs font-semibold text-slate-400">
                                    Popular:
                                </span>

                                {areas.slice(0, 4).map(item => (
                                    <button
                                        key={item}
                                        type="button"
                                        onClick={() => setArea(item)}
                                        className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${area === item
                                            ? 'border-brand bg-brand text-white shadow-sm shadow-blue-600/25'
                                            : 'border-slate-200/80 bg-white/90 text-slate-600 hover:border-brand/60 hover:bg-blue-50/50 hover:text-brand'
                                            }`}
                                    >
                                        {item}
                                    </button>
                                ))}
                            </div>
                        )}

                        <div className="mt-7 flex flex-wrap gap-x-6 gap-y-3 text-xs font-semibold text-slate-500">
                            <span className="flex items-center gap-2">
                                <CheckCircle2 size={15} className="text-emerald-500" />
                                Live availability
                            </span>

                            <span className="flex items-center gap-2">
                                <ShieldCheck size={15} className="text-emerald-500" />
                                Approved listings
                            </span>

                            <span className="flex items-center gap-2">
                                <Clock3 size={15} className="text-emerald-500" />
                                Simple booking
                            </span>
                        </div>
                    </div>

                    {/* LIVE PARKING SUMMARY + ANIMATED BAY PREVIEW */}
                    <div className="relative apna-fade-up">
                        <div className="absolute -inset-4 rotate-2 rounded-[36px] bg-gradient-to-br from-blue-300/60 via-cyan-200/50 to-amber-200/40 opacity-75 blur-[2px]" />

                        <div className="relative overflow-hidden rounded-[30px] border border-blue-400/20 bg-gradient-to-br from-navy via-[#0D1E3A] to-blue-950 p-6 text-white shadow-2xl shadow-slate-900/25 sm:p-8">
                            {/* Animated lane shimmer bar */}
                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-x-0 top-0 h-1 overflow-hidden bg-white/10"
                            >
                                <div className="apna-lane-scan h-full w-1/3 bg-gradient-to-r from-transparent via-cyan-300 to-transparent" />
                            </div>

                            <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-cyan-400/20 blur-3xl" />
                            <div className="pointer-events-none absolute -bottom-12 -left-12 h-40 w-40 rounded-full bg-blue-500/20 blur-3xl" />

                            <div className="relative flex items-start justify-between gap-4">
                                <div>
                                    <p className="text-[11px] font-bold tracking-[0.16em] text-cyan-200/90">
                                        PARKING OVERVIEW
                                    </p>

                                    <h3 className="mt-1.5 text-xl font-extrabold tracking-tight">
                                        Approved locations
                                    </h3>
                                </div>

                                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-400/15 px-3 py-1.5 text-[10px] font-bold tracking-wider text-emerald-300">
                                    <span className="h-1.5 w-1.5 animate-ping rounded-full bg-emerald-300" />
                                    LIVE API
                                </span>
                            </div>

                            <div className="relative mt-6 grid grid-cols-2 gap-4">
                                <div className="group rounded-2xl border border-white/10 bg-white/[0.06] p-4 transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/10 sm:p-5">
                                    <div className="grid h-10 w-10 place-items-center rounded-xl border border-cyan-300/20 bg-cyan-400/15 text-cyan-200">
                                        <MapPin size={20} />
                                    </div>

                                    <p className="mt-3.5 text-3xl font-extrabold tracking-tight tabular-nums sm:text-4xl">
                                        {loading ? '...' : parkings.length}
                                    </p>

                                    <p className="mt-1 text-xs font-medium text-slate-400">
                                        Approved locations
                                    </p>
                                </div>

                                <div className="group rounded-2xl border border-white/10 bg-white/[0.06] p-4 transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/10 sm:p-5">
                                    <div className="grid h-10 w-10 place-items-center rounded-xl border border-emerald-400/20 bg-emerald-400/15 text-emerald-300">
                                        <Navigation size={20} />
                                    </div>

                                    <p className="mt-3.5 text-3xl font-extrabold tracking-tight tabular-nums sm:text-4xl">
                                        {loading ? '...' : availableTotal}
                                    </p>

                                    <p className="mt-1 text-xs font-medium text-slate-400">
                                        Available slots
                                    </p>
                                </div>
                            </div>

                            {/* Smart Parking Bay Visualizer */}
                            <div className="relative mt-4 rounded-2xl border border-white/10 bg-white/[0.05] p-4">
                                <div className="flex items-center justify-between text-[11px] font-bold tracking-wider text-slate-300">
                                    <span className="inline-flex items-center gap-1.5">
                                        <CarFront size={14} className="text-cyan-300" />
                                        SMART BAY SNAPSHOT
                                    </span>
                                    <span className="text-emerald-300">Open · Reserved · Occupied</span>
                                </div>

                                <div className="mt-3 grid grid-cols-3 gap-2">
                                    {bayPreview.map(bay => (
                                        <div
                                            key={bay.code}
                                            className={`flex items-center justify-between rounded-xl border px-2.5 py-2 text-[11px] font-extrabold transition-transform duration-200 hover:scale-[1.03] ${bay.state === 'free'
                                                ? 'border-emerald-400/35 bg-emerald-400/15 text-emerald-200'
                                                : bay.state === 'reserved'
                                                    ? 'border-amber-400/40 bg-amber-400/15 text-amber-200'
                                                    : 'border-rose-400/30 bg-rose-500/15 text-rose-200'
                                                }`}
                                        >
                                            <span className="font-mono">{bay.code}</span>
                                            <span
                                                className={`h-2 w-2 rounded-full ${bay.state === 'free'
                                                    ? 'animate-pulse bg-emerald-400'
                                                    : bay.state === 'reserved'
                                                        ? 'bg-amber-400'
                                                        : 'bg-rose-400'
                                                    }`}
                                            />
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="relative mt-4 rounded-2xl border border-white/10 bg-white/[0.06] p-5">
                                <p className="text-[11px] font-bold tracking-[0.14em] text-slate-400">
                                    PARKING AREAS
                                </p>

                                {loading ? (
                                    <div className="mt-3.5 flex flex-wrap gap-2">
                                        {[0, 1, 2].map(i => (
                                            <div
                                                key={i}
                                                className="h-8 w-24 animate-pulse rounded-full bg-white/10"
                                            />
                                        ))}
                                    </div>
                                ) : error ? (
                                    <p className="mt-3 text-sm text-rose-300">
                                        Parking API unavailable.
                                    </p>
                                ) : areas.length > 0 ? (
                                    <div className="mt-3.5 flex flex-wrap gap-2">
                                        {areas.map(item => (
                                            <button
                                                key={item}
                                                type="button"
                                                onClick={() => goToArea(item)}
                                                className="group inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/10 px-3.5 py-2 text-xs font-semibold transition-all duration-200 hover:bg-white hover:text-navy focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                                            >
                                                {item}
                                                <ArrowUpRight
                                                    size={12}
                                                    className="-ml-3 opacity-0 transition-all group-hover:ml-0 group-hover:opacity-100"
                                                />
                                            </button>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="mt-3 text-sm text-slate-400">
                                        No approved parking areas available yet.
                                    </p>
                                )}
                            </div>

                            {error && (
                                <button
                                    type="button"
                                    onClick={loadParkings}
                                    className="relative mt-5 flex items-center gap-2 rounded text-sm font-semibold text-cyan-200 transition-colors hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                                >
                                    <RefreshCw size={15} />
                                    Retry connection
                                </button>
                            )}
                        </div>

                        <div className="apna-float absolute -bottom-6 -left-6 hidden items-center gap-3 rounded-2xl border border-slate-200/80 bg-white/95 p-4 shadow-xl shadow-slate-900/10 backdrop-blur sm:flex">
                            <div className="grid h-10 w-10 place-items-center rounded-xl border border-emerald-100 bg-emerald-50 text-emerald-600">
                                <Navigation size={18} />
                            </div>

                            <div>
                                <p className="text-[11px] font-medium text-slate-400">
                                    Your next stop
                                </p>

                                <p className="text-sm font-extrabold text-slate-900">
                                    A smarter parking choice
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* LIVE AREAS */}
            <section className="border-y border-slate-200/70 bg-white py-5">
                <div className="container flex items-center gap-4">
                    <span className="shrink-0 text-[11px] font-bold tracking-[0.14em] text-slate-400">
                        AVAILABLE AREAS
                    </span>

                    <div className="hidden h-5 w-px shrink-0 bg-slate-200 sm:block" />

                    <div className="flex items-center gap-2.5 overflow-x-auto py-1">
                        {areas.length > 0 ? (
                            areas.slice(0, 5).map(location => (
                                <button
                                    key={location}
                                    type="button"
                                    onClick={() => goToArea(location)}
                                    className="flex shrink-0 items-center gap-2 rounded-full border border-slate-200/90 bg-slate-50/60 px-4 py-2 text-sm font-bold text-slate-700 transition-all duration-200 hover:border-brand hover:bg-blue-50/60 hover:text-brand focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                                >
                                    <MapPin size={14} className="text-brand" />
                                    {location}
                                </button>
                            ))
                        ) : (
                            <span className="text-sm text-slate-400">
                                Areas will appear when approved listings are available.
                            </span>
                        )}
                    </div>
                </div>
            </section>

            {/* HOW IT WORKS (interactive stepper) */}
            <section className="section bg-[#F8FAFC]" id="how">
                <div className="container">
                    <div className="mx-auto max-w-2xl text-center">
                        <p className="eyebrow">HOW IT WORKS</p>

                        <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                            From circling blocks to{' '}
                            <span className="text-brand">parked in minutes.</span>
                        </h2>

                        <p className="mt-4 leading-7 text-slate-500">
                            Find approved parking, compare availability and
                            reserve your space before you arrive.
                        </p>
                    </div>

                    <div className="mt-12 grid items-stretch gap-6 lg:grid-cols-[1fr_1.1fr] lg:gap-8">
                        {/* Step list */}
                        <div className="grid gap-3.5">
                            {steps.map(([Icon, title, description], index) => {
                                const isActive = index === activeStep;

                                return (
                                    <button
                                        key={title}
                                        type="button"
                                        onClick={() => setActiveStep(index)}
                                        onMouseEnter={() => setActiveStep(index)}
                                        aria-pressed={isActive}
                                        className={`group flex items-start gap-4 rounded-2xl border p-5 text-left transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${isActive
                                            ? '-translate-y-0.5 border-brand bg-white shadow-xl shadow-blue-900/[0.06]'
                                            : 'border-slate-200/70 bg-white/70 hover:border-slate-300 hover:bg-white'
                                            }`}
                                    >
                                        <span
                                            className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl transition-all duration-200 ${isActive
                                                ? 'bg-gradient-to-br from-brand to-cyan-500 text-white shadow-md shadow-blue-600/25'
                                                : 'bg-blue-50 text-brand group-hover:bg-blue-100'
                                                }`}
                                        >
                                            <Icon size={21} />
                                        </span>

                                        <span className="flex-1">
                                            <span className="flex items-center justify-between gap-2">
                                                <span className="text-lg font-extrabold text-slate-900">
                                                    {title}
                                                </span>
                                                <span
                                                    className={`text-xs font-extrabold tracking-widest tabular-nums ${isActive ? 'text-brand' : 'text-slate-300'
                                                        }`}
                                                >
                                                    0{index + 1}
                                                </span>
                                            </span>

                                            <span className="mt-1 block text-sm leading-6 text-slate-500">
                                                {description}
                                            </span>
                                        </span>
                                    </button>
                                );
                            })}
                        </div>

                        {/* Step preview */}
                        <div className="relative flex min-h-[320px] flex-col justify-between overflow-hidden rounded-[30px] border border-blue-400/20 bg-gradient-to-br from-navy via-[#0D1E3A] to-blue-950 p-8 text-white shadow-2xl shadow-slate-900/15 sm:p-10">
                            <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-cyan-400/20 blur-3xl" />
                            <div className="pointer-events-none absolute -bottom-16 -left-16 h-48 w-48 rounded-full bg-blue-500/25 blur-3xl" />

                            <div className="relative flex items-start justify-between gap-4">
                                <span className="grid h-16 w-16 place-items-center rounded-2xl border border-cyan-300/25 bg-white/10 text-cyan-200 shadow-inner backdrop-blur">
                                    <ActiveIcon size={30} />
                                </span>

                                <span className="rounded-full border border-white/10 bg-white/10 px-3 py-1 text-[11px] font-bold tracking-widest text-cyan-200 tabular-nums">
                                    STEP 0{activeStep + 1} / 0{steps.length}
                                </span>
                            </div>

                            <div className="relative mt-6">
                                <h3 key={activeStep} className="apna-fade-up text-3xl font-extrabold tracking-tight">
                                    {steps[activeStep][1]}
                                </h3>

                                <p className="mt-3 max-w-md leading-7 text-slate-300">
                                    {steps[activeStep][2]}
                                </p>
                            </div>

                            <div className="relative mt-8 flex items-center justify-between gap-4 border-t border-white/10 pt-6">
                                <div className="flex items-center gap-2">
                                    {steps.map((step, index) => (
                                        <span
                                            key={step[1]}
                                            className={`h-1.5 rounded-full transition-all duration-300 ${index === activeStep
                                                ? 'w-10 bg-gradient-to-r from-brand to-cyan-300'
                                                : 'w-4 bg-white/20'
                                                }`}
                                        />
                                    ))}
                                </div>

                                <button
                                    type="button"
                                    onClick={() => setActiveStep((activeStep + 1) % steps.length)}
                                    className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm font-bold transition-all duration-200 hover:bg-white hover:text-navy focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                                >
                                    Next step
                                    <ArrowRight size={15} />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* APPROVED PARKING LISTINGS */}
            <section className="section border-y border-slate-100 bg-white" id="features">
                <div className="container">
                    <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
                        <div>
                            <p className="eyebrow">APPROVED PARKING</p>

                            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                                Explore available spaces.
                            </h2>

                            <p className="mt-3 text-slate-500">
                                Parking locations retrieved from the live database.
                            </p>
                        </div>

                        <Link
                            to="/explore"
                            className="btn btn-outline rounded-xl transition-all hover:border-brand hover:bg-brand hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                        >
                            View all parking <ArrowUpRight size={17} />
                        </Link>
                    </div>

                    {loading ? (
                        <div className="mt-10 grid gap-6 md:grid-cols-3" aria-label="Loading approved parking locations">
                            {[0, 1, 2].map(i => (
                                <div
                                    key={i}
                                    className="h-72 animate-pulse rounded-2xl border border-slate-200/60 bg-slate-100"
                                />
                            ))}
                        </div>
                    ) : error ? (
                        <div className="mt-10 rounded-2xl border border-rose-100 bg-rose-50/40 p-10 text-center shadow-sm">
                            <p className="font-medium text-rose-600">{error}</p>

                            <button
                                type="button"
                                onClick={loadParkings}
                                className="btn btn-primary mt-5 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                            >
                                <RefreshCw size={16} />
                                Try again
                            </button>
                        </div>
                    ) : parkings.length > 0 ? (
                        <div className="mt-10 grid gap-6 md:grid-cols-3">
                            {parkings.slice(0, 3).map((parking, index) => (
                                <ParkingCard
                                    p={parking}
                                    key={parking.id || parking.parkingCode || index}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="mt-10 rounded-2xl border border-dashed border-slate-200 bg-slate-50/80 px-6 py-16 text-center">
                            <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl border border-slate-200/70 bg-white shadow-sm">
                                <MapPin className="text-slate-300" size={28} />
                            </div>

                            <h3 className="mt-4 text-xl font-extrabold text-slate-900">
                                No approved parking yet
                            </h3>

                            <p className="mx-auto mt-2 max-w-md text-slate-500">
                                Parking locations will appear here after provider submission and admin approval.
                            </p>
                        </div>
                    )}
                </div>
            </section>

            {/* WHY APNAPARKING */}
            <section className="section bg-[#F8FAFC]">
                <div className="container">
                    <div className="grid items-center gap-12 lg:grid-cols-2">
                        <div>
                            <p className="eyebrow">WHY APNAPARKING</p>

                            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                                Less searching.
                                <br />
                                <span className="text-brand">More moving.</span>
                            </h2>

                            <p className="mt-5 leading-8 text-slate-500">
                                ApnaParking connects drivers with approved parking
                                providers and makes available spaces easier to discover.
                            </p>

                            <div className="mt-8 grid gap-4 sm:grid-cols-2">
                                {features.map(([Icon, title, description]) => (
                                    <div
                                        key={title}
                                        className="group flex gap-3.5 rounded-2xl border border-slate-200/70 bg-white p-4 transition-all duration-200 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-900/[0.06]"
                                    >
                                        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-blue-50 text-brand transition-all duration-200 group-hover:bg-brand group-hover:text-white group-hover:shadow-md group-hover:shadow-blue-600/20">
                                            <Icon size={20} />
                                        </span>

                                        <div>
                                            <h4 className="font-bold text-slate-900">{title}</h4>

                                            <p className="mt-1 text-sm leading-6 text-slate-500">
                                                {description}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="relative overflow-hidden rounded-[32px] border border-blue-400/20 bg-gradient-to-br from-navy via-[#0D1E3A] to-blue-950 p-8 text-white shadow-2xl shadow-slate-900/15 sm:p-10">
                            <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-cyan-400/20 blur-3xl" />
                            <div className="pointer-events-none absolute -bottom-16 -left-16 h-56 w-56 rounded-full bg-blue-500/25 blur-3xl" />

                            <div className="relative">
                                <span className="inline-flex items-center gap-2 rounded-full border border-cyan-300/25 bg-white/10 px-3 py-1 text-[11px] font-bold tracking-wider text-cyan-200">
                                    <ShieldCheck size={14} />
                                    NAGPUR DEMONSTRATION
                                </span>

                                <h3 className="mt-5 text-2xl font-extrabold tracking-tight sm:text-3xl">
                                    Built for drivers and space owners.
                                </h3>

                                <p className="mt-3 text-sm leading-7 text-slate-300">
                                    List idle slots in Sitabuldi, Dharampeth, or Sadar with admin verification, or reserve a confirmed spot before heading out.
                                </p>

                                <div className="mt-6 grid grid-cols-2 gap-3">
                                    <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-4">
                                        <p className="text-2xl font-extrabold tabular-nums text-cyan-300">
                                            {loading ? '...' : parkings.length}
                                        </p>
                                        <p className="mt-1 text-xs text-slate-300">Verified hubs</p>
                                    </div>
                                    <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-4">
                                        <p className="text-2xl font-extrabold tabular-nums text-emerald-300">
                                            {loading ? '...' : availableTotal}
                                        </p>
                                        <p className="mt-1 text-xs text-slate-300">Open slots right now</p>
                                    </div>
                                </div>

                                <div className="mt-7 flex flex-wrap gap-3">
                                    <Link
                                        to="/explore"
                                        className="btn btn-primary rounded-xl px-5 py-3 text-sm font-extrabold shadow-lg shadow-blue-600/25 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                                    >
                                        Browse map & list <ArrowRight size={16} />
                                    </Link>
                                    <Link
                                        to="/register"
                                        className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-white hover:text-navy focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                                    >
                                        List your space
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
}