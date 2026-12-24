import {
    CarFront,
    CalendarDays,
    Clock3,
    ArrowUpRight
} from 'lucide-react';
import { Link } from 'react-router-dom';

export default function DashboardHeader({
    user,
    firstName,
    totalBookings,
    upcomingBookings
}) {
    const stats = [
        [
            CalendarDays,
            'Bookings',
            totalBookings,
            'border-blue-200/80 bg-blue-50 text-brand',
            'from-brand to-cyan-400'
        ],
        [
            Clock3,
            'Upcoming',
            upcomingBookings,
            'border-amber-200/80 bg-amber-50 text-amber-600',
            'from-amber-500 to-amber-300'
        ],
        [
            CarFront,
            'Account',
            'Driver',
            'border-emerald-200/80 bg-emerald-50 text-emerald-600',
            'from-emerald-500 to-teal-400'
        ]
    ];

    return (
        <>
            {/* Welcome banner */}
            <div className="relative overflow-hidden rounded-3xl border border-blue-400/20 bg-gradient-to-br from-navy via-[#0D1E3A] to-blue-950 px-5 py-6 text-white shadow-2xl shadow-slate-950/20 sm:px-10 sm:py-10">
                <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-cyan-400/20 blur-3xl" />
                <div className="pointer-events-none absolute -left-16 bottom-0 h-52 w-52 rounded-full bg-blue-500/25 blur-3xl" />

                {/* Parking bay ki lines jaisa halka decoration */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-6 right-6 hidden gap-10 opacity-15 md:flex"
                >
                    {[0, 1, 2, 3].map(line => (
                        <span
                            key={line}
                            className="h-28 w-1.5 -skew-x-12 rounded-full bg-gradient-to-b from-cyan-200 to-white/20"
                        />
                    ))}
                </div>

                <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-4">
                        <Link
                            to="/profile"
                            title="View Profile"
                            className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-2xl border border-cyan-300/30 bg-gradient-to-br from-brand to-cyan-500 text-xl font-black text-white shadow-lg shadow-blue-950/40 ring-2 ring-white/15 transition-all duration-200 hover:scale-105 hover:ring-cyan-300/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 sm:h-16 sm:w-16"
                        >
                            {user?.profilePhoto ? (
                                <img
                                    src={user.profilePhoto}
                                    alt="Profile"
                                    className="h-full w-full object-cover"
                                />
                            ) : (
                                firstName.charAt(0).toUpperCase()
                            )}
                        </Link>

                        <div className="min-w-0">
                            <span className="inline-flex items-center rounded-full border border-cyan-300/25 bg-white/10 px-2.5 py-0.5 text-[10px] font-extrabold tracking-[0.16em] text-cyan-200 backdrop-blur">
                                DRIVER DASHBOARD
                            </span>
                            <h1 className="mt-2 break-words text-2xl font-extrabold tracking-tight sm:text-4xl">
                                Welcome, {firstName}.
                            </h1>
                            <p className="mt-1 text-sm text-slate-300 sm:text-base">
                                Your parking activity, all in one place.
                            </p>
                        </div>
                    </div>

                    <Link
                        to="/explore"
                        className="btn flex w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 font-extrabold text-brand shadow-lg shadow-slate-950/20 transition-all duration-200 hover:-translate-y-0.5 hover:bg-blue-50 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 sm:w-auto"
                    >
                        Find parking <ArrowUpRight size={16} />
                    </Link>
                </div>
            </div>

            {/* Stats: mobile par bhi teeno ek line mein */}
            <div className="mt-4 grid grid-cols-3 gap-2.5 sm:mt-6 sm:gap-4">
                {stats.map(([Icon, title, value, tone, bar]) => (
                    <div
                        key={title}
                        className="group relative flex min-w-0 flex-col items-center gap-2 overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-3 text-center shadow-sm shadow-slate-900/[0.04] transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-xl hover:shadow-blue-950/[0.07] sm:flex-row sm:gap-4 sm:p-5 sm:text-left"
                    >
                        <span
                            aria-hidden="true"
                            className={`absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r ${bar} opacity-80`}
                        />

                        <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-2xl border transition-transform duration-200 group-hover:scale-105 sm:h-12 sm:w-12 ${tone}`}>
                            <Icon size={20} />
                        </span>

                        <div className="min-w-0">
                            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 sm:text-xs">
                                {title}
                            </p>
                            <p className="mt-0.5 text-lg font-black leading-tight tracking-tight text-slate-900 tabular-nums sm:text-2xl">
                                {value}
                            </p>
                        </div>
                    </div>
                ))}
            </div>
        </>
    );
}