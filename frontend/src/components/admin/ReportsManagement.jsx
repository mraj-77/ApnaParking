import { Check, CheckCircle2, Clock, Flag, Inbox, Search, User, X, XCircle } from 'lucide-react';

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

// status sent, label, icon, idle colour, colour when it is the current status
const actions = [
    [
        'INVESTIGATING',
        'Investigate',
        Search,
        'border border-violet-200/80 bg-violet-50 text-violet-700 hover:border-violet-300 hover:bg-violet-100',
        'border border-violet-500/40 bg-gradient-to-r from-violet-600 to-indigo-500 text-white shadow-sm shadow-violet-600/25'
    ],
    [
        'APPROVED',
        'Approve',
        Check,
        'border border-emerald-200/80 bg-emerald-50 text-emerald-700 hover:border-emerald-300 hover:bg-emerald-100',
        'border border-emerald-500/40 bg-gradient-to-r from-emerald-600 to-teal-500 text-white shadow-sm shadow-emerald-600/25'
    ],
    [
        'REJECTED',
        'Reject',
        X,
        'border border-rose-200/80 bg-rose-50 text-rose-700 hover:border-rose-300 hover:bg-rose-100',
        'border border-rose-500/40 bg-gradient-to-r from-rose-600 to-red-500 text-white shadow-sm shadow-rose-600/25'
    ]
];

export default function ReportsManagement({
    reports,
    reportStatus
}) {
    return (
        <section
            id="reports"
            className="relative mt-6 scroll-mt-40 overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-4 shadow-sm shadow-slate-900/[0.04] sm:p-6"
        >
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
                        User reports
                    </h2>
                </div>
                <span className="rounded-full border border-blue-100 bg-blue-50/80 px-3 py-1 text-xs font-extrabold text-brand tabular-nums">
                    {reports.length} reports
                </span>
            </div>

            {!reports.length ? (
                <div className="mt-5 rounded-2xl border border-dashed border-slate-200 bg-slate-50/80 py-10 text-center text-sm text-slate-500">
                    <span className="mx-auto mb-2.5 grid h-12 w-12 place-items-center rounded-2xl border border-slate-200/70 bg-white text-slate-300 shadow-2xs">
                        <Inbox size={24} />
                    </span>
                    <p className="font-bold text-slate-600">No reports submitted.</p>
                </div>
            ) : (
                <ul className="mt-5 space-y-4">
                    {reports.map((report) => (
                        <li
                            key={report.id}
                            className="group rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/45 hover:shadow-xl hover:shadow-blue-950/[0.06] sm:p-5"
                        >
                            <div className="flex items-start gap-3.5">
                                <span
                                    aria-hidden="true"
                                    className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-amber-300/80 bg-gradient-to-br from-amber-400 to-amber-300 text-slate-950 shadow-sm shadow-amber-400/20 transition-transform duration-200 group-hover:-rotate-6"
                                >
                                    <Flag size={20} />
                                </span>

                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-start justify-between gap-2">
                                        <p className="break-words font-extrabold text-slate-900 transition-colors group-hover:text-brand">
                                            {report.type?.replaceAll('_', ' ')}
                                            {' · '}
                                            {report.parking?.name}
                                        </p>
                                        <StatusBadge status={report.status} />
                                    </div>

                                    <p className="mt-1.5 inline-flex items-center gap-1.5 rounded-full border border-slate-200/70 bg-slate-50 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
                                        <User size={12} className="text-brand" />
                                        {report.user?.name}
                                    </p>
                                </div>
                            </div>

                            <p className="mt-3.5 break-words rounded-xl border border-slate-200/75 bg-slate-50/90 px-3.5 py-2.5 text-sm text-slate-700">
                                {report.description || 'No additional details'}
                            </p>

                            <div className="mt-3.5 grid grid-cols-3 gap-2 sm:flex sm:justify-end">
                                {actions.map(([status, label, Icon, idle, current]) => (
                                    <button
                                        key={status}
                                        type="button"
                                        aria-pressed={report.status === status}
                                        onClick={() => reportStatus(report, status)}
                                        className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-2.5 text-xs font-bold transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 active:scale-95 sm:px-4 sm:text-sm ${report.status === status ? current : idle}`}
                                    >
                                        <Icon size={15} />
                                        <span>{label}</span>
                                    </button>
                                ))}
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}