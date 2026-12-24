import { Bike, Car, ChevronRight, LifeBuoy, MapPin, Route, Search } from 'lucide-react';
import { Link } from 'react-router-dom';

const focusRing =
    'focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 focus-visible:ring-offset-2 focus-visible:ring-offset-navy';

// Shared link styling: compact tap area, icon badge + arrow shift on hover
const linkClass = `group flex items-center gap-2.5 rounded-lg border border-transparent px-2 py-1.5 text-sm text-slate-300 transition-all duration-200 hover:border-blue-400/20 hover:bg-white/[0.06] hover:text-white ${focusRing}`;

const areas = ['Sitabuldi', 'Dharampeth', 'Sadar'];

// Icon + label + arrow for every footer link
function Row({ Icon, label }) {
    return (
        <>
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-md border border-blue-400/25 bg-blue-500/15 text-cyan-300 transition-colors group-hover:border-amber-300/40 group-hover:bg-amber-400/15 group-hover:text-amber-300">
                <Icon size={14} aria-hidden="true" />
            </span>
            <span className="flex-1 font-medium">{label}</span>
            <ChevronRight
                size={14}
                aria-hidden="true"
                className="text-slate-500 transition-transform duration-200 group-hover:translate-x-1 group-hover:text-cyan-300"
            />
        </>
    );
}

