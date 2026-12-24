import api from '../../services/api';
import toast from 'react-hot-toast';
import { AlertTriangle, Check, CheckCircle2, Clock, Inbox, MapPin, Trash2, X, XCircle } from 'lucide-react';

const badgeStyles = {
    APPROVED: 'bg-emerald-50 text-emerald-700 border-emerald-200/90',
    CONFIRMED: 'bg-emerald-50 text-emerald-700 border-emerald-200/90',
    CAPTURED: 'bg-emerald-50 text-emerald-700 border-emerald-200/90',
    COMPLETED: 'bg-blue-50 text-brand border-blue-200/90',
    PENDING: 'bg-amber-50 text-amber-800 border-amber-200/90',
    PENDING_PAYMENT: 'bg-amber-50 text-amber-800 border-amber-200/90',
    CREATED: 'bg-amber-50 text-amber-800 border-amber-200/90',
    AUTHORIZED: 'bg-amber-50 text-amber-800 border-amber-200/90',
    INVESTIGATING: 'bg-violet-50 text-violet-700 border-violet-200/90',
    REJECTED: 'bg-rose-50 text-rose-700 border-rose-200/90',
    CANCELLED: 'bg-rose-50 text-rose-700 border-rose-200/90',
    FAILED: 'bg-rose-50 text-rose-700 border-rose-200/90',
    EXPIRED: 'bg-slate-100 text-slate-600 border-slate-200/90'
};

const badgeIcons = {
    APPROVED: CheckCircle2,
    CONFIRMED: CheckCircle2,
    CAPTURED: CheckCircle2,
    COMPLETED: CheckCircle2,
    REJECTED: XCircle,
    CANCELLED: XCircle,
    FAILED: XCircle
};

