import { useEffect, useState } from 'react';
import {
    LifeBuoy,
    ShieldCheck,
    Send,
    RefreshCw,
    MessageSquareReply,
    Clock,
    CheckCircle2,
    AlertCircle,
    UserRound
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const statusMeta = {
    OPEN: {
        label: 'Open',
        className: 'border-amber-200 bg-amber-50 text-amber-800',
        Icon: AlertCircle
    },
    IN_PROGRESS: {
        label: 'In Progress',
        className: 'border-blue-200 bg-blue-50 text-brand',
        Icon: Clock
    },
    RESOLVED: {
        label: 'Resolved',
        className: 'border-emerald-200 bg-emerald-50 text-emerald-700',
        Icon: CheckCircle2
    }
};

const fieldClass =
    'input rounded-xl border-slate-200/90 bg-slate-50/60 text-sm text-slate-900 transition focus:border-brand focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400';

export default function Support() {
    const admin = useAuth().user?.role === 'ADMIN';
    const [list, setList] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const load = async (showSpinner = false) => {
        if (showSpinner) setRefreshing(true);
        try {
            const r = await api.get('/tickets');
            setList(r.data.tickets || []);
        } catch {
            toast.error('Could not load tickets', { id: 'tickets' });
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        load();
        const id = setInterval(() => {
            if (!document.hidden) load();
        }, 5000);
        return () => clearInterval(id);
    }, []);

    async function send(e, method, url) {
        e.preventDefault();
        const form = e.target;
        try {
            await api[method](url, Object.fromEntries(new FormData(form)));
            toast.success(method === 'post' ? 'Ticket submitted' : 'Ticket updated');
            if (method === 'post') form.reset();
            load();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed');
        }
    }

    const openCount = list.filter(t => t.status !== 'RESOLVED').length;

    return (
        <main className="min-h-screen bg-gradient-to-b from-[#EEF4FF] via-[#F8FAFC] to-slate-50 py-10">
            <div className="container grid max-w-3xl gap-6">

                {/* Trusted Help Header */}
                <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-navy via-[#0D1E3A] to-blue-950 p-6 text-white shadow-xl shadow-slate-950/10 sm:p-7">
                    <div className="pointer-events-none absolute -right-14 -top-16 h-52 w-52 rounded-full bg-cyan-400/20 blur-3xl" />

                    <div className="relative flex flex-wrap items-start justify-between gap-4">
                        <div className="flex items-start gap-4">
                            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-cyan-300/30 bg-white/10 text-cyan-200">
                                <LifeBuoy size={24} />
                            </span>
                            <div>
                                <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3 py-0.5 text-[11px] font-extrabold tracking-wider text-emerald-200">
                                    <ShieldCheck size={13} />
                                    APNAPARKING HELP DESK
                                </div>
                                <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
                                    Support tickets
                                </h1>
                                <p className="mt-1 text-sm text-blue-100/90">
                                    {admin
                                        ? 'Review incoming issues, respond clearly, and resolve tickets.'
                                        : 'Booking, payment, or slot issue? Raise a ticket and track replies here.'}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-2.5">
                            <span className="rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-xs font-bold text-cyan-100 tabular-nums">
                                {openCount} active · {list.length} total
                            </span>
                            <button
                                type="button"
                                onClick={() => load(true)}
                                disabled={refreshing}
                                aria-label="Refresh tickets"
                                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white transition hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 disabled:opacity-50"
                            >
                                <RefreshCw size={15} className={refreshing ? 'animate-spin' : ''} />
                            </button>
                        </div>
                    </div>
                </section>

                {/* Raise Ticket Form */}
                {!admin && (
                    <form
                        onSubmit={e => send(e, 'post', '/tickets')}
                        className="relative grid gap-4 overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm shadow-slate-900/[0.04]"
                    >
                        <div
                            aria-hidden="true"
                            className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-brand via-blue-600 to-cyan-400"
                        />
                        <div>
                            <h2 className="text-lg font-extrabold text-navy">Raise a new ticket</h2>
                            <p className="text-xs text-slate-500">
                                Share your booking code or exact issue so our team can verify it faster.
                            </p>
                        </div>

                        <label className="grid gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-600">
                            Subject
                            <input
                                className={fieldClass}
                                name="subject"
                                required
                                minLength={3}
                                placeholder="e.g. Payment deducted but slot not confirmed"
                            />
                        </label>

                        <label className="grid gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-600">
                            Message
                            <textarea
                                className={fieldClass}
                                name="message"
                                rows={3}
                                required
                                minLength={5}
                                placeholder="Describe your issue clearly..."
                            />
                        </label>

                        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                            <span className="text-xs text-slate-500">
                                Replies appear automatically in your thread.
                            </span>
                            <button
                                type="submit"
                                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-brand to-cyan-500 px-5 py-2.5 text-sm font-extrabold text-white shadow-md shadow-blue-600/20 transition hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                            >
                                <Send size={15} />
                                Raise ticket
                            </button>
                        </div>
                    </form>
                )}

                {/* Ticket List */}
                {loading && list.length === 0 ? (
                    <div className="rounded-3xl border border-slate-200/90 bg-white p-8 text-center text-sm font-semibold text-slate-500">
                        Loading support tickets...
                    </div>
                ) : list.length === 0 ? (
                    <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center">
                        <p className="text-base font-extrabold text-slate-800">No support tickets yet</p>
                        <p className="mt-1 text-sm text-slate-500">
                            {admin
                                ? 'All user tickets are clear right now.'
                                : 'Everything looks smooth. Raise a ticket above if you ever need help.'}
                        </p>
                    </div>
                ) : (
                    <div className="grid gap-4">
                        {list.map(t => {
                            const meta = statusMeta[t.status] || statusMeta.OPEN;
                            const StatusIcon = meta.Icon;

                            return (
                                <article
                                    key={t.id}
                                    className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-sm shadow-slate-900/[0.04] sm:p-6"
                                >
                                    <div className="flex flex-wrap items-start justify-between gap-3">
                                        <div>
                                            <h3 className="text-base font-extrabold text-slate-900 sm:text-lg">
                                                {t.subject}
                                            </h3>
                                            {admin && t.user && (
                                                <p className="mt-1 inline-flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-500">
                                                    <UserRound size={13} className="text-brand" />
                                                    <span className="font-semibold text-slate-700">{t.user.name}</span>
                                                    <span>({t.user.role})</span>
                                                    <span>· {t.user.email}</span>
                                                </p>
                                            )}
                                        </div>

                                        <span
                                            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-extrabold ${meta.className}`}
                                        >
                                            <StatusIcon size={13} />
                                            {meta.label}
                                        </span>
                                    </div>

                                    <p className="mt-3 text-sm leading-relaxed text-slate-700">
                                        {t.message}
                                    </p>

                                    {t.reply && (
                                        <div className="mt-4 rounded-2xl border border-blue-200/70 bg-blue-50/70 p-4">
                                            <p className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-brand">
                                                <MessageSquareReply size={14} />
                                                Support Team Reply
                                            </p>
                                            <p className="mt-1.5 text-sm leading-relaxed text-slate-800">
                                                {t.reply}
                                            </p>
                                        </div>
                                    )}

                                    {admin && (
                                        <form
                                            onSubmit={e => send(e, 'patch', `/tickets/${t.id}`)}
                                            className="mt-4 grid gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4"
                                        >
                                            <div className="grid gap-3 sm:grid-cols-[200px_1fr]">
                                                <select
                                                    className={fieldClass}
                                                    name="status"
                                                    defaultValue={t.status}
                                                >
                                                    <option value="OPEN">Open</option>
                                                    <option value="IN_PROGRESS">In Progress</option>
                                                    <option value="RESOLVED">Resolved</option>
                                                </select>
                                                <textarea
                                                    className={fieldClass}
                                                    name="reply"
                                                    rows={2}
                                                    defaultValue={t.reply || ''}
                                                    placeholder="Write a helpful response..."
                                                />
                                            </div>
                                            <div className="flex justify-end">
                                                <button
                                                    type="submit"
                                                    className="inline-flex items-center gap-2 rounded-xl bg-navy px-4 py-2 text-xs font-extrabold text-white transition hover:bg-blue-950 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                                                >
                                                    Update ticket
                                                </button>
                                            </div>
                                        </form>
                                    )}
                                </article>
                            );
                        })}
                    </div>
                )}
            </div>
        </main>
    );
}