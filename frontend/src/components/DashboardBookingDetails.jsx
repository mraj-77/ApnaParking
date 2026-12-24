import {
    X,
    CalendarDays,
    Clock3,
    CarFront
} from 'lucide-react';

import LeaveTimer from './LeaveTimer';

export default function DashboardBookingDetails({
    booking,
    onClose
}) {
    if (!booking) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
            {/* Background overlay */}
            <div
                className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm transition-opacity"
                onClick={onClose}
            />

            {/* Popup: mobile par bottom sheet, badi screen par center */}
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="booking-details-title"
                className="relative z-10 flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl border border-slate-200/80 bg-white shadow-2xl shadow-slate-950/25 sm:rounded-3xl"
            >
                {/* Subtle top accent strip */}
                <div
                    aria-hidden="true"
                    className="h-1 w-full shrink-0 bg-gradient-to-r from-brand via-blue-600 to-cyan-400"
                />

                {/* Header */}
                <div className="flex items-start justify-between gap-3 border-b border-slate-100 bg-white p-5">
                    <div className="min-w-0">
                        <h2 id="booking-details-title" className="text-xl font-extrabold tracking-tight text-slate-900">
                            Booking Details
                        </h2>
                        <span className="mt-1.5 inline-block break-all rounded-md border border-blue-100 bg-blue-50/80 px-2 py-0.5 text-xs font-extrabold tracking-wide text-brand">
                            {booking.bookingCode || 'Booking'}
                        </span>
                    </div>

                    <button
                        onClick={onClose}
                        aria-label="Close booking details"
                        className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-slate-200/80 bg-slate-50 text-slate-500 transition-all hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                    >
                        <X size={18} />
                    </button>
                </div>

                {/* Booking information */}
                <div className="min-h-0 space-y-4 overflow-y-auto p-5">
                    <div className="relative overflow-hidden rounded-2xl border border-blue-400/20 bg-gradient-to-br from-navy via-[#0D1E3A] to-blue-900 p-5 text-white shadow-lg shadow-slate-950/15">
                        <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-cyan-400/15 blur-2xl" />

                        <p className="relative text-[11px] font-bold uppercase tracking-[0.14em] text-cyan-200">
                            Parking Location
                        </p>
                        <h3 className="relative mt-1 text-lg font-extrabold tracking-tight">
                            {booking.slot?.parking?.name || 'Parking location'}
                        </h3>
                        <div className="relative mt-3.5 flex flex-wrap gap-2 text-xs font-bold">
                            <span className="rounded-lg border border-white/15 bg-white/10 px-3 py-1.5 backdrop-blur">
                                Slot: {booking.slot?.slotCode || 'N/A'}
                            </span>
                            {booking.vehicleNumber && (
                                <span className="flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/10 px-3 py-1.5 backdrop-blur">
                                    <CarFront size={14} className="text-cyan-300" />
                                    Vehicle: {booking.vehicleNumber}
                                </span>
                            )}
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        {[
                            [CalendarDays, 'Start Time', booking.startTime],
                            [Clock3, 'End Time', booking.endTime]
                        ].map(([Icon, label, value]) => (
                            <div
                                key={label}
                                className="rounded-2xl border border-slate-200/90 bg-slate-50/70 p-4 transition-colors hover:border-blue-200"
                            >
                                <span className="mb-2.5 grid h-8 w-8 place-items-center rounded-xl border border-blue-100 bg-blue-50 text-brand">
                                    <Icon size={16} />
                                </span>
                                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                    {label}
                                </p>
                                <p className="mt-1 text-sm font-extrabold leading-snug text-slate-900">
                                    {value
                                        ? new Date(value).toLocaleString()
                                        : 'N/A'}
                                </p>
                            </div>
                        ))}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs">
                        <div>
                            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                Booking Status
                            </p>
                            <p className="mt-1 text-base font-extrabold text-slate-900">
                                {booking.status?.replaceAll('_', ' ')}
                            </p>
                        </div>
                        <div className="text-right">
                            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                Booking Amount
                            </p>
                            <p className="mt-0.5 text-2xl font-black tracking-tight text-slate-900">
                                ₹{Number(booking.amount || 0).toFixed(2)}
                            </p>
                        </div>
                    </div>

                    {/* Live booking timer */}
                    {booking.status === 'CONFIRMED' && (
                        <div className="rounded-2xl border border-blue-100 bg-gradient-to-br from-[#F4F7FF] to-blue-50/60 p-4">
                            <h3 className="mb-2.5 text-xs font-extrabold uppercase tracking-[0.14em] text-brand">
                                Booking Timer
                            </h3>
                            <LeaveTimer booking={booking} />
                        </div>
                    )}

                    {/* Late exit information */}
                    {booking.lateExitRequestedAt && (
                        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200/90 bg-gradient-to-r from-rose-50/95 to-red-50/70 p-4">
                            <div>
                                <p className="text-sm font-extrabold text-rose-700">
                                    Late Exit Fee
                                </p>
                                <p className="mt-0.5 text-xs font-semibold text-slate-600">
                                    {booking.lateExitPaidAt
                                        ? 'Payment completed'
                                        : 'Payment pending'}
                                </p>
                            </div>
                            <p className="text-xl font-black tracking-tight text-rose-700">
                                ₹{Number(booking.lateExitFee || 0).toFixed(2)}
                            </p>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="border-t border-slate-100 bg-slate-50/60 p-4 pb-[calc(1rem+env(safe-area-inset-bottom,0px))] sm:p-5">
                    <button
                        onClick={onClose}
                        className="btn btn-primary w-full rounded-xl shadow-md shadow-blue-600/20 transition-all hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
}