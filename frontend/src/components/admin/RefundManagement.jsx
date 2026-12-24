import { AlertTriangle, CheckCircle2, Clock, Inbox, Loader2, RefreshCw, RotateCcw, IndianRupee } from 'lucide-react';

const panel = 'relative overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-4 shadow-sm shadow-slate-900/[0.04] sm:p-6';

const button =
    'inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 active:scale-95 disabled:cursor-wait disabled:opacity-50';

export default function RefundManagement({
    refunds,
    loadingRefunds,
    processingRefundId,
    processRefund,
    openRefunds
}) {
    const pendingCount = refunds.filter(refund => refund.status === 'PENDING').length;

    return (
        <section className={`${panel} mt-6`}>
            {/* Subtle top accent strip */}
            <div
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-brand via-blue-600 to-cyan-400"
            />

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex items-center gap-3">
                    <span
                        aria-hidden="true"
                        className="h-6 w-1 rounded-full bg-gradient-to-b from-brand to-cyan-400"
                    />
                    <h2 className="text-xl font-extrabold tracking-tight text-slate-900">
                        Refund Management
                    </h2>
                    <span className="rounded-full border border-amber-300/80 bg-amber-50 px-3 py-1 text-xs font-extrabold text-amber-800 tabular-nums">
                        {pendingCount} Pending
                    </span>
                </div>

                <button
                    onClick={openRefunds}
                    className={`${button} bg-navy text-white shadow-sm shadow-slate-950/15 hover:bg-gradient-to-r hover:from-brand hover:to-cyan-500 hover:shadow-md hover:shadow-blue-600/20`}
                >
                    <RefreshCw size={15} />
                    Refresh Refunds
                </button>
            </div>

            {loadingRefunds ? (
                <p role="status" className="flex items-center justify-center gap-2.5 py-14 text-sm font-semibold text-slate-500">
                    <span className="grid h-8 w-8 place-items-center rounded-xl bg-blue-50 text-brand">
                        <Loader2 size={18} className="animate-spin" />
                    </span>
                    Loading refund requests...
                </p>
            ) : refunds.length === 0 ? (
                <div className="mt-5 rounded-2xl border border-dashed border-slate-200 bg-slate-50/80 py-12 text-center text-sm text-slate-500">
                    <span className="mx-auto mb-2.5 grid h-12 w-12 place-items-center rounded-2xl border border-slate-200/70 bg-white text-slate-300 shadow-2xs">
                        <Inbox size={24} />
                    </span>
                    <p className="font-bold text-slate-600">No refund requests found.</p>
                </div>
            ) : (
                <ul className="mt-5 space-y-4">
                    {refunds.map(refund => {
                        const booking = refund.payment?.booking;
                        const latestAttempt = refund.attempts?.[0];

                        const canProcess =
                            refund.status !== 'PROCESSED' &&
                            (
                                !latestAttempt ||
                                latestAttempt.status === 'FAILED'
                            );

                        const awaiting = latestAttempt?.status === 'PENDING';

                        return (
                            <li
                                key={refund.id}
                                className="group rounded-2xl border border-slate-200/90 bg-white p-4 text-sm shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/45 hover:shadow-xl hover:shadow-blue-950/[0.06] sm:p-5"
                            >
                                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-slate-200 pb-3.5">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="rounded-lg border border-blue-100 bg-blue-50/80 px-2.5 py-1 font-mono text-xs font-extrabold text-brand">
                                            {booking?.bookingCode || '—'}
                                        </span>
                                        <span
                                            className={`rounded-full border px-3 py-1 text-[11px] font-bold shadow-2xs ${refund.status === 'PROCESSED'
                                                ? 'border-emerald-200/90 bg-emerald-50 text-emerald-700'
                                                : refund.status === 'PENDING'
                                                    ? 'border-amber-200/90 bg-amber-50 text-amber-800'
                                                    : 'border-rose-200/90 bg-rose-50 text-rose-700'
                                                }`}
                                        >
                                            {refund.status}
                                        </span>
                                    </div>
                                    <span className="text-2xl font-black tracking-tight text-slate-900 tabular-nums">
                                        ₹{Number(refund.amount).toFixed(2)}
                                    </span>
                                </div>

                                <dl className="mt-3.5 grid gap-2.5 sm:grid-cols-3">
                                    <div className="rounded-xl border border-slate-100 bg-slate-50/75 px-3 py-2.5">
                                        <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Driver</dt>
                                        <dd className="mt-0.5 font-extrabold text-slate-900">{booking?.user?.name || '—'}</dd>
                                        <dd className="break-all text-xs font-medium text-slate-500">{booking?.user?.email || ''}</dd>
                                    </div>
                                    <div className="rounded-xl border border-slate-100 bg-slate-50/75 px-3 py-2.5">
                                        <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Parking</dt>
                                        <dd className="mt-0.5 font-extrabold text-slate-900">{booking?.slot?.parking?.name || '—'}</dd>
                                    </div>
                                    <div className="rounded-xl border border-slate-100 bg-slate-50/75 px-3 py-2.5">
                                        <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Date</dt>
                                        <dd className="mt-0.5 font-extrabold text-slate-900">{new Date(refund.createdAt).toLocaleString()}</dd>
                                    </div>
                                </dl>

                                <p className="mt-3 break-words rounded-xl border border-slate-200/75 bg-slate-50/90 px-3.5 py-2.5 text-slate-700">
                                    <span className="font-bold text-slate-500">Reason: </span>
                                    {refund.reason}
                                </p>

                                {refund.failureReason && (
                                    <p className="mt-2.5 flex items-start gap-2 rounded-xl border border-rose-200/80 bg-rose-50/90 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                                        <AlertTriangle size={15} className="mt-0.5 shrink-0" />
                                        <span>{refund.failureReason}</span>
                                    </p>
                                )}

                                <div className="mt-4 flex justify-end">
                                    {canProcess ? (
                                        <button
                                            onClick={() => processRefund(refund)}
                                            disabled={processingRefundId === refund.id}
                                            className={`${button} w-full border border-amber-300/80 bg-gradient-to-r from-amber-400 to-amber-300 text-slate-950 shadow-sm shadow-amber-400/20 hover:brightness-105 sm:w-auto`}
                                        >
                                            {processingRefundId === refund.id
                                                ? <Loader2 size={16} className="animate-spin" />
                                                : latestAttempt?.status === 'FAILED'
                                                    ? <RotateCcw size={16} />
                                                    : <IndianRupee size={16} />}
                                            {processingRefundId === refund.id
                                                ? 'Processing...'
                                                : latestAttempt?.status === 'FAILED'
                                                    ? 'Retry Refund'
                                                    : 'Process Refund'}
                                        </button>
                                    ) : (
                                        <span
                                            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-extrabold ${awaiting
                                                ? 'border-amber-200 bg-amber-50 text-amber-800'
                                                : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                                }`}
                                        >
                                            {awaiting ? <Clock size={14} /> : <CheckCircle2 size={14} />}
                                            {awaiting ? 'Awaiting confirmation' : 'Completed'}
                                        </span>
                                    )}
                                </div>
                            </li>
                        );
                    })}
                </ul>
            )}
        </section>
    );
}