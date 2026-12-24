import {
    CheckCircle2,
    Clock,
    XCircle,
    AlertCircle
} from 'lucide-react';

export function StatusBadge({ status }) {
    const styles = {
        APPROVED: 'bg-emerald-50 text-emerald-700 border-emerald-200/90',
        CONFIRMED: 'bg-emerald-50 text-emerald-700 border-emerald-200/90',
        COMPLETED: 'bg-blue-50 text-brand border-blue-200/90',
        PENDING: 'bg-amber-50 text-amber-800 border-amber-200/90',
        PENDING_PAYMENT: 'bg-amber-50 text-amber-800 border-amber-200/90',
        REJECTED: 'bg-rose-50 text-rose-700 border-rose-200/90',
        CANCELLED: 'bg-rose-50 text-rose-700 border-rose-200/90',
        EXPIRED: 'bg-slate-100 text-slate-600 border-slate-200/90',
        AVAILABLE: 'bg-emerald-50 text-emerald-700 border-emerald-200/90',
        MAINTENANCE: 'bg-orange-50 text-orange-700 border-orange-200/90'
    };

    const icons = {
        APPROVED: CheckCircle2,
        CONFIRMED: CheckCircle2,
        COMPLETED: CheckCircle2,
        PENDING: Clock,
        PENDING_PAYMENT: Clock,
        REJECTED: XCircle,
        CANCELLED: XCircle,
        EXPIRED: AlertCircle,
        AVAILABLE: CheckCircle2,
        MAINTENANCE: AlertCircle
    };

    const Icon = icons[status] || Clock;

    return (
        <span className={`inline-flex max-w-full items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold shadow-2xs ${styles[status] || styles.PENDING}`}>
            <Icon size={12} className="shrink-0" />
            <span className="truncate">{(status || 'PENDING').replaceAll('_', ' ')}</span>
        </span>
    );
}

export function StatCard({ title, value, subtitle, icon: Icon, gradient }) {
    return (
        <div className="group relative overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-5 shadow-sm shadow-slate-900/[0.04] transition-all duration-300 hover:-translate-y-1 hover:border-brand/45 hover:shadow-xl hover:shadow-blue-950/[0.07] motion-reduce:transform-none motion-reduce:transition-none">
            {/* Top accent hairline */}
            <div
                aria-hidden="true"
                className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${gradient} opacity-80 transition-opacity duration-300 group-hover:opacity-100`}
            />

            <div className={`pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-gradient-to-br ${gradient} opacity-10 blur-xl transition-opacity duration-300 group-hover:opacity-25`} />

            <div className="relative flex items-center justify-between gap-3 pt-0.5">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    {title}
                </p>

                <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-white/25 bg-gradient-to-br ${gradient} text-white shadow-md transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105 motion-reduce:transform-none`}>
                    <Icon size={21} />
                </div>
            </div>

            <h3 className="relative mt-3 break-words text-3xl font-black tabular-nums tracking-tight text-slate-900">
                {value}
            </h3>

            <p className="relative mt-1 text-xs font-medium text-slate-500">
                {subtitle}
            </p>
        </div>
    );
}

export function SectionHeader({ icon: Icon, tone, title, subtitle, children }) {
    return (
        <div className="mb-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-3.5">
                <span
                    aria-hidden="true"
                    className="h-8 w-1 shrink-0 rounded-full bg-gradient-to-b from-brand to-cyan-400"
                />

                <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl shadow-2xs ${tone}`}>
                    <Icon size={22} />
                </div>

                <div className="min-w-0">
                    <h2 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
                        {title}
                    </h2>

                    <p className="mt-0.5 text-sm text-slate-500">
                        {subtitle}
                    </p>
                </div>
            </div>

            {children}
        </div>
    );
}