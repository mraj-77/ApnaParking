import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, CalendarCheck, KeyRound, LifeBuoy, MessageCircle, SquareParking, Trash2, X } from 'lucide-react';

const topics = {
    Booking: 'Open a parking, pick a time and vehicle, then pay. Only green slots can be booked.',
    OTP: 'The OTP is valid for 10 minutes. Check spam, or submit the form again for a new one.',
    Slots: 'Green means free. Red means booked. Colours refresh every few seconds.',
    'Delete parking': 'Providers use "Request delete" on the dashboard. Admin then approves or rejects it.'
};

// Display only: an icon for each topic
const icons = { Booking: CalendarCheck, OTP: KeyRound, Slots: SquareParking, 'Delete parking': Trash2 };

const focusRing =
    'focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 focus-visible:ring-offset-2 focus-visible:ring-offset-navy';

const popCss = `
@keyframes ap-pop { from { opacity: 0; transform: translateY(12px) scale(.96); } to { opacity: 1; transform: none; } }
@media (prefers-reduced-motion: no-preference) {
    .ap-pop { animation: ap-pop .2s ease-out; transform-origin: bottom right; }
}
`;

const bubble =
    'ap-pop mr-8 w-fit rounded-2xl rounded-tl-sm border border-slate-200/90 bg-white px-3.5 py-2.5 text-[13px] leading-relaxed text-slate-700 shadow-sm shadow-slate-900/[0.04]';

export default function Chatbot() {
    const [open, setOpen] = useState(false);
    const [chat, setChat] = useState([]);

    return (
        <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-3">
            <style>{popCss}</style>

            {open && (
                <div className="ap-pop flex w-80 max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-3xl border border-slate-200/90 bg-white text-sm text-slate-700 shadow-2xl shadow-slate-950/25">
                    {/* Header */}
                    <div className="relative flex items-center gap-3 overflow-hidden bg-gradient-to-r from-navy via-[#0D1E3A] to-blue-900 p-4 text-white">
                        <div className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-cyan-400/20 blur-2xl" />
                        <span
                            aria-hidden="true"
                            className="relative grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-cyan-300/40 bg-gradient-to-br from-brand to-cyan-500 text-xl font-black text-white shadow-md shadow-blue-950/40"
                        >
                            P
                        </span>
                        <div className="relative flex-1">
                            <div className="flex items-center gap-2">
                                <p className="text-base font-extrabold tracking-tight">ApnaParking</p>
                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/15 px-1.5 py-0.5 text-[9px] font-bold tracking-wider text-emerald-300">
                                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
                                    HELP
                                </span>
                            </div>
                            <p className="text-xs text-slate-300">Help with bookings and slots</p>
                        </div>
                        <button
                            type="button"
                            onClick={() => setOpen(false)}
                            aria-label="Close help"
                            className={`relative grid h-9 w-9 place-items-center rounded-full border border-white/10 bg-white/5 transition hover:bg-white/15 ${focusRing}`}
                        >
                            <X size={18} />
                        </button>
                    </div>

                    {/* Road marking */}
                    <div aria-hidden="true" className="border-t-2 border-dashed border-amber-300/80 bg-[#070F1E]" />

                    {/* flex-col-reverse keeps the latest answer in view */}
                    <div className="flex max-h-[min(16rem,40vh)] flex-col-reverse overflow-y-auto bg-gradient-to-b from-[#F4F7FF] to-slate-50">
                        <div className="space-y-3 p-4" aria-live="polite">
                            <p className={bubble}>Hi! Welcome to ApnaParking. How can I help?</p>
                            {chat.map((t, i) => (
                                <div key={i} className="space-y-2">
                                    <p className="ap-pop ml-auto w-fit rounded-2xl rounded-br-sm bg-navy px-3.5 py-2 text-[13px] font-semibold text-white shadow-sm shadow-blue-950/20">
                                        {t}
                                    </p>
                                    <p className={bubble}>{topics[t]}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="border-t border-slate-200/80 bg-white p-3">
                        <div className="mb-2 flex items-center justify-between">
                            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                                Tap a topic
                            </p>
                            {chat.length > 0 && (
                                <button
                                    type="button"
                                    onClick={() => setChat([])}
                                    className="text-[11px] font-semibold text-brand hover:underline"
                                >
                                    Clear
                                </button>
                            )}
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                            {Object.keys(topics).map(t => {
                                const Icon = icons[t];
                                return (
                                    <button
                                        key={t}
                                        type="button"
                                        onClick={() => setChat([...chat, t])}
                                        className={`group flex items-center gap-2 rounded-xl border border-slate-200/90 bg-slate-50/60 px-3 py-2.5 text-left text-xs font-bold text-slate-700 transition-all hover:-translate-y-0.5 hover:border-brand/50 hover:bg-blue-50/60 hover:text-brand active:scale-95 ${focusRing}`}
                                    >
                                        <span className="grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-blue-50 text-brand transition-colors group-hover:bg-brand group-hover:text-white">
                                            <Icon size={14} aria-hidden="true" />
                                        </span>
                                        <span className="leading-tight">{t}</span>
                                    </button>
                                );
                            })}
                        </div>

                        <div className="mt-3 grid grid-cols-2 gap-2 font-bold">
                            <Link
                                to="/support"
                                className={`flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-brand via-blue-600 to-cyan-500 py-2.5 text-xs text-white shadow-md shadow-blue-600/20 transition hover:brightness-110 ${focusRing}`}
                            >
                                <LifeBuoy size={15} aria-hidden="true" /> Raise a ticket
                            </Link>
                            <Link
                                to="/guide"
                                className={`flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-100/90 py-2.5 text-xs text-slate-800 transition hover:bg-slate-200/80 ${focusRing}`}
                            >
                                <BookOpen size={15} aria-hidden="true" /> Guide & FAQs
                            </Link>
                        </div>
                    </div>
                </div>
            )}

            <button
                type="button"
                onClick={() => setOpen(!open)}
                aria-expanded={open}
                className="btn btn-primary !rounded-full shadow-lg shadow-blue-900/25 transition-all hover:scale-105"
            >
                <span className="inline-flex items-center gap-2">
                    {open ? <X size={18} aria-hidden="true" /> : <MessageCircle size={18} aria-hidden="true" />}
                    {open ? 'Close' : 'Help'}
                </span>
            </button>
        </div>
    );
}