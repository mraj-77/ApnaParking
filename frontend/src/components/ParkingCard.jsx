import { MapPin, Clock3, CarFront, ShieldCheck, ArrowUpRight, Info } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function ParkingCard({ p }) {
    const full = p.availableSlots === 0;

    // Same status logic as before, grouped so styling stays readable
    const limited = !full && p.availableSlots <= 3;

    const statusLabel = full ? 'Full' : limited ? 'Limited' : 'Available';

    const statusBadge = full
        ? 'bg-rose-50 text-rose-700 border-rose-200/90'
        : limited
            ? 'bg-amber-50 text-amber-700 border-amber-200/90'
            : 'bg-emerald-50 text-emerald-700 border-emerald-200/90';

    const statusDot = full
        ? 'bg-rose-500'
        : limited
            ? 'bg-amber-500'
            : 'bg-emerald-500';

    const barGradient = full
        ? 'from-rose-500 to-rose-400'
        : limited
            ? 'from-amber-500 to-amber-300'
            : 'from-emerald-500 to-teal-400';

    const countColor = full
        ? 'text-rose-600'
        : limited
            ? 'text-amber-600'
            : 'text-emerald-600';

    // Display only: fill bar showing how many slots are free
    const total = p.totalSlots || p.capacity;
    const freePercent = total ? Math.min(100, Math.round((p.availableSlots / total) * 100)) : 0;

    return (
        <article className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-slate-200/85 bg-white shadow-sm shadow-slate-900/[0.04] transition-all duration-300 hover:-translate-y-1.5 hover:border-brand/50 hover:shadow-2xl hover:shadow-blue-950/10 focus-within:ring-2 focus-within:ring-amber-400">
            {/* Subtle top accent strip */}
            <div
                aria-hidden="true"
                className="h-1 w-full bg-gradient-to-r from-brand via-blue-600 to-cyan-400 opacity-80 transition-opacity duration-300 group-hover:opacity-100"
            />

            {/* Header: parking sign, name and status */}
            <div className="flex items-start gap-3.5 px-5 pt-5">
                <span
                    aria-hidden="true"
                    className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-blue-400/25 bg-gradient-to-br from-brand to-cyan-500 text-2xl font-black text-white shadow-md shadow-blue-600/25 transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105"
                >
                    P
                </span>

                <div className="min-w-0 flex-1">
                    <h3 className="line-clamp-2 break-words text-lg font-extrabold leading-snug tracking-tight text-slate-900 transition-colors group-hover:text-brand">
                        {p.name}
                    </h3>
                    <span className="mt-0.5 inline-block rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-extrabold tracking-widest text-slate-500">
                        {p.parkingCode}
                    </span>
                </div>

                <span
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold shadow-2xs ${statusBadge}`}
                >
                    <span className={`h-2 w-2 rounded-full ${statusDot} ${!full ? 'animate-pulse' : ''}`} />
                    {statusLabel}
                </span>
            </div>

            <div className="flex flex-1 flex-col p-5">
                {/* Address and area */}
                <p className="flex items-start gap-2 text-sm leading-relaxed text-slate-500">
                    <MapPin size={16} className="mt-0.5 shrink-0 text-brand" />
                    <span className="line-clamp-2">{p.address}</span>
                </p>

                <span className="mt-2.5 inline-flex w-fit items-center gap-1 rounded-full border border-blue-100 bg-blue-50/70 px-3 py-1 text-xs font-bold text-brand">
                    {p.area}
                </span>

                {/* The two things a driver checks first: free slots and price */}
                <div className="mt-4 grid grid-cols-2 gap-2.5">
                    <div className="rounded-2xl border border-slate-200/75 bg-slate-50/80 px-3.5 py-3 transition-colors group-hover:border-blue-100 group-hover:bg-blue-50/30">
                        <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                            <CarFront size={13} className="text-brand" />
                            Free slots
                        </p>
                        <p className={`mt-1.5 text-2xl font-black tracking-tight sm:text-3xl ${countColor}`}>
                            {p.availableSlots}
                            <span className="ml-0.5 text-sm font-semibold text-slate-400">
                                /{total}
                            </span>
                        </p>
                    </div>

                    <div className="rounded-2xl border border-slate-200/75 bg-slate-50/80 px-3.5 py-3 transition-colors group-hover:border-blue-100 group-hover:bg-blue-50/30">
                        <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                            <Clock3 size={13} className="text-cyan-600" />
                            Per hour
                        </p>
                        <p className="mt-1.5 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
                            ₹{p.hourlyRate}
                        </p>
                    </div>
                </div>

                {/* Availability bar */}
                <div className="mt-3.5 rounded-2xl border border-slate-100 bg-slate-50/60 p-3">
                    <div className="flex items-center justify-between text-xs">
                        <span className={`font-bold ${countColor}`}>
                            {full
                                ? 'No free slots right now'
                                : limited
                                    ? `Hurry, only ${p.availableSlots} ${p.availableSlots === 1 ? 'slot' : 'slots'} left`
                                    : `${p.availableSlots} slots free right now`}
                        </span>
                        {total > 0 && (
                            <span className="font-bold text-slate-400">{freePercent}%</span>
                        )}
                    </div>

                    <div
                        aria-hidden="true"
                        className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200/80"
                    >
                        <div
                            className={`h-full rounded-full bg-gradient-to-r transition-all duration-500 ${barGradient}`}
                            style={{ width: `${freePercent}%` }}
                        />
                    </div>
                </div>

                {/* Footer: stays at the bottom so cards in a row line up */}
                <div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
                    <span className="flex items-center gap-1.5 text-xs text-slate-500">
                        {p.verified ? (
                            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200/80 bg-emerald-50 px-2.5 py-1 font-bold text-emerald-700">
                                <ShieldCheck size={14} className="text-emerald-600" />
                                Verified parking
                            </span>
                        ) : (
                            <span className="inline-flex items-center gap-1 text-slate-400">
                                <Info size={14} className="shrink-0" />
                                Demo listing · not verified
                            </span>
                        )}
                    </span>

                    {/* after:inset-0 makes the whole card clickable */}
                    <Link
                        to={`/parking/${p.parkingCode}`}
                        aria-label={`Details of ${p.name}`}
                        className="inline-flex shrink-0 items-center gap-1 rounded-full bg-navy px-4 py-2.5 text-sm font-bold text-white shadow-sm shadow-slate-900/15 transition-all duration-200 after:absolute after:inset-0 group-hover:bg-gradient-to-r group-hover:from-brand group-hover:to-cyan-500 group-hover:shadow-md group-hover:shadow-blue-600/25"
                    >
                        Details
                        <ArrowUpRight
                            size={16}
                            className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                        />
                    </Link>
                </div>
            </div>
        </article>
    );
}