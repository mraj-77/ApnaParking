import { Link } from 'react-router-dom';
import { Car, ChevronDown, CircleHelp, LifeBuoy, ShieldCheck, SquareParking, BookOpen, ArrowUpRight } from 'lucide-react';

const sections = [
    ['Driver guide', ['Create an account and verify it with the email OTP.', 'Open a parking to see its photos and slots. Green is free, red is booked.', 'Choose your time and vehicle, then pay to confirm.']],
    ['Provider guide', ['Add your parking and wait for admin approval.', 'Add up to 8 clear photos from your dashboard.', 'Green slots are free. Red slots show the vehicle number and end time.', 'Request delete sends it to admin. It cannot be approved while bookings are upcoming.']],
    ['Rules', ['Arrive and leave within your booked time.', 'Never share your OTP or password.', 'Park only in your booked slot.']],
    ['FAQs', ['No OTP? Check spam, then submit the form again for a new one.', 'Forgot password? Use the link on the sign-in page.', 'Still stuck? Raise a support ticket.']]
];

// Display only: an icon and anchor id for each section
const meta = {
    'Driver guide': ['driver', Car],
    'Provider guide': ['provider', SquareParking],
    Rules: ['rules', ShieldCheck],
    FAQs: ['faqs', CircleHelp]
};

