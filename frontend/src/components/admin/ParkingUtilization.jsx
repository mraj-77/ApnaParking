import {
    ResponsiveContainer,
    BarChart,
    CartesianGrid,
    XAxis,
    YAxis,
    Tooltip,
    Bar,
    Cell
} from 'recharts';
import { CalendarCheck, ChevronRight, ClipboardList, IndianRupee } from 'lucide-react';

const action =
    'group flex w-full items-center gap-3 rounded-2xl px-4 py-3.5 text-left text-sm font-extrabold transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-400 active:scale-[.98]';

const panelSurface =
    'relative overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-5 shadow-sm shadow-slate-900/[0.04] sm:p-6';

export default function ParkingUtilization({
    s,
    panel,
    openOrders,
    openRefunds
}) {
    const utilization = Math.min(100, Number(s?.utilization ?? 0));

    const tiles = [
        [
            'Available',
            s?.available ?? 0,
            'border-emerald-200/80 bg-gradient-to-br from-emerald-50/90 to-teal-50/60 text-emerald-700'
        ],
        [
            'Occupied',
            s?.occupied ?? 0,
            'border-rose-200/80 bg-gradient-to-br from-rose-50/90 to-red-50/60 text-rose-700'
        ],
        [
            'Utilization',
            `${s?.utilization ?? 0}%`,
            'border-blue-200/80 bg-gradient-to-br from-[#F4F7FF] to-blue-50/70 text-navy'
        ]
    ];

    return (
        <div className="mt-5 grid gap-5 lg:grid-cols-3">
            <div className={`${panel || panelSurface} relative overflow-hidden lg:col-span-2`}>
                <div
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-brand via-blue-600 to-cyan-400"
                />

                <div className="flex items-center justify-between gap-3 pt-1">
                    <div className="flex items-center gap-3">
                        <span
                            aria-hidden="true"
                            className="h-6 w-1 rounded-full bg-gradient-to-b from-brand to-cyan-400"
                        />
                        <h3 className="text-lg font-extrabold tracking-tight text-slate-900">
                            Parking utilization
                        </h3>
                    </div>
                    <span className="rounded-full border border-blue-100 bg-blue-50/80 px-2.5 py-0.5 text-[11px] font-extrabold text-brand tabular-nums">
                        {utilization}% used
                    </span>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2.5 sm:gap-3">
                    {tiles.map(([label, value, tone]) => (
                        <div
                            key={label}
                            className={`rounded-2xl border p-3.5 shadow-2xs sm:p-4 ${tone}`}
                        >
                            <p className="text-2xl font-black tracking-tight tabular-nums sm:text-3xl">
                                {value}
                            </p>
                            <p className="mt-0.5 text-xs font-bold opacity-85">{label}</p>
                        </div>
                    ))}
                </div>

                <div
                    aria-hidden="true"
                    className="mt-4 h-3 overflow-hidden rounded-full border border-slate-200/70 bg-slate-100"
                >
                    <div
                        className="h-full rounded-full bg-gradient-to-r from-brand via-blue-600 to-cyan-400 transition-all duration-500"
                        style={{ width: `${utilization}%` }}
                    />
                </div>

                <div className="mt-5 h-52 rounded-2xl border border-slate-100 bg-slate-50/60 p-3">
                    <ResponsiveContainer>
                        <BarChart
                            data={[
                                {
                                    name: 'Available',
                                    count: s?.available ?? 0
                                },
                                {
                                    name: 'Occupied',
                                    count: s?.occupied ?? 0
                                }
                            ]}
                        >
                            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                            <XAxis
                                dataKey="name"
                                tickLine={false}
                                axisLine={false}
                                tick={{ fill: '#475569', fontSize: 12, fontWeight: 700 }}
                            />
                            <YAxis
                                allowDecimals={false}
                                tickLine={false}
                                axisLine={false}
                                width={34}
                                tick={{ fill: '#64748b', fontSize: 11, fontWeight: 600 }}
                            />
                            <Tooltip
                                cursor={{ fill: 'rgba(37, 99, 235, 0.06)' }}
                                contentStyle={{
                                    borderRadius: '14px',
                                    border: '1px solid #cbd5e1',
                                    boxShadow: '0 10px 25px -5px rgba(15, 23, 42, 0.12)',
                                    fontSize: '12px',
                                    fontWeight: 700
                                }}
                            />
                            <Bar dataKey="count" radius={[10, 10, 0, 0]} maxBarSize={72}>
                                <Cell fill="#16a34a" />
                                <Cell fill="#f43f5e" />
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            <div className={`${panel || panelSurface} relative flex flex-col overflow-hidden`}>
                <div
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-brand via-cyan-400 to-amber-400"
                />

                <div className="flex items-center gap-3 pt-1">
                    <span
                        aria-hidden="true"
                        className="h-6 w-1 rounded-full bg-gradient-to-b from-navy to-cyan-400"
                    />
                    <h3 className="text-lg font-extrabold tracking-tight text-slate-900">
                        Booking snapshot
                    </h3>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3">
                    <div className="relative overflow-hidden rounded-2xl border border-blue-400/20 bg-gradient-to-br from-navy via-[#0D1E3A] to-blue-900 p-4 text-white shadow-md shadow-slate-950/15">
                        <span className="grid h-8 w-8 place-items-center rounded-xl bg-white/10 text-cyan-300">
                            <ClipboardList size={17} />
                        </span>
                        <p className="mt-3 text-3xl font-black tracking-tight tabular-nums">
                            {s?.bookings ?? 0}
                        </p>
                        <p className="mt-0.5 text-xs font-semibold text-slate-300">
                            Total bookings
                        </p>
                    </div>

                    <div className="rounded-2xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50/90 to-teal-50/60 p-4 text-emerald-800 shadow-2xs">
                        <span className="grid h-8 w-8 place-items-center rounded-xl bg-emerald-600/10 text-emerald-700">
                            <CalendarCheck size={17} />
                        </span>
                        <p className="mt-3 text-3xl font-black tracking-tight tabular-nums">
                            {s?.confirmed ?? 0}
                        </p>
                        <p className="mt-0.5 text-xs font-bold text-emerald-700">
                            Confirmed
                        </p>
                    </div>
                </div>

                <p className="mt-4 rounded-xl border border-slate-100 bg-slate-50/80 px-3 py-2 text-xs font-medium text-slate-500">
                    Revenue includes captured payments only.
                </p>

                <div className="mt-auto space-y-3 pt-5">
                    <button
                        onClick={openOrders}
                        className={`${action} bg-gradient-to-r from-navy via-[#0D1E3A] to-blue-900 text-white shadow-md shadow-slate-950/15 hover:from-brand hover:to-cyan-500`}
                    >
                        <span className="grid h-8 w-8 place-items-center rounded-xl bg-white/10 text-cyan-300">
                            <ClipboardList size={17} />
                        </span>
                        <span className="flex-1">Manage Orders</span>
                        <ChevronRight
                            size={18}
                            className="transition-transform duration-200 group-hover:translate-x-1"
                        />
                    </button>

                    <button
                        onClick={openRefunds}
                        className={`${action} border border-amber-300/80 bg-gradient-to-r from-amber-400 to-amber-300 text-slate-950 shadow-md shadow-amber-400/20 hover:brightness-105`}
                    >
                        <span className="grid h-8 w-8 place-items-center rounded-xl bg-slate-950/10 text-slate-950">
                            <IndianRupee size={17} />
                        </span>
                        <span className="flex-1">Manage Refunds</span>
                        <ChevronRight
                            size={18}
                            className="transition-transform duration-200 group-hover:translate-x-1"
                        />
                    </button>
                </div>
            </div>
        </div>
    );
}