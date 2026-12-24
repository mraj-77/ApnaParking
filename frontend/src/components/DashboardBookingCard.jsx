import {
    CalendarDays,
    Eye,
    Clock,
    MapPin
} from 'lucide-react';

import LeaveTimer from './LeaveTimer';

export default function DashboardBookingCard({
    booking,
    statusStyles,
    setSelectedBooking,
    payLateExitFee,
    lateExitPayingId,
    retryPayment,
    payingId,
    cancel
}) {
    return (
        <article className="group overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-sm shadow-slate-900/[0.04] transition-all duration-300 hover:-translate-y-0.5 hover:border-brand/45 hover:shadow-xl hover:shadow-blue-950/[0.07] focus-within:ring-2 focus-within:ring-amber-400">
            {/* Subtle top accent strip */}
            <div
                aria-hidden="true"
                className="h-1 w-full bg-gradient-to-r from-brand via-blue-600 to-cyan-400 opacity-75 transition-opacity duration-300 group-hover:opacity-100"
            />

            <div className="flex items-start gap-4 p-4 sm:p-5">
                {/* Date block */}
                <div className="w-14 shrink-0 overflow-hidden rounded-2xl border border-slate-200/90 bg-slate-50/70 text-center shadow-2xs">
                    {booking.startTime ? (
                        <>
                            <p className="bg-gradient-to-r from-brand to-cyan-500 py-1 text-[10px] font-extrabold uppercase tracking-wider text-white">
                                {new Date(booking.startTime).toLocaleString('en-IN', { month: 'short' })}
                            </p>
                            <p className="py-2 text-2xl font-black leading-none tracking-tight text-slate-900">
                                {new Date(booking.startTime).getDate()}
                            </p>
                        </>
                    ) : (
                        <CalendarDays size={22} className="mx-auto my-4 text-slate-300" />
                    )}
                </div>

                <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:justify-between">
                    <div className="min-w-0">
                        <span className="inline-block break-all rounded-md border border-blue-100 bg-blue-50/80 px-2 py-0.5 text-[11px] font-extrabold tracking-wide text-brand">
                            {booking.bookingCode || 'Booking'}
                        </span>
                        <h3 className="mt-1.5 text-lg font-extrabold tracking-tight text-slate-900 transition-colors group-hover:text-brand">
                            {booking.slot?.parking?.name || 'Parking location'}
                        </h3>
                        <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-600">
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-slate-50 px-2.5 py-1">
                                <MapPin size={13} className="text-brand" />
                                {booking.slot?.slotCode || 'Slot'}
                            </span>
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-slate-50 px-2.5 py-1">
                                <Clock size={13} className="text-cyan-600" />
                                {booking.startTime
                                    ? new Date(booking.startTime).toLocaleString()
                                    : 'Date unavailable'}
                            </span>
                        </div>
                    </div>

                    <div className="shrink-0 sm:text-right">
                        <p className="text-xl font-black tracking-tight text-slate-900">
                            ₹{Number(booking.amount || 0).toFixed(2)}
                        </p>
                        <span
                            className={`mt-1.5 inline-block rounded-full border px-2.5 py-1 text-[11px] font-bold shadow-2xs ${statusStyles[booking.status] || 'border-slate-200 bg-slate-50 text-slate-600'
                                }`}
                        >
                            {(booking.status || 'UNKNOWN').replaceAll('_', ' ')}
                        </span>

                        {booking.payments?.flatMap(payment =>
                            (payment.refunds || []).map(refund => (
                                <div
                                    key={refund.id}
                                    className="mt-2.5 rounded-xl border border-slate-200/70 bg-slate-50/80 px-2.5 py-1.5 text-xs font-bold"
                                >
                                    <span
                                        className={
                                            refund.status === 'PROCESSED'
                                                ? 'text-emerald-700'
                                                : refund.status === 'PENDING'
                                                    ? 'text-amber-700'
                                                    : 'text-rose-700'
                                        }
                                    >
                                        {refund.status === 'PROCESSED'
                                            ? '✓ Refund Completed'
                                            : refund.status === 'PENDING'
                                                ? '↻ Refund Processing'
                                                : '✕ Refund Failed'}
                                    </span>
                                    <p className="mt-0.5 text-[11px] font-semibold text-slate-500">
                                        Refund Amount: ₹{Number(refund.amount).toFixed(2)}
                                    </p>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>

            {/* Actions */}
            <div className="flex flex-wrap items-center gap-3 border-t border-slate-200/70 bg-gradient-to-b from-[#F8FAFC] to-slate-50/90 px-4 py-3.5 sm:px-5">
                <button
                    onClick={() => setSelectedBooking(booking)}
                    className="btn btn-secondary flex items-center gap-2 rounded-xl !py-2 transition-all hover:border-brand/40 hover:bg-blue-50/60 hover:text-brand focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                >
                    <Eye size={16} />
                    View Details
                </button>

                <LeaveTimer booking={booking} />

                {booking.lateExitPaidAt && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-extrabold text-emerald-700">
                        ✓ Late Exit Fee Paid
                    </span>
                )}

                <div className="ml-auto flex flex-wrap items-center justify-end gap-2.5">
                    {['CONFIRMED', 'PENDING_PAYMENT'].includes(booking.status) && (
                        <button
                            onClick={() => cancel(booking.id)}
                            className="btn btn-secondary rounded-xl !py-2 transition-all hover:!border-rose-200 hover:!bg-rose-50 hover:!text-rose-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                        >
                            Cancel
                        </button>
                    )}

                    {booking.status === 'PENDING_PAYMENT' && (
                        <button
                            onClick={() => retryPayment(booking)}
                            disabled={payingId === booking.id}
                            className="btn btn-primary rounded-xl !py-2 shadow-sm shadow-blue-600/20 transition-all hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {payingId === booking.id ? 'Please wait...' : 'Pay Now'}
                        </button>
                    )}
                </div>

                {booking.status === 'CONFIRMED' &&
                    booking.lateExitRequestedAt &&
                    Number(booking.lateExitFee) > 0 &&
                    !booking.lateExitPaidAt && (
                        <div className="flex w-full flex-col gap-3 rounded-2xl border border-rose-200/90 bg-gradient-to-r from-rose-50/95 to-red-50/70 p-3.5 sm:flex-row sm:items-center sm:justify-between">
                            <p className="text-sm font-extrabold text-rose-700">
                                Late Exit Fee: ₹{Number(booking.lateExitFee).toFixed(2)}
                            </p>
                            <button
                                onClick={() => payLateExitFee(booking)}
                                disabled={lateExitPayingId === booking.id}
                                className="btn btn-primary rounded-xl !py-2 shadow-sm shadow-blue-600/20 transition-all hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {lateExitPayingId === booking.id
                                    ? 'Please wait...'
                                    : 'Pay Late Exit Fee'}
                            </button>
                        </div>
                    )}
            </div>
        </article>
    );
}