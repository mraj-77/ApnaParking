import { ArrowUpRight } from 'lucide-react';

// Display only: one colour per card, in order
const tones = [
    'bg-gradient-to-br from-brand to-cyan-500 text-white shadow-md shadow-blue-600/25',
    'bg-gradient-to-br from-violet-600 to-indigo-500 text-white shadow-md shadow-violet-600/25',
    'bg-gradient-to-br from-amber-400 to-amber-300 text-slate-950 shadow-md shadow-amber-400/25',
    'bg-gradient-to-br from-emerald-600 to-teal-500 text-white shadow-md shadow-emerald-600/25'
];

const topBars = [
    'from-brand to-cyan-400',
    'from-violet-600 to-indigo-400',
    'from-amber-400 to-yellow-300',
    'from-emerald-600 to-teal-400'
];

export default function DashboardMetrics({
    metrics,
    activeSection
}) {
    return (
        <div id="overview" className="mt-6 grid scroll-mt-40 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {metrics.map(([Icon, title, value, action], i) => {
                const active = activeSection === 'users' && action;

                return (
                    <div
                        key={title}
                        className={`group relative overflow-hidden rounded-3xl border bg-white p-5 shadow-sm shadow-slate-900/[0.04] transition-all duration-300 ${action
                            ? 'cursor-pointer hover:-translate-y-1 hover:border-brand/50 hover:shadow-xl hover:shadow-blue-950/10 focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-400 active:scale-[.98]'
                            : ''
                            } ${active ? 'border-brand ring-4 ring-amber-300/80' : 'border-slate-200/90'}`}
                        onClick={action || undefined}
                        role={action ? 'button' : undefined}
                        tabIndex={action ? 0 : undefined}
                        onKeyDown={
                            action
                                ? (e) => {
                                    if (e.key === 'Enter' || e.key === ' ') {
                                        e.preventDefault();
                                        action();
                                    }
                                }
                                : undefined
                        }
                    >
                        {/* Top accent hairline */}
                        <span
                            aria-hidden="true"
                            className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${topBars[i % topBars.length]} opacity-80 transition-opacity duration-300 group-hover:opacity-100`}
                        />

                        <div className="flex items-center gap-4">
                            <span className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105 ${tones[i % tones.length]}`}>
                                <Icon size={24} aria-hidden="true" />
                            </span>

                            <div className="min-w-0">
                                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">{title}</p>
                                <p className="mt-0.5 break-words text-3xl font-black tracking-tight text-slate-900 tabular-nums">{value}</p>
                            </div>
                        </div>

                        {/* Always visible, so touch users also know it can be tapped */}
                        {action && (
                            <p className="mt-4 flex items-center justify-between rounded-xl border border-slate-200/70 bg-slate-50/90 px-3.5 py-2 text-xs font-bold text-slate-700 transition-all duration-200 group-hover:border-transparent group-hover:bg-gradient-to-r group-hover:from-navy group-hover:via-[#0D1E3A] group-hover:to-blue-900 group-hover:text-white">
                                <span>View details</span>
                                <ArrowUpRight size={15} aria-hidden="true" className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                            </p>
                        )}
                    </div>
                );
            })}
        </div>
    );
}