export default function Guide() {
    return (
        <main className="container max-w-6xl py-8 lg:py-10">
            {/* Hero banner */}
            <div className="relative overflow-hidden rounded-3xl border border-blue-400/20 bg-gradient-to-br from-navy via-[#0D1E3A] to-blue-950 text-white shadow-xl shadow-slate-950/15">
                <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-cyan-400/20 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-20 -left-16 h-56 w-56 rounded-full bg-blue-500/25 blur-3xl" />

                <div className="relative flex flex-col justify-between gap-4 px-6 py-8 sm:flex-row sm:items-end sm:px-8 sm:py-9">
                    <div>
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-300/25 bg-white/10 px-3 py-1 text-[11px] font-extrabold tracking-[0.16em] text-cyan-200 backdrop-blur">
                            <BookOpen size={13} />
                            HELP CENTER
                        </span>
                        <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
                            Guide & FAQs
                        </h1>
                        <p className="mt-1.5 text-sm text-slate-300">
                            Tap a topic to jump straight to rules, setup steps, or answers.
                        </p>
                    </div>

                    <div className="inline-flex w-fit items-center gap-2 rounded-2xl border border-white/15 bg-white/[0.07] px-4 py-2 text-xs font-bold text-cyan-100 backdrop-blur">
                        <span className="h-2 w-2 rounded-full bg-emerald-400" />
                        {sections.length} Topics
                    </div>
                </div>

                <div
                    aria-hidden="true"
                    className="h-1 w-full bg-gradient-to-r from-brand via-blue-500 to-cyan-400"
                />
            </div>

            {/* Laptop/desktop two-column layout */}
            <div className="mt-6 grid items-start gap-6 lg:grid-cols-[260px_minmax(0,1fr)] xl:grid-cols-[280px_minmax(0,1fr)]">
                {/* Sticky topic rail */}
                <aside className="lg:sticky lg:top-28 lg:space-y-4">
                    <nav aria-label="Guide topics" className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-1">
                        {sections.map(([title]) => {
                            const [id, Icon] = meta[title];

                            return (
                                <a
                                    key={id}
                                    href={`#${id}`}
                                    className="group flex items-center justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white px-4 py-3.5 text-sm font-bold text-slate-700 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/45 hover:text-brand hover:shadow-lg hover:shadow-blue-950/[0.06] focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                                >
                                    <span className="flex min-w-0 items-center gap-3">
                                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-blue-100 bg-blue-50/90 text-brand transition-colors group-hover:bg-brand group-hover:text-white">
                                            <Icon size={18} />
                                        </span>
                                        <span className="truncate">{title}</span>
                                    </span>
                                    <ArrowUpRight size={15} className="hidden shrink-0 text-slate-400 transition-colors group-hover:text-brand lg:block" />
                                </a>
                            );
                        })}
                    </nav>

                    <div className="hidden rounded-3xl border border-slate-200/90 bg-white p-5 shadow-sm shadow-slate-900/[0.04] lg:block">
                        <p className="text-xs font-extrabold uppercase tracking-wider text-brand">
                            Need direct help?
                        </p>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                            Booking issue, refund query, or listing verification still pending?
                        </p>
                        <Link
                            to="/support"
                            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand to-cyan-500 px-4 py-3 text-xs font-extrabold text-white shadow-md shadow-blue-600/20 transition-all hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 active:scale-[0.99]"
                        >
                            <LifeBuoy size={16} />
                            Raise a support ticket
                        </Link>
                    </div>
                </aside>

                {/* Sections column */}
                <div className="min-w-0 space-y-6">
                    {sections.map(([title, items]) => {
                        const [id, Icon] = meta[title];

                        return (
                            <section
                                key={title}
                                id={id}
                                className="relative scroll-mt-28 overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-5 shadow-sm shadow-slate-900/[0.04] sm:p-7"
                            >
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
                                        <span className="grid h-9 w-9 place-items-center rounded-xl border border-blue-100 bg-blue-50 text-brand">
                                            <Icon size={18} />
                                        </span>
                                        <h2 className="text-xl font-extrabold tracking-tight text-slate-900">
                                            {title}
                                        </h2>
                                    </div>
                                    <span className="rounded-full border border-slate-200/80 bg-slate-50 px-2.5 py-0.5 text-[11px] font-bold text-slate-500 tabular-nums">
                                        {items.length} {title === 'FAQs' ? 'items' : 'steps'}
                                    </span>
                                </div>

                                {title === 'FAQs' ? (
                                    <div className="mt-4 space-y-2.5">
                                        {items.map(item => {
                                            // Text up to "?" is the question, the rest is the answer
                                            const cut = item.indexOf('?') + 1;

                                            return (
                                                <details
                                                    key={item}
                                                    className="group rounded-2xl border border-slate-200/80 bg-slate-50/85 px-4 transition-colors open:border-brand/35 open:bg-blue-50/40"
                                                >
                                                    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 py-3.5 text-sm font-bold text-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400">
                                                        <span>{item.slice(0, cut)}</span>
                                                        <ChevronDown size={18} className="shrink-0 text-brand transition-transform duration-200 group-open:rotate-180" />
                                                    </summary>
                                                    <p className="border-t border-slate-200/60 pb-3.5 pt-2.5 text-sm leading-relaxed text-slate-600">
                                                        {item.slice(cut).trim()}
                                                    </p>
                                                </details>
                                            );
                                        })}
                                    </div>
                                ) : (
                                    <ol className="mt-4 grid gap-3 sm:grid-cols-2">
                                        {items.map((item, i) => (
                                            <li
                                                key={item}
                                                className="flex items-start gap-3.5 rounded-2xl border border-slate-100 bg-slate-50/70 p-4"
                                            >
                                                <span
                                                    aria-hidden="true"
                                                    className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-gradient-to-br from-navy to-brand text-xs font-extrabold text-white shadow-2xs tabular-nums"
                                                >
                                                    {i + 1}
                                                </span>
                                                <span className="pt-0.5 text-sm leading-relaxed text-slate-700">
                                                    {item}
                                                </span>
                                            </li>
                                        ))}
                                    </ol>
                                )}
                            </section>
                        );
                    })}

                    <Link
                        to="/support"
                        className="flex items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-brand to-cyan-500 py-4 text-sm font-extrabold text-white shadow-lg shadow-blue-600/25 transition-all hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 active:scale-[0.99] lg:hidden"
                    >
                        <LifeBuoy size={20} />
                        Raise a support ticket
                    </Link>
                </div>
            </div>
        </main>
    );
}