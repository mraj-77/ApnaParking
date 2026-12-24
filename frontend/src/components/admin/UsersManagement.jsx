import { useState } from 'react';
import { Search, Trash2, X, CheckCircle2, Clock, XCircle, Eye, Loader2, User } from 'lucide-react';

const styles = {
    green: 'bg-emerald-50 text-emerald-700 border-emerald-200/90',
    blue: 'bg-blue-50 text-brand border-blue-200/90',
    amber: 'bg-amber-50 text-amber-800 border-amber-200/90',
    violet: 'bg-violet-50 text-violet-700 border-violet-200/90',
    rose: 'bg-rose-50 text-rose-700 border-rose-200/90',
    slate: 'bg-slate-100 text-slate-600 border-slate-200/90'
};

// status: [colour, icon]
const badges = {
    APPROVED: ['green', CheckCircle2], CONFIRMED: ['green', CheckCircle2], CAPTURED: ['green', CheckCircle2],
    VERIFIED: ['green', CheckCircle2], PROCESSED: ['green', CheckCircle2], COMPLETED: ['blue', CheckCircle2],
    PENDING: ['amber', Clock], PENDING_PAYMENT: ['amber', Clock], CREATED: ['amber', Clock], AUTHORIZED: ['amber', Clock],
    INVESTIGATING: ['violet', Clock], REJECTED: ['rose', XCircle], CANCELLED: ['rose', XCircle], FAILED: ['rose', XCircle],
    'NOT VERIFIED': ['rose', XCircle], EXPIRED: ['slate', Clock],
    ADMIN: ['violet', User], PROVIDER: ['blue', User], USER: ['slate', User], DRIVER: ['slate', User]
};

