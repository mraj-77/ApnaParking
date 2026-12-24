export default function DashboardBookingsHeader({ tabs, tab, setTab }) {
    return (
        <div className="mt-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
                <span
                    aria-hidden="true"
                    className="h-6 w-1 rounded-full bg-gradient-to-b from-brand to-cyan-400"
                />
                <h2 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
                    Your bookings
                </h2>
            </div>

            <div
                role="tablist"
                aria-label="Filter bookings"
                className="flex max-w-full gap-1 overflow-x-auto rounded-2xl border border-slate-200/80 bg-slate-100/90 p-1.5 shadow-inner sm:w-fit"
            >
                {tabs.map(([key, label, count]) => {
                    const isActive = tab === key;

                    return (
                        <button
                            key={key}
                            role="tab"
                            aria-selected={isActive}
                            onClick={() => setTab(key)}
                            className={`inline-flex flex-1 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 py-2 text-sm font-bold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 sm:flex-none ${isActive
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
                                {count}
                            </span>
                        </button>
                    );
                })}
            </div>
        </div>
    );
}