function StatusBadge({ status }) {
    const Icon = badgeIcons[status] || Clock;

    return (
        <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold shadow-2xs ${badgeStyles[status] || 'border-slate-200 bg-slate-100 text-slate-600'}`}>
            <Icon size={12} />
            {(status || 'UNKNOWN').replaceAll('_', ' ')}
        </span>
    );
}

const button =
    'inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-bold transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 active:scale-95';

export default function ParkingApprovals({
    parkings,
    approveParking,
    load
}) {
    return (
        <>
            {/* Delete requests */}
            {parkings.some(p => p.status === 'DELETE_PENDING') && (
                <section className="relative mt-6 overflow-hidden rounded-3xl border border-rose-200/90 bg-gradient-to-br from-rose-50/95 via-red-50/75 to-rose-50/60 p-4 shadow-sm shadow-rose-950/[0.05] sm:p-6">
                    <div
                        aria-hidden="true"
                        className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-rose-600 via-red-500 to-amber-400"
                    />

                    <h2 className="flex items-center gap-2.5 text-lg font-extrabold tracking-tight text-rose-800">
                        <span className="grid h-8 w-8 place-items-center rounded-xl bg-rose-600 text-white shadow-sm shadow-rose-600/25">
                            <AlertTriangle size={17} />
                        </span>
                        Delete requests
                    </h2>

                    <div className="mt-3.5 space-y-2.5">
                        {parkings.filter(p => p.status === 'DELETE_PENDING').map(p => (
                            <div
                                key={p.id}
                                className="flex flex-wrap items-center gap-3 rounded-2xl border border-rose-200/70 bg-white p-3.5 shadow-2xs transition-all hover:border-rose-300 hover:shadow-md"
                            >
                                <span className="min-w-[10rem] flex-1 font-extrabold text-slate-900">
                                    {p.name}
                                </span>

                                {[['Approve', true], ['Reject', false]].map(([label, approve]) => (
                                    <button
                                        key={label}
                                        type="button"
                                        className={`${button} ${approve
                                            ? 'bg-gradient-to-r from-rose-600 to-red-500 text-white shadow-sm shadow-rose-600/20 hover:brightness-110'
                                            : 'border border-slate-200/80 bg-slate-100/90 text-slate-700 hover:bg-slate-200/80'
                                            }`}
                                        onClick={async () => {
                                            if (approve && !window.confirm(`Delete ${p.name} and its photos?`)) return;

                                            try {
                                                const { data } = await api.post(
                                                    `/admin/parkings/${p.id}/delete-review`,
                                                    { approve }
                                                );
                                                toast.success(data.message);
                                                load();
                                            } catch (e) {
                                                toast.error(e.response?.data?.message || 'Action failed');
                                            }
                                        }}
                                    >
                                        {approve ? <Trash2 size={15} /> : <X size={15} />}
                                        {label}
                                    </button>
                                ))}
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {/* Parking approvals */}
            <section id="parkings" className="relative mt-6 scroll-mt-40 overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-4 shadow-sm shadow-slate-900/[0.04] sm:p-6">
                <div
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-brand via-blue-600 to-cyan-400"
                />

                <div className="flex items-center justify-between gap-3 pt-1">
                    <div className="flex items-center gap-3">
                        <span
                            aria-hidden="true"
                            className="h-6 w-1 rounded-full bg-gradient-to-b from-brand to-cyan-400"
                        />
                        <h2 className="text-xl font-extrabold tracking-tight text-slate-900">
                            Parking approvals
                        </h2>
                    </div>
                    <span className="rounded-full border border-blue-100 bg-blue-50/80 px-3 py-1 text-xs font-extrabold text-brand tabular-nums">
                        {parkings.length} records
                    </span>
                </div>

                {!parkings.length ? (
                    <div className="mt-5 rounded-2xl border border-dashed border-slate-200 bg-slate-50/80 py-10 text-center text-sm text-slate-500">
                        <span className="mx-auto mb-2.5 grid h-12 w-12 place-items-center rounded-2xl border border-slate-200/70 bg-white text-slate-300 shadow-2xs">
                            <Inbox size={24} />
                        </span>
                        <p className="font-bold text-slate-600">No parking locations submitted yet.</p>
                    </div>
                ) : (
                    <ul className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                        {parkings.map((parking) => (
                            <li
                                key={parking.id}
                                className="group flex flex-col rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/45 hover:shadow-xl hover:shadow-blue-950/[0.06]"
                            >
                                <div className="flex items-start gap-3">
                                    <span
                                        aria-hidden="true"
                                        className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-blue-400/25 bg-gradient-to-br from-brand to-cyan-500 text-xl font-black text-white shadow-sm shadow-blue-600/20 transition-transform duration-200 group-hover:-rotate-6"
                                    >
                                        P
                                    </span>
                                    <div className="min-w-0 flex-1">
                                        <p className="break-words font-extrabold text-slate-900 transition-colors group-hover:text-brand">
                                            {parking.name}
                                        </p>
                                        <p className="mt-0.5 inline-block rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-slate-500">
                                            {parking.parkingCode}
                                        </p>
                                    </div>
                                </div>

                                <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                                    <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/70 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-600">
                                        <MapPin size={13} className="text-brand" />
                                        {parking.area}
                                    </span>
                                    <StatusBadge status={parking.status} />
                                </div>

                                <div className="mt-auto grid grid-cols-2 gap-2 pt-4">
                                    <button
                                        onClick={() => approveParking(parking, 'APPROVED')}
                                        className={`${button} bg-gradient-to-r from-emerald-600 to-teal-500 text-white shadow-sm shadow-emerald-600/20 hover:brightness-110`}
                                    >
                                        <Check size={16} />
                                        Approve
                                    </button>

                                    <button
                                        onClick={() => approveParking(parking, 'REJECTED')}
                                        className={`${button} border border-rose-200/80 bg-rose-50 text-rose-700 hover:border-rose-300 hover:bg-rose-100`}
                                    >
                                        <X size={16} />
                                        Reject
                                    </button>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </section>
        </>
    );
}