function StatusBadge({ status }) {
    const [color, Icon] = badges[status] || ['slate', Clock];

    return (
        <span className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold shadow-2xs ${styles[color]}`}>
            <Icon size={12} />
            {(status || 'UNKNOWN').replaceAll('_', ' ')}
        </span>
    );
}

const card = 'rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs transition-all duration-200';
const button =
    'inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-bold transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 active:scale-95 disabled:opacity-50';

function Info({ items }) {
    return (
        <dl className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map(([label, value]) => (
                <div key={label} className="min-w-0 rounded-xl border border-slate-100 bg-slate-50/75 px-3 py-2.5">
                    <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-500">{label}</dt>
                    <dd className="mt-0.5 break-words text-sm font-extrabold text-slate-900">{value}</dd>
                </div>
            ))}
        </dl>
    );
}

function Loading({ text }) {
    return (
        <p role="status" className="flex items-center justify-center gap-2.5 py-10 text-sm font-semibold text-slate-500">
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-blue-50 text-brand">
                <Loader2 size={18} className="animate-spin" />
            </span>
            {text}
        </p>
    );
}

const heading = 'mb-3 flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-slate-800';

export default function UsersManagement({
    users,
    loadingUsers,
    openUserDetails,
    removeUser,
    deletingUserId,
    loadingUserDetails,
    selectedUser,
    setSelectedUser,
    closeUsers
}) {
    const [userQuery, setUserQuery] = useState('');

    const visibleUsers = users.filter(u =>
        !userQuery ||
        `${u.name} ${u.email} ${u.phone || ''}`
            .toLowerCase()
            .includes(userQuery.toLowerCase())
    );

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
                        <h2 className="text-xl font-extrabold tracking-tight text-slate-900">Registered Users</h2>
                        <p className="mt-0.5 text-sm text-slate-500">View registered customers and their activity.</p>
                    </div>
                </div>
                <button
                    onClick={closeUsers}
                    className={`${button} border border-slate-200/90 bg-slate-100/90 text-slate-700 hover:border-slate-300 hover:bg-slate-200/80`}
                >
                    <X size={15} /> Close
                </button>
            </div>

            {loadingUsers ? (
                <Loading text="Loading users..." />
            ) : (
                <>
                    <div className="relative mt-5 max-w-md">
                        <Search size={17} className="pointer-events-none absolute left-3.5 top-3.5 text-brand" />
                        <input
                            className="input rounded-xl border-slate-200/90 !pl-10 focus:border-brand focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                            aria-label="Search users"
                            placeholder="Search name, email or phone..."
                            value={userQuery}
                            onChange={e => setUserQuery(e.target.value)}
                        />
                    </div>
                    <p className="mt-2 text-xs font-semibold text-slate-500 tabular-nums">
                        {visibleUsers.length} of {users.length} users
                    </p>

                    {/* Scrolls on its own, so the details below stay close */}
                    <ul className="mt-3 grid max-h-[32rem] gap-3 overflow-y-auto pr-1 md:grid-cols-2">
                        {visibleUsers.map(user => {
                            const isSelected = selectedUser?.id === user.id;

                            return (
                                <li
                                    key={user.id}
                                    className={`${card} hover:-translate-y-0.5 hover:border-brand/45 hover:shadow-xl hover:shadow-blue-950/[0.06] ${isSelected
                                        ? '!border-brand bg-gradient-to-br from-amber-50/90 to-yellow-50/50 ring-2 ring-amber-300/80'
                                        : ''
                                        }`}
                                >
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="min-w-0">
                                            <p className="break-words font-extrabold text-slate-900">{user.name}</p>
                                            <p className="break-all text-xs font-medium text-slate-500">{user.email}</p>
                                            <p className="mt-0.5 text-xs font-medium text-slate-500">{user.phone || '—'}</p>
                                        </div>
                                        <StatusBadge status={user.role} />
                                    </div>

                                    <p className="my-3 flex items-center justify-between rounded-xl border border-slate-200/70 bg-slate-50/90 px-3 py-2 text-xs font-semibold text-slate-600">
                                        <span>Bookings: <strong className="font-extrabold text-slate-900 tabular-nums">{user.totalBookings}</strong></span>
                                        <span>Captured: <strong className="font-extrabold text-emerald-700 tabular-nums">₹{user.capturedAmount}</strong></span>
                                    </p>

                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => openUserDetails(user.id)}
                                            className={`${button} flex-1 bg-navy text-white shadow-sm shadow-slate-950/15 hover:bg-gradient-to-r hover:from-brand hover:to-cyan-500`}
                                        >
                                            <Eye size={15} /> View details
                                        </button>
                                        {user.role !== 'ADMIN' && (
                                            <button
                                                onClick={() => removeUser(user)}
                                                disabled={deletingUserId === user.id}
                                                className={`${button} border border-rose-200/80 bg-rose-50 text-rose-700 hover:border-rose-600 hover:bg-rose-600 hover:text-white`}
                                            >
                                                <Trash2 size={15} />
                                                {deletingUserId === user.id ? 'Deleting...' : 'Delete'}
                                            </button>
                                        )}
                                    </div>
                                </li>
                            );
                        })}
                    </ul>

                    {!visibleUsers.length && <p className="py-6 text-center text-sm font-medium text-slate-500">No users found.</p>}
                </>
            )}

            {loadingUserDetails && <Loading text="Loading user details..." />}

            {selectedUser && (
                <div className="mt-6 space-y-6 border-t-4 border-dashed border-amber-300/85 pt-6">
                    <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                            <span className="h-5 w-1 rounded-full bg-gradient-to-b from-brand to-cyan-400" />
                            <h2 className="text-xl font-extrabold tracking-tight text-slate-900">User Details</h2>
                        </div>
                        <button
                            onClick={() => setSelectedUser(null)}
                            className={`${button} border border-rose-200/80 bg-rose-50 text-rose-700 hover:bg-rose-100`}
                        >
                            <X size={15} /> Close details
                        </button>
                    </div>

                    <div className="relative flex flex-col items-center gap-4 overflow-hidden rounded-2xl border border-blue-400/20 bg-gradient-to-br from-navy via-[#0D1E3A] to-blue-950 p-5 text-white shadow-lg shadow-slate-950/15 sm:flex-row">
                        <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-cyan-400/20 blur-2xl" />

                        {selectedUser.profilePhoto ? (
                            <img
                                src={selectedUser.profilePhoto}
                                alt={selectedUser.name}
                                className="relative h-20 w-20 rounded-full border-4 border-cyan-300/40 object-cover shadow-md"
                            />
                        ) : (
                            <div className="relative grid h-20 w-20 place-items-center rounded-full border border-cyan-300/35 bg-gradient-to-br from-brand to-cyan-500 text-3xl font-black shadow-md">
                                {selectedUser.name?.charAt(0)?.toUpperCase() || 'U'}
                            </div>
                        )}
                        <div className="relative min-w-0 text-center sm:text-left">
                            <h3 className="text-xl font-extrabold tracking-tight">{selectedUser.name}</h3>
                            <p className="break-all text-sm text-slate-300">{selectedUser.email}</p>
                            <div className="mt-2.5 flex flex-wrap justify-center gap-2 sm:justify-start">
                                <StatusBadge status={selectedUser.role} />
                                <StatusBadge status={selectedUser.emailVerified ? 'VERIFIED' : 'NOT VERIFIED'} />
                            </div>
                        </div>
                    </div>

                    <div>
                        <h4 className={heading}>
                            <span className="h-3.5 w-1 rounded-full bg-brand" />
                            Personal Information
                        </h4>
                        <Info items={[
                            ['Full Name', selectedUser.name],
                            ['Email Address', selectedUser.email],
                            ['Phone Number', selectedUser.phone || 'Not provided'],
                            ['Role', selectedUser.role],
                            ['Email Verification', selectedUser.emailVerified ? 'Verified' : 'Not verified'],
                            ['Registration Date', new Date(selectedUser.createdAt).toLocaleString()],
                            ['Last Updated', new Date(selectedUser.updatedAt).toLocaleString()],
                            ['Address', selectedUser.address || 'Not provided'],
                            ['City', selectedUser.city || 'Not provided'],
                            ['State', selectedUser.state || 'Not provided'],
                            ['Pincode', selectedUser.pincode || 'Not provided'],
                            ['Vehicle Type', selectedUser.vehicleType || 'Not provided'],
                            ['Vehicle Number', selectedUser.vehicleNumber || 'Not provided'],
                            ['Total Bookings', selectedUser.totalBookings ?? 'Not provided'],
                            ['Captured Payments', `₹${Number(selectedUser.capturedAmount || 0).toFixed(2)}`]
                        ]} />
                    </div>

                    {selectedUser.provider && (
                        <div>
                            <h4 className={heading}>
                                <span className="h-3.5 w-1 rounded-full bg-cyan-500" />
                                Provider / Business Information
                            </h4>
                            <Info items={[
                                ['Business Name', selectedUser.provider.businessName],
                                ['Business Address', selectedUser.provider.businessAddress],
                                ['Business City', selectedUser.provider.businessCity],
                                ['Business State', selectedUser.provider.businessState],
                                ['Business Pincode', selectedUser.provider.businessPincode],
                                ['Approval Status', selectedUser.provider.approved ? 'Approved' : 'Pending'],
                                ['Registered Parkings', selectedUser.provider.parkings?.length || 0]
                            ].map(([label, value]) => [label, value || 'Not provided'])} />

                            {selectedUser.provider.parkings?.map(parking => (
                                <div key={parking.id} className={`${card} mt-3 hover:border-brand/40`}>
                                    <p className="font-extrabold text-slate-900">{parking.name}</p>
                                    <p className="text-xs font-medium text-slate-500">{parking.address}, {parking.city}</p>
                                    <p className="mt-2 rounded-lg bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700">
                                        Slots: <strong className="tabular-nums">{parking.slots?.length || 0}</strong> | Hourly Rate: <strong className="tabular-nums">₹{Number(parking.hourlyRate || 0)}</strong>
                                    </p>
                                </div>
                            ))}
                        </div>
                    )}

                    <div>
                        <h4 className={heading}>
                            <span className="h-3.5 w-1 rounded-full bg-amber-400" />
                            User Reports
                        </h4>
                        {!selectedUser.reports?.length ? (
                            <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-3 text-sm text-slate-500">
                                No reports submitted by this user.
                            </p>
                        ) : (
                            <div className="space-y-3">
                                {selectedUser.reports.map(report => (
                                    <div key={report.id} className={`${card} hover:border-brand/40`}>
                                        <div className="flex flex-wrap justify-between gap-2">
                                            <p className="font-extrabold text-slate-900">{report.parking?.name || 'Parking not available'}</p>
                                            <StatusBadge status={report.status} />
                                        </div>
                                        <p className="mt-2 rounded-xl bg-slate-50 px-3 py-2 text-sm text-slate-600">
                                            {report.description || report.message || 'No description provided'}
                                        </p>
                                        <p className="mt-2 text-xs font-medium text-slate-400">{new Date(report.createdAt).toLocaleString()}</p>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <div>
                        <h4 className={heading}>
                            <span className="h-3.5 w-1 rounded-full bg-emerald-500" />
                            Booking & Payment History
                        </h4>
                        {!selectedUser.bookings?.length ? (
                            <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-3 text-sm text-slate-500">
                                No bookings found.
                            </p>
                        ) : (
                            <div className="space-y-4">
                                {selectedUser.bookings.map(booking => (
                                    <div key={booking.id} className={`${card} text-sm hover:border-brand/40`}>
                                        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-slate-200 pb-2.5">
                                            <span className="rounded-lg border border-blue-100 bg-blue-50/80 px-2.5 py-1 font-mono text-xs font-extrabold text-brand">
                                                {booking.bookingCode}
                                            </span>
                                            <StatusBadge status={booking.status} />
                                            <span className="ml-auto text-lg font-black text-slate-900 tabular-nums">
                                                ₹{Number(booking.amount)}
                                            </span>
                                        </div>

                                        <Info items={[
                                            ['Parking', booking.slot?.parking?.name || '—'],
                                            ['Slot', booking.slot?.label || booking.slot?.slotCode || '—'],
                                            ['Vehicle', `${booking.vehicleNumber} (${booking.vehicleType})`],
                                            ['Start', new Date(booking.startTime).toLocaleString()],
                                            ['End', new Date(booking.endTime).toLocaleString()]
                                        ]} />

                                        {!booking.payments?.length && <p className="mt-3 text-xs font-medium text-slate-500">No payment</p>}

                                        {booking.payments?.map(payment => (
                                            <div key={payment.id} className="mt-3 border-t border-dashed border-slate-200 pt-3">
                                                <div className="flex items-center justify-between gap-2">
                                                    <StatusBadge status={payment.status} />
                                                    <strong className="text-slate-900 tabular-nums">Amount: ₹{Number(payment.amount).toFixed(2)}</strong>
                                                </div>
                                                <p className="mt-2 break-all font-mono text-[11px] text-slate-500">Payment ID: {payment.providerPaymentId || 'Not available'}</p>
                                                <p className="break-all font-mono text-[11px] text-slate-500">Order ID: {payment.providerOrderId || 'Not available'}</p>

                                                {payment.refunds?.map(refund => (
                                                    <div key={refund.id} className="mt-3 space-y-1 rounded-xl border border-amber-200/80 bg-amber-50/90 p-3">
                                                        <p className="flex items-center justify-between gap-2 font-extrabold text-amber-900">
                                                            <span>Refund Details</span>
                                                            <StatusBadge status={refund.status} />
                                                        </p>
                                                        <p className="tabular-nums">Amount: ₹{Number(refund.amount).toFixed(2)}</p>
                                                        <p>Reason: {refund.reason}</p>
                                                        {refund.failureReason && (
                                                            <p className="text-xs font-semibold text-rose-700">Failure: {refund.failureReason}</p>
                                                        )}
                                                        <p className="text-xs text-slate-500">{new Date(refund.createdAt).toLocaleString()}</p>
                                                    </div>
                                                ))}
                                            </div>
                                        ))}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </section>
    );
}