import {
    Users,
    CalendarDays,
    Phone,
    Car,
    MapPin
} from 'lucide-react';

import {
    StatusBadge,
    SectionHeader
} from './ProviderUI';

export default function ProviderBookings({
    bookingTabs,
    bookingFilter,
    setBookingFilter,
    countFor,
    filteredBookings,
    money,
    dateTime,
    requestExit,
    confirmExit,
    exitBusyId
}) {
    const buttonBase =
        'w-full rounded-xl px-4 py-2.5 text-xs font-extrabold text-white shadow-sm transition-all duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50';

    // Exit actions: desktop table aur mobile cards dono isi ko use karte hain
    const renderActions = booking =>
        booking.status === 'CONFIRMED' && !booking.vehicleExitedAt && (
            <div className="flex flex-col gap-2">
                {!booking.lateExitRequestedAt && (
                    <button
                        onClick={() => requestExit(booking)}
                        disabled={exitBusyId === booking.id}
                        className={`${buttonBase} border border-amber-300/80 bg-gradient-to-r from-amber-500 to-amber-400 text-slate-950 shadow-amber-500/20 hover:brightness-105`}
                    >
                        {exitBusyId === booking.id
                            ? 'Please wait...'
                            : 'Request Vehicle Exit'}
                    </button>
                )}

                {booking.lateExitRequestedAt && (
                    <>
                        <p className="text-xs font-bold text-slate-600 tabular-nums">
                            Late Fee: {money(booking.lateExitFee)}
                        </p>

                        {Number(booking.lateExitFee) > 0 && !booking.lateExitPaidAt && (
                            <span className="rounded-lg border border-amber-200/90 bg-amber-50 px-2.5 py-1.5 text-xs font-bold text-amber-800">
                                Waiting for driver payment
                            </span>
                        )}

                        {(Number(booking.lateExitFee) === 0 || booking.lateExitPaidAt) && (
                            <button
                                onClick={() => confirmExit(booking)}
                                disabled={exitBusyId === booking.id}
                                className={`${buttonBase} bg-gradient-to-r from-emerald-600 to-teal-500 shadow-emerald-600/20 hover:brightness-110`}
                            >
                                {exitBusyId === booking.id
                                    ? 'Please wait...'
                                    : 'Confirm Vehicle Exit'}
                            </button>
                        )}
                    </>
                )}
            </div>
        );

    const renderCustomer = booking => (
        <div className="flex items-center gap-3">
            <span
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-cyan-300/30 bg-gradient-to-br from-navy via-[#0D1E3A] to-brand text-sm font-black uppercase text-white shadow-sm shadow-slate-950/15"
            >
                {(booking.customer?.name || 'Customer').charAt(0)}
            </span>
            <div className="min-w-0">
                <p className="truncate font-extrabold text-slate-900">
                    {booking.customer?.name || 'Customer'}
                </p>
                <p className="mt-0.5 flex items-center gap-1 text-xs font-medium text-slate-500">
                    <Phone size={12} className="text-brand" />
                    {booking.customer?.phone || 'Not provided'}
                </p>
            </div>
        </div>
    );

    const renderParking = booking => (
        <div>
            <p className="flex items-center gap-1.5 font-bold text-slate-800">
                <MapPin size={14} className="shrink-0 text-brand" />
                {booking.parkingName}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded-md border border-blue-100 bg-blue-50/90 px-2 py-1 font-extrabold text-brand">
                    {booking.slotCode}
                </span>
                <span className="inline-flex items-center gap-1 rounded-md border border-slate-200/90 bg-slate-50 px-2 py-1 font-semibold text-slate-600">
                    <Car size={12} className="text-cyan-600" />
                    {booking.vehicleNumber}
                </span>
            </div>
        </div>
    );

    // Start aur End ko ek chhoti timeline ki tarah dikhaya hai
    const renderSchedule = booking => (
        <div className="ml-1 space-y-3 border-l-2 border-slate-200/90 pl-4 text-xs">
            {[
                ['Start', booking.startTime, 'bg-emerald-500 ring-4 ring-emerald-500/15'],
                ['End', booking.endTime, 'bg-rose-500 ring-4 ring-rose-500/15']
            ].map(([label, value, dot]) => (
                <p key={label} className="relative text-slate-600">
                    <span className={`absolute -left-[22px] top-1 h-2 w-2 rounded-full ${dot}`} />
                    <span className="font-bold text-slate-900">{label}: </span>
                    <span className="tabular-nums">{dateTime(value)}</span>
                </p>
            ))}
        </div>
    );

    return (
        <section id="bookings" className="relative mt-12 scroll-mt-40">
            <div className="rounded-3xl border border-slate-200/90 bg-white p-4 shadow-sm shadow-slate-900/[0.04] sm:p-6">
                <div className="mb-5 border-b border-slate-100 pb-4">
                    <SectionHeader
                        icon={Users}
                        tone="border border-blue-200/80 bg-blue-50 text-brand"
                        title="Customer Bookings"
                        subtitle="Manage and monitor your parking reservations"
                    />
                </div>

                <div
                    role="tablist"
                    aria-label="Filter bookings by status"
                    className="mb-5 flex max-w-full gap-1 overflow-x-auto rounded-2xl border border-slate-200/80 bg-slate-100/90 p-1.5 shadow-inner sm:w-fit"
                >
                    {bookingTabs.map(([key, label]) => {
                        const isActive = bookingFilter === key;

                        return (
                            <button
                                key={key}
                                role="tab"
                                aria-selected={isActive}
                                onClick={() => setBookingFilter(key)}
                                className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${isActive
                                    ? 'bg-gradient-to-r from-brand to-cyan-500 text-white shadow-md shadow-blue-600/25'
                                    : 'text-slate-600 hover:bg-white hover:text-slate-900 hover:shadow-2xs'
                                    }`}
                            >
                                <span>{label}</span>
                                <span
                                    className={`min-w-5 rounded-full px-1.5 py-0.5 text-[11px] font-extrabold tabular-nums ${isActive
                                        ? 'border border-white/20 bg-white/20 text-white'
                                        : 'border border-slate-200/70 bg-white text-slate-600'
                                        }`}
                                >
                                    {countFor(key)}
                                </span>
                            </button>
                        );
                    })}
                </div>

                {filteredBookings.length === 0 ? (
                    <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/70 p-12 text-center">
                        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-blue-100 bg-blue-50 text-brand">
                            <CalendarDays size={30} />
                        </div>
                        <h3 className="mt-4 font-extrabold text-slate-900">No bookings found</h3>
                        <p className="mt-1 text-sm text-slate-500">
                            Customer bookings will appear here.
                        </p>
                    </div>
                ) : (
                    <>
                        {/* Mobile aur tablet: cards */}
                        <ul className="grid gap-4 md:grid-cols-2 xl:hidden">
                            {filteredBookings.map(booking => (
                                <li
                                    key={booking.id}
                                    className="group flex flex-col gap-4 overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/45 hover:shadow-xl hover:shadow-blue-950/[0.06]"
                                >
                                    <div className="flex items-start justify-between gap-3 border-b border-dashed border-slate-200 pb-3">
                                        <div className="min-w-0">
                                            <p className="inline-block break-all rounded-md border border-blue-100 bg-blue-50/80 px-2 py-0.5 font-mono text-xs font-extrabold text-brand">
                                                {booking.bookingCode}
                                            </p>
                                            <p className="mt-1 text-[11px] font-medium text-slate-400 tabular-nums">
                                                {dateTime(booking.createdAt)}
                                            </p>
                                        </div>
                                        <StatusBadge status={booking.status} />
                                    </div>

                                    {renderCustomer(booking)}
                                    {renderParking(booking)}
                                    {renderSchedule(booking)}

                                    <div className="mt-auto space-y-3 border-t border-slate-100 pt-3">
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Amount</span>
                                            <span className="text-lg font-black text-slate-900 tabular-nums">
                                                {money(booking.amount)}
                                            </span>
                                        </div>
                                        {renderActions(booking)}
                                    </div>
                                </li>
                            ))}
                        </ul>

                        {/* Badi screen: table */}
                        <div className="hidden overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-2xs xl:block">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="border-b border-slate-200/90 bg-gradient-to-r from-[#F8FAFC] to-blue-50/40 text-[11px] uppercase tracking-wider text-slate-500">
                                        <tr>
                                            {['Booking', 'Customer', 'Parking / Slot', 'Schedule', 'Amount', 'Status', 'Actions'].map(heading => (
                                                <th key={heading} className="px-5 py-3.5 font-extrabold">
                                                    {heading}
                                                </th>
                                            ))}
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-slate-100">
                                        {filteredBookings.map(booking => (
                                            <tr
                                                key={booking.id}
                                                className="transition-colors hover:bg-blue-50/45"
                                            >
                                                <td className="px-5 py-5">
                                                    <p className="inline-block rounded-md border border-blue-100 bg-blue-50/80 px-2 py-0.5 font-mono text-xs font-extrabold text-brand">
                                                        {booking.bookingCode}
                                                    </p>
                                                    <p className="mt-1.5 text-xs text-slate-400 tabular-nums">
                                                        {dateTime(booking.createdAt)}
                                                    </p>
                                                </td>
                                                <td className="px-5 py-5">{renderCustomer(booking)}</td>
                                                <td className="px-5 py-5">{renderParking(booking)}</td>
                                                <td className="min-w-52 px-5 py-5">{renderSchedule(booking)}</td>
                                                <td className="px-5 py-5 text-base font-black text-slate-900 tabular-nums">
                                                    {money(booking.amount)}
                                                </td>
                                                <td className="px-5 py-5">
                                                    <StatusBadge status={booking.status} />
                                                </td>
                                                <td className="min-w-52 px-5 py-5">{renderActions(booking)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </section>
    );
}