export default function Footer() {
    return (
        <footer className="relative overflow-hidden bg-gradient-to-b from-navy via-[#0D1E3A] to-[#081224] text-white">
            {/* Scoped smooth lane animation for car & bike */}
            <style>{`
                @keyframes apnaLaneDrive {
                    0% {
                        transform: translateX(-140px);
                    }
                    100% {
                        transform: translateX(calc(100vw + 140px));
                    }
                }
                .apna-drive-car {
                    animation: apnaLaneDrive 16s linear infinite;
                }
                .apna-drive-bike {
                    animation: apnaLaneDrive 11s linear infinite;
                    animation-delay: -5.5s;
                }
                @media (prefers-reduced-motion: reduce) {
                    .apna-drive-car,
                    .apna-drive-bike {
                        animation: none;
                    }
                }
            `}</style>

            {/* Ambient glows matched to Home & Navbar (blue/cyan dominant, amber subtle) */}
            <div className="pointer-events-none absolute -left-24 top-10 h-60 w-60 rounded-full bg-blue-500/15 blur-3xl" />
            <div className="pointer-events-none absolute -right-24 bottom-4 h-60 w-60 rounded-full bg-cyan-400/10 blur-3xl" />

            {/* Compact Animated Road Marking with moving Car & Bike */}
            <div className="relative h-7 w-full overflow-hidden border-b border-white/10 bg-[#070F1E]/90">
                <div
                    aria-hidden="true"
                    className="absolute inset-x-0 top-1/2 -translate-y-1/2 border-t-2 border-dashed border-amber-300/75"
                />

                <div
                    aria-hidden="true"
                    className="apna-drive-car absolute left-0 top-1/2 flex -translate-y-1/2 items-center gap-1 rounded-full border border-cyan-300/30 bg-navy/95 px-2 py-0.5 text-cyan-300 shadow-md shadow-blue-950/60"
                >
                    <Car size={13} />
                </div>

                <div
                    aria-hidden="true"
                    className="apna-drive-bike absolute left-0 top-1/2 flex -translate-y-1/2 items-center gap-1 rounded-full border border-amber-300/35 bg-navy/95 px-1.5 py-0.5 text-amber-300 shadow-md shadow-slate-950/60"
                >
                    <Bike size={12} />
                </div>
            </div>

            <div className="container relative pb-5 pt-7">
                {/* Compact Call to action */}
                <div className="relative flex flex-col gap-4 overflow-hidden rounded-2xl border border-blue-300/15 bg-white/[0.05] px-5 py-4 shadow-xl shadow-slate-950/25 backdrop-blur sm:flex-row sm:items-center sm:justify-between sm:px-6">
                    <div className="relative flex flex-wrap items-center gap-3">
                        <span className="inline-flex items-center rounded-full border border-cyan-300/25 bg-blue-500/15 px-2.5 py-0.5 text-[10px] font-bold tracking-[0.14em] text-cyan-200">
                            INSTANT DISCOVERY
                        </span>
                        <p className="text-lg font-extrabold leading-snug tracking-tight sm:text-xl">
                            Every Empty Spot, Just a Click Away.
                        </p>
                    </div>

                    <Link
                        to="/explore"
                        className={`relative inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand via-blue-600 to-cyan-500 px-5 py-2.5 text-sm font-extrabold text-white shadow-lg shadow-blue-600/30 transition-all duration-200 hover:-translate-y-0.5 hover:brightness-110 ${focusRing}`}
                    >
                        <Search size={16} aria-hidden="true" />
                        Find parking
                    </Link>
                </div>

                <div className="grid gap-6 border-b border-white/10 py-6 md:grid-cols-4 md:gap-8">
                    {/* Brand */}
                    <div className="md:col-span-2">
                        <div className="flex items-center gap-3">
                            <div className="rounded-xl border border-blue-300/20 bg-white/[0.06] p-1 shadow-inner">
                                <img
                                    src="/logo.png"
                                    alt="ApnaParking Logo"
                                    className="h-9 w-9 rounded-lg object-contain"
                                />
                            </div>
                            <div>
                                <span className="block text-xl font-extrabold leading-tight tracking-tight">
                                    ApnaParking
                                </span>
                                <span className="block text-[10px] font-semibold tracking-wider text-cyan-300/90">
                                    SMART CITY PARKING
                                </span>
                            </div>
                        </div>

                        <p className="mt-2.5 max-w-sm text-xs leading-6 text-slate-400 sm:text-sm">
                            Making hidden side-lane parking easier to discover, one smarter trip at a time.
                        </p>
                    </div>

                    {/* Explore */}
                    <nav aria-label="Explore" className="space-y-0.5">
                        <h4 className="mb-2 px-2 text-[11px] font-extrabold uppercase tracking-[0.16em] text-slate-400">
                            Explore
                        </h4>
                        <Link to="/explore" className={linkClass}><Row Icon={Search} label="Find parking" /></Link>
                        <a href="/#how" className={linkClass}><Row Icon={Route} label="How it works" /></a>
                        <Link to="/register" className={linkClass}><Row Icon={Car} label="Become a provider" /></Link>
                        <Link to="/support" className={linkClass}><Row Icon={LifeBuoy} label="Support tickets" /></Link>
                    </nav>

                    {/* Cities */}
                    <div>
                        <h4 className="mb-2 text-[11px] font-extrabold uppercase tracking-[0.16em] text-slate-400">
                            Built for cities
                        </h4>
                        <p className="text-xs leading-5 text-slate-400">
                            Demonstration focused on these areas of Nagpur.
                        </p>
                        <ul className="mt-2.5 flex flex-wrap gap-1.5">
                            {areas.map(area => (
                                <li
                                    key={area}
                                    className="flex items-center gap-1 rounded-full border border-blue-300/15 bg-white/[0.05] px-2.5 py-1 text-xs font-semibold text-slate-200 transition-colors hover:border-cyan-300/40 hover:bg-blue-500/15"
                                >
                                    <MapPin size={12} aria-hidden="true" className="text-cyan-300" />
                                    {area}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                {/* Extra bottom space so the floating Help button does not cover it */}
                <div className="flex flex-col gap-1.5 pb-10 pt-4 text-xs text-slate-400/80 sm:flex-row sm:items-center sm:justify-between sm:pb-0">
                    <p>© 2026 ApnaParking. By METRO-B.</p>
                    <p className="text-slate-400/80">Approved spaces • Transparent hourly rates</p>
                </div>
            </div>
        </footer>
    );
}