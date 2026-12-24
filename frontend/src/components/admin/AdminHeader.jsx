import { Link } from 'react-router-dom';
import { Car, ChevronRight, ParkingSquare } from 'lucide-react';

const focusRing =
    'focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:ring-offset-navy';

// Tap to jump to that section; amber when work is waiting, green when clear
function PendingCard({ href, Icon, count, label }) {
    const waiting = count > 0;

    return (
        <a
            href={href}
            className={`group flex min-w-0 flex-col items-start gap-3 rounded-2xl border p-3.5 backdrop-blur transition-all duration-200 hover:-translate-y-0.5 motion-reduce:transform-none sm:flex-row sm:items-center lg:w-60 ${focusRing} ${waiting
                ? 'border-amber-300/45 bg-amber-400/12 shadow-lg shadow-amber-950/20 hover:border-amber-300/75 hover:bg-amber-400/20'
                : 'border-cyan-300/20 bg-white/[0.06] hover:border-cyan-300/40 hover:bg-white/[0.11]'
                }`}
        >
            <span
                className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl transition-transform duration-200 group-hover:scale-105 ${waiting
                    ? 'bg-gradient-to-br from-amber-400 to-amber-300 text-slate-950 shadow-md shadow-amber-400/20'
                    : 'bg-gradient-to-br from-emerald-500 to-teal-400 text-white shadow-md shadow-emerald-600/20'
                    }`}
            >
                <Icon size={21} aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
                <span className="block text-2xl font-black leading-none tracking-tight tabular-nums text-white">
                    {count}
                </span>
                <span className="mt-1 block text-xs font-semibold text-slate-300">
                    {label}
                </span>
            </span>
            <ChevronRight
                size={17}
                aria-hidden="true"
                className={`hidden transition-transform duration-200 group-hover:translate-x-1 sm:block ${waiting ? 'text-amber-300' : 'text-cyan-300/80'
                    }`}
            />
        </a>
    );
}

export default function AdminHeader({
    user,
    data,
    pendingProviders,
    pendingParkings
}) {
    return (
        <div className="relative overflow-hidden rounded-3xl border border-blue-400/20 bg-gradient-to-br from-navy via-[#0D1E3A] to-blue-950 text-white shadow-2xl shadow-slate-950/20">
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-cyan-400/20 blur-3xl"
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -left-20 bottom-0 h-52 w-52 rounded-full bg-blue-500/25 blur-3xl"
            />

            <div className="relative flex flex-col justify-between gap-6 px-5 py-7 sm:px-8 sm:py-9 lg:flex-row lg:items-center">
                <div className="flex items-center gap-4">
                    <Link
                        to="/profile"
                        title="View Profile"
                        className={`grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-2xl border border-cyan-300/35 bg-gradient-to-br from-brand to-cyan-500 text-xl font-black text-white shadow-lg shadow-blue-950/40 ring-2 ring-white/15 transition-all duration-200 hover:scale-105 hover:border-amber-300 ${focusRing}`}
                    >
                        {user?.profilePhoto ? (
                            <img src={user.profilePhoto} alt="Profile" className="h-full w-full object-cover" />
                        ) : (
                            (user?.name || 'A').charAt(0).toUpperCase()
                        )}
                    </Link>

                    <div className="min-w-0">
                        <span className="inline-flex items-center rounded-full border border-cyan-300/25 bg-white/10 px-2.5 py-0.5 text-[10px] font-extrabold tracking-[0.16em] text-cyan-200 backdrop-blur">
                            CONTROL CENTRE
                        </span>
                        <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-4xl">
                            Admin dashboard
                        </h1>
                        <p className="mt-1 text-sm text-slate-300">
                            Manage providers, parking locations and user reports.
                        </p>
                    </div>
                </div>

                {data && (
                    <div className="grid grid-cols-2 gap-3">
                        <PendingCard
                            href="#providers"
                            Icon={Car}
                            count={pendingProviders}
                            label="providers pending"
                        />
                        <PendingCard
                            href="#parkings"
                            Icon={ParkingSquare}
                            count={pendingParkings}
                            label="parkings pending"
                        />
                    </div>
                )}
            </div>
        </div>
    );
}