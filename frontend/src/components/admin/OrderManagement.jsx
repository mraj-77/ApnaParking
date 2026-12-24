import {
    RefreshCw,
    CheckCircle2,
    Clock,
    XCircle,
    X,
    Loader2,
    Inbox,
    ChevronDown
} from 'lucide-react';

const badgeStyles = {
    CONFIRMED: 'bg-emerald-50 text-emerald-700 border-emerald-200/90',
    COMPLETED: 'bg-blue-50 text-brand border-blue-200/90',
    CANCELLED: 'bg-rose-50 text-rose-700 border-rose-200/90',
    CAPTURED: 'bg-emerald-50 text-emerald-700 border-emerald-200/90',
    CREATED: 'bg-amber-50 text-amber-800 border-amber-200/90',
    AUTHORIZED: 'bg-amber-50 text-amber-800 border-amber-200/90',
    PENDING_PAYMENT: 'bg-amber-50 text-amber-800 border-amber-200/90',
    FAILED: 'bg-rose-50 text-rose-700 border-rose-200/90',
    EXPIRED: 'bg-slate-100 text-slate-600 border-slate-200/90'
};

function StatusBadge({ status }) {
    const Icon = ['CONFIRMED', 'COMPLETED', 'CAPTURED'].includes(status)
        ? CheckCircle2
        : ['CANCELLED', 'FAILED'].includes(status)
            ? XCircle
            : Clock;

    return (
        <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold shadow-2xs ${badgeStyles[status] || 'border-slate-200 bg-slate-100 text-slate-600'}`}>
            <Icon size={12} />
            {(status || 'UNKNOWN').replaceAll('_', ' ')}
        </span>
    );
}

function Field({ label, value, note }) {
    return (
        <div className="min-w-0 rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2.5">
            <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-500">{label}</dt>
            <dd className="mt-0.5 break-words text-sm font-extrabold text-slate-900">{value}</dd>
            {note}
        </div>
    );
}

const button =
    'inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-bold transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 active:scale-95';

export default function OrderManagement({
    orders,
    loadingOrders,
    openOrders,
    closeOrders
}) {
    const capturedOrders = orders.filter(order =>
        order.payments?.some(payment => payment.status === 'CAPTURED')
    ).length;

    const pendingOrders = orders.filter(order =>
        order.payments?.some(payment =>
            ['CREATED', 'AUTHORIZED'].includes(payment.status)
        )
    ).length;

    const summary = [
        ['Total orders', orders.length, 'border-blue-200/80 bg-gradient-to-br from-[#F4F7FF] to-blue-50/70 text-navy'],
        ['Captured payments', capturedOrders, 'border-emerald-200/80 bg-gradient-to-br from-emerald-50/90 to-teal-50/60 text-emerald-800'],
        ['Pending payments', pendingOrders, 'border-amber-200/80 bg-gradient-to-br from-amber-50/90 to-yellow-50/60 text-amber-800']
    ];

    return (
        <section className="relative mt-6 overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-4 shadow-sm shadow-slate-900/[0.04] sm:p-6">
            {/* Subtle top accent strip */}
            <div
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-brand via-blue-600 to-cyan-400"
            />

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex items-start gap-3">
                    <span
                        aria-hidden="true"
                        className="mt-1 h-6 w-1 shrink-0 rounded-full bg-gradient-to-b from-brand to-cyan-400"
                    />
                    <div>
                        <h2 className="text-xl font-extrabold tracking-tight text-slate-900">
                            Order Management
                        </h2>
                        <p className="mt-0.5 text-sm text-slate-500">
                            Manage bookings and payment transactions.
                        </p>
                    </div>
                </div>

                <div className="flex gap-2">
                    <button
                        onClick={openOrders}
                        className={`${button} bg-navy text-white shadow-sm shadow-slate-900/15 hover:bg-gradient-to-r hover:from-brand hover:to-cyan-500 hover:shadow-md hover:shadow-blue-600/20`}
                    >
                        <RefreshCw size={15} />
                        Refresh
                    </button>
                    <button
                        onClick={closeOrders}
                        className={`${button} border border-slate-200/90 bg-slate-100/90 text-slate-700 hover:border-slate-300 hover:bg-slate-200/80`}
                    >
                        <X size={15} />
                        Close
                    </button>
                </div>
            </div>

            {loadingOrders ? (
                <p role="status" className="flex items-center justify-center gap-2.5 py-14 text-sm font-semibold text-slate-500">
                    <span className="grid h-8 w-8 place-items-center rounded-xl bg-blue-50 text-brand">
                        <Loader2 size={18} className="animate-spin" />
                    </span>
                    Loading orders...
                </p>
            ) : (
                <>
                    <div className="mt-6 grid grid-cols-3 gap-2.5 sm:gap-4">
                        {summary.map(([label, count, tone]) => (
                            <div key={label} className={`rounded-2xl border p-3.5 shadow-2xs sm:p-4 ${tone}`}>
                                <p className="text-2xl font-black tracking-tight tabular-nums sm:text-3xl">{count}</p>
                                <p className="mt-0.5 text-xs font-bold opacity-85 sm:text-sm">{label}</p>
                            </div>
                        ))}
                    </div>

                    {!orders.length ? (
                        <div className="mt-5 rounded-2xl border border-dashed border-slate-200 bg-slate-50/80 py-12 text-center text-slate-500">
                            <span className="mx-auto mb-2.5 grid h-12 w-12 place-items-center rounded-2xl border border-slate-200/70 bg-white text-slate-300 shadow-2xs">
                                <Inbox size={24} />
                            </span>
                            <p className="text-sm font-bold text-slate-600">No orders found.</p>
                        </div>
                    ) : (
                        <ul className="mt-5 space-y-4">
                            {orders.map(order => (
                                <li
                                    key={order.id}
                                    className="group rounded-2xl border border-slate-200/90 bg-white p-4 text-sm shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/45 hover:shadow-xl hover:shadow-blue-950/[0.06] sm:p-5"
                                >
                                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-slate-200 pb-3.5">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className="rounded-lg border border-blue-100 bg-blue-50/80 px-2.5 py-1 font-mono text-xs font-extrabold text-brand">
                                                {order.bookingCode}
                                            </span>
                                            <StatusBadge status={order.status} />
                                        </div>
                                        <span className="text-xl font-black tracking-tight text-slate-900 tabular-nums">
                                            ₹{Number(order.amount)}
                                        </span>
                                    </div>

                                    <dl className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                                        <Field
                                            label="Customer"
                                            value={order.user?.name || 'Unknown'}
                                            note={
                                                <>
                                                    <dd className="mt-0.5 break-all text-xs font-medium text-slate-500">{order.user?.email}</dd>
                                                    <dd className="text-xs font-medium text-slate-500">{order.user?.phone || 'No phone'}</dd>
                                                </>
                                            }
                                        />
                                        <Field
                                            label="Parking location"
                                            value={order.slot?.parking?.name || '—'}
                                            note={<dd className="mt-0.5 text-xs font-medium text-slate-500">{order.slot?.parking?.address || ''}</dd>}
                                        />
                                        <Field label="Slot" value={order.slot?.label || order.slot?.slotCode || '—'} />
                                        <Field
                                            label="Vehicle"
                                            value={order.vehicleNumber}
                                            note={<dd className="mt-0.5 text-xs font-medium text-slate-500">{order.vehicleType}</dd>}
                                        />
                                        <Field label="Start time" value={new Date(order.startTime).toLocaleString()} />
                                        <Field label="End time" value={new Date(order.endTime).toLocaleString()} />
                                    </dl>

                                    <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-slate-200/80 bg-slate-50/90 px-3.5 py-2.5">
                                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">Payment</span>
                                        {order.payments?.length ? (
                                            order.payments.map(payment => (
                                                <span key={payment.id} className="flex items-center gap-2 font-bold text-slate-900">
                                                    <StatusBadge status={payment.status} />
                                                    <span className="tabular-nums">₹{Number(payment.amount)}</span>
                                                </span>
                                            ))
                                        ) : (
                                            <span className="text-xs font-medium text-slate-400">No payment record</span>
                                        )}
                                    </div>

                                    <details className="group mt-2.5 rounded-xl border border-slate-100 bg-slate-50/50">
                                        <summary className="flex cursor-pointer list-none items-center justify-between rounded-xl px-3 py-2 text-xs font-bold text-slate-600 transition-colors hover:bg-slate-100/80 hover:text-brand focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400">
                                            <span>Razorpay IDs and booking date</span>
                                            <ChevronDown size={16} className="transition-transform duration-200 group-open:rotate-180" />
                                        </summary>
                                        <div className="space-y-2 border-t border-slate-200/70 px-3 py-2.5 text-xs text-slate-600">
                                            {order.payments?.map(payment => (
                                                <div key={payment.id} className="break-all font-mono text-[11px]">
                                                    <p>Razorpay Payment ID: {payment.providerPaymentId || '—'}</p>
                                                    <p>Razorpay Order ID: {payment.providerOrderId || '—'}</p>
                                                </div>
                                            ))}
                                            <p className="font-medium text-slate-500">
                                                Booking date: {new Date(order.createdAt).toLocaleString()}
                                            </p>
                                        </div>
                                    </details>
                                </li>
                            ))}
                        </ul>
                    )}
                </>
            )}
        </section>
    );
}