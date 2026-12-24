import { useEffect, useState } from 'react';
import { CalendarClock, Timer, AlertTriangle } from 'lucide-react';

const themes = {
    upcoming: {
        card: 'border-blue-200/90 bg-gradient-to-r from-blue-50/90 via-[#F4F7FF] to-cyan-50/60 shadow-sm shadow-blue-950/[0.04]',
        text: 'text-blue-700',
        solid: 'bg-gradient-to-br from-brand to-cyan-500 shadow-sm shadow-blue-600/25',
        clock: 'border-blue-200/80 bg-white/90 text-blue-800',
        track: 'bg-blue-100',
        bar: 'bg-gradient-to-r from-brand to-cyan-400'
    },
    active: {
        card: 'border-emerald-200/90 bg-gradient-to-r from-emerald-50/90 via-emerald-50/60 to-teal-50/60 shadow-sm shadow-emerald-950/[0.04]',
        text: 'text-emerald-700',
        solid: 'bg-gradient-to-br from-emerald-600 to-teal-500 shadow-sm shadow-emerald-600/25',
        clock: 'border-emerald-200/80 bg-white/90 text-emerald-800',
        track: 'bg-emerald-100',
        bar: 'bg-gradient-to-r from-emerald-600 to-teal-400'
    },
    urgent: {
        card: 'border-amber-300/90 bg-gradient-to-r from-amber-50/95 via-amber-50/70 to-yellow-50/60 shadow-sm shadow-amber-950/[0.05]',
        text: 'text-amber-800',
        solid: 'bg-gradient-to-br from-amber-500 to-orange-400 shadow-sm shadow-amber-500/25',
        clock: 'border-amber-300/80 bg-white/95 text-amber-900',
        track: 'bg-amber-100',
        bar: 'bg-gradient-to-r from-amber-500 to-orange-400'
    },
    overdue: {
        card: 'border-rose-300/90 bg-gradient-to-r from-rose-50/95 via-red-50/75 to-rose-50/60 shadow-sm shadow-rose-950/[0.05]',
        text: 'text-rose-700',
        solid: 'bg-gradient-to-br from-rose-600 to-red-500 shadow-sm shadow-rose-600/25',
        clock: 'border-rose-200/90 bg-white/95 text-rose-800',
        track: 'bg-rose-100',
        bar: 'bg-rose-500'
    }
};

// One slim row: icon, title with date, and the running time on the right
function Row({ theme, Icon, title, note, time }) {
    return (
        <div className="flex items-center gap-3">
            <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl text-white ${theme.solid}`}>
                <Icon size={16} aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1 leading-tight">
                <p className={`text-sm font-extrabold tracking-tight ${theme.text}`}>{title}</p>
                <p className="mt-0.5 truncate text-[11px] font-medium text-slate-500">{note}</p>
            </div>
            <p className={`shrink-0 rounded-lg border px-2.5 py-1 font-mono text-base font-extrabold tabular-nums shadow-2xs sm:text-lg ${theme.clock}`}>
                {time}
            </p>
        </div>
    );
}

export default function LeaveTimer({ booking }) {
    const [now, setNow] = useState(Date.now());

    useEffect(() => {
        const id = setInterval(() => setNow(Date.now()), 1000);
        return () => clearInterval(id);
    }, []);

    if (booking.status !== 'CONFIRMED' || booking.vehicleExitedAt) {
        return null;
    }

    const start = new Date(booking.startTime).getTime();
    const end = new Date(booking.endTime).getTime();
    const shell = 'w-full rounded-2xl border px-3.5 py-2.5 transition-colors duration-300';

    if (now < start) {
        const secondsLeft = Math.floor((start - now) / 1000);

        const days = Math.floor(secondsLeft / 86400);
        const hours = Math.floor((secondsLeft % 86400) / 3600);
        const minutes = Math.floor((secondsLeft % 3600) / 60);
        const secs = secondsLeft % 60;

        const clock = [hours, minutes, secs].map(n => String(n).padStart(2, '0')).join(':');

        return (
            <div className={`${shell} ${themes.upcoming.card}`}>
                <Row
                    theme={themes.upcoming}
                    Icon={CalendarClock}
                    title="Starts in"
                    note={new Date(start).toLocaleString()}
                    time={`${days > 0 ? `${days}d ` : ''}${clock}`}
                />
            </div>
        );
    }

    const isOverdue = now >= end;

    const seconds = Math.floor(
        Math.abs((isOverdue ? now - end : end - now) / 1000)
    );

    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    const timerText = [hours, minutes, secs]
        .map(n => String(n).padStart(2, '0'))
        .join(':');

    const urgent = !isOverdue && seconds < 600;

    const percent = isOverdue
        ? 0
        : Math.max(0, Math.min(100, ((end - now) / (end - start)) * 100));

    const theme = isOverdue ? themes.overdue : urgent ? themes.urgent : themes.active;

    return (
        <div className={`${shell} ${theme.card}`}>
            <Row
                theme={theme}
                Icon={isOverdue ? AlertTriangle : Timer}
                title={isOverdue ? 'Overdue time' : urgent ? 'Ending soon' : 'Time remaining'}
                note={`${isOverdue ? 'Ended' : 'Ends'} ${new Date(end).toLocaleString()}`}
                time={timerText}
            />

            {isOverdue ? (
                <p className="mt-2 border-t border-rose-200/80 pt-2 text-xs font-semibold text-rose-700">
                    Parking time is over. Please contact the provider for vehicle exit. Late charges may apply.
                </p>
            ) : (
                <div aria-hidden="true" className={`mt-2.5 h-1.5 overflow-hidden rounded-full ${theme.track}`}>
                    <div
                        className={`h-full rounded-full transition-all duration-1000 ease-linear ${theme.bar}`}
                        style={{ width: `${percent}%` }}
                    />
                </div>
            )}
        </div>
    );
}