import { Building2, Check, CheckCircle2, Clock, Inbox, Mail, Send, Ban, SquareParking } from 'lucide-react';

const button =
    'inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-4 py-2.5 text-sm font-bold transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 active:scale-95';

export default function ProviderManagement({
    providers,
    approveProvider,
    resendApprovalEmail
}) {
    return (
        <section
            id="providers"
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
                        Provider approvals
                    </h2>
                </div>
                <span className="rounded-full border border-blue-100 bg-blue-50/80 px-3 py-1 text-xs font-extrabold text-brand tabular-nums">
                    {providers.length} providers
                </span>
            </div>

            {!providers.length ? (
                <div className="mt-5 rounded-2xl border border-dashed border-slate-200 bg-slate-50/80 py-10 text-center text-sm text-slate-500">
                    <span className="mx-auto mb-2.5 grid h-12 w-12 place-items-center rounded-2xl border border-slate-200/70 bg-white text-slate-300 shadow-2xs">
                        <Inbox size={24} />
                    </span>
                    <p className="font-bold text-slate-600">No providers registered yet.</p>
                </div>
            ) : (
                <ul className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {providers.map((provider) => (
                        <li
                            key={provider.id}
                            className={`group flex flex-col rounded-2xl border p-4 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-blue-950/[0.06] sm:p-5 ${provider.approved
                                ? 'border-slate-200/90 bg-white hover:border-brand/45'
                                : 'border-amber-300/90 bg-gradient-to-br from-amber-50/90 via-amber-50/50 to-white hover:border-amber-400'
                                }`}
                        >
                            <div className="flex items-start gap-3">
                                <span
                                    aria-hidden="true"
                                    className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-cyan-300/30 bg-gradient-to-br from-navy via-[#0D1E3A] to-brand text-lg font-black text-white shadow-sm shadow-slate-950/15 transition-transform duration-200 group-hover:scale-105"
                                >
                                    {(provider.user?.name || 'U').charAt(0).toUpperCase()}
                                </span>
                                <div className="min-w-0 flex-1">
                                    <p className="break-words font-extrabold text-slate-900 transition-colors group-hover:text-brand">
                                        {provider.user?.name || 'Unknown'}
                                    </p>
                                    <span
                                        className={`mt-1 inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold shadow-2xs ${provider.approved
                                            ? 'border-emerald-200/90 bg-emerald-50 text-emerald-700'
                                            : 'border-amber-300/90 bg-amber-100/90 text-amber-900'
                                            }`}
                                    >
                                        {provider.approved ? <CheckCircle2 size={12} /> : <Clock size={12} />}
                                        {provider.approved ? 'APPROVED' : 'PENDING'}
                                    </span>
                                </div>
                            </div>

                            <div className="my-4 space-y-2 rounded-2xl border border-slate-100 bg-slate-50/75 p-3 text-sm text-slate-600">
                                <p className="flex items-start gap-2.5">
                                    <Building2 size={15} className="mt-0.5 shrink-0 text-brand" />
                                    <span className="break-words font-semibold text-slate-800">{provider.businessName}</span>
                                </p>
                                <p className="flex items-start gap-2.5">
                                    <Mail size={15} className="mt-0.5 shrink-0 text-cyan-600" />
                                    <span className="break-all text-xs font-medium text-slate-600">{provider.user?.email || '—'}</span>
                                </p>
                                <p className="flex items-center gap-2.5 text-xs font-semibold text-slate-600">
                                    <SquareParking size={15} className="shrink-0 text-brand" />
                                    <span>
                                        Parking listings:{' '}
                                        <strong className="font-extrabold text-slate-900 tabular-nums">
                                            {provider.parkings?.length ?? 0}
                                        </strong>
                                    </span>
                                </p>
                            </div>

                            <div className="mt-auto flex flex-wrap gap-2">
                                {!provider.approved && (
                                    <button
                                        onClick={() => approveProvider(provider, true)}
                                        className={`${button} bg-gradient-to-r from-emerald-600 to-teal-500 text-white shadow-sm shadow-emerald-600/20 hover:brightness-110`}
                                    >
                                        <Check size={16} />
                                        Approve
                                    </button>
                                )}

                                {provider.approved && (
                                    <button
                                        onClick={() => resendApprovalEmail(provider)}
                                        className={`${button} border border-slate-200/90 bg-slate-100/90 text-slate-700 hover:border-brand/35 hover:bg-blue-50/70 hover:text-brand`}
                                    >
                                        <Send size={15} />
                                        Resend Email
                                    </button>
                                )}

                                {provider.approved && (
                                    <button
                                        onClick={() => approveProvider(provider, false)}
                                        className={`${button} border border-rose-200/80 bg-rose-50 text-rose-700 hover:border-rose-600 hover:bg-rose-600 hover:text-white`}
                                    >
                                        <Ban size={15} />
                                        Revoke
                                    </button>
                                )}
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}