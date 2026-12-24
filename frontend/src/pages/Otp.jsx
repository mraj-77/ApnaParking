import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, KeyRound, Loader2, MailCheck, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';

export default function Otp({ reset = false }) {
    const nav = useNavigate();
    const [email, setEmail] = useState(useLocation().state?.email || '');
    const [otp, setOtp] = useState('');
    const [password, setPassword] = useState('');
    const [sent, setSent] = useState(!reset);
    const [busy, setBusy] = useState(false);

    // Display only: show or hide the new password
    const [show, setShow] = useState(false);

    async function submit(e) {
        e.preventDefault();
        setBusy(true);
        try {
            const url = !sent ? 'forgot-password' : reset ? 'reset-password' : 'verify-otp';
            const { data } = await api.post(`/auth/${url}`, { email, otp, password });
            toast.success(data.message);
            if (sent) nav('/login', { replace: true });
            else setSent(true);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Something went wrong.');
        } finally {
            setBusy(false);
        }
    }

    const Icon = reset ? KeyRound : MailCheck;
    const inputClass =
        'input rounded-xl border-slate-200/90 bg-slate-50/50 transition-all focus:border-brand focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400';

    return (
        <main className="relative grid min-h-[75vh] place-items-center overflow-hidden bg-gradient-to-b from-[#EEF4FF] via-[#F6F9FF] to-white px-4 py-12">
            <div className="pointer-events-none absolute -top-24 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-cyan-300/20 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 right-1/4 h-72 w-72 rounded-full bg-blue-400/15 blur-3xl" />

            <form
                onSubmit={submit}
                className="relative grid w-full max-w-sm gap-4 overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xl shadow-blue-950/[0.07] sm:p-8"
            >
                <div
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-brand via-blue-600 to-cyan-400"
                />

                <div className="pt-1 text-center">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200/80 bg-blue-50/80 px-3 py-1 text-[10px] font-extrabold tracking-[0.14em] text-brand">
                        <ShieldCheck size={12} className="text-cyan-600" />
                        ACCOUNT SECURITY
                    </span>

                    <span className="mx-auto mt-4 grid h-16 w-16 place-items-center rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 to-cyan-50 text-brand shadow-2xs">
                        <Icon size={30} aria-hidden="true" />
                    </span>

                    <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-navy">
                        {reset ? 'Reset password' : 'Verify your email'}
                    </h1>

                    <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
                        {!sent
                            ? 'Enter your email and we will send you an OTP.'
                            : 'Enter the 6-digit OTP from your email. Check spam too.'}
                    </p>
                </div>

                <label className="text-xs font-extrabold uppercase tracking-wider text-slate-600">
                    Email
                    <input
                        className={`${inputClass} mt-2 !py-3 text-sm font-medium text-slate-800`}
                        type="email"
                        autoComplete="email"
                        required
                        placeholder="you@example.com"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                    />
                </label>

                {sent && (
                    <label className="text-xs font-extrabold uppercase tracking-wider text-slate-600">
                        6-digit OTP
                        <input
                            className={`${inputClass} mt-2 !py-3 text-center font-mono !text-2xl font-bold tracking-[.4em] text-navy tabular-nums`}
                            required
                            inputMode="numeric"
                            autoComplete="one-time-code"
                            pattern="[0-9]{6}"
                            maxLength={6}
                            placeholder="••••••"
                            value={otp}
                            onChange={e => setOtp(e.target.value)}
                        />
                    </label>
                )}

                {sent && reset && (
                    <label className="text-xs font-extrabold uppercase tracking-wider text-slate-600">
                        New password
                        <div className="relative mt-2">
                            <input
                                className={`${inputClass} !py-3 !pr-12 text-sm font-medium text-slate-800`}
                                type={show ? 'text' : 'password'}
                                autoComplete="new-password"
                                required
                                minLength={8}
                                placeholder="At least 8 characters"
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                            />
                            <button
                                type="button"
                                onClick={() => setShow(!show)}
                                aria-label={show ? 'Hide password' : 'Show password'}
                                className="absolute right-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-lg text-slate-500 transition-colors hover:bg-blue-50 hover:text-brand focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                            >
                                {show ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                    </label>
                )}

                <button
                    disabled={busy}
                    className="mt-1 inline-flex w-full items-center justify-center rounded-xl bg-gradient-to-r from-brand to-cyan-500 !py-3.5 text-sm font-extrabold text-white shadow-lg shadow-blue-600/20 transition-all hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 active:scale-[0.99] disabled:opacity-50"
                >
                    <span className="inline-flex items-center gap-2">
                        {busy && <Loader2 size={18} className="animate-spin" />}
                        {busy ? 'Please wait...' : !sent ? 'Send OTP' : reset ? 'Reset password' : 'Verify'}
                    </span>
                </button>

                <Link
                    to="/login"
                    className="mt-1 flex items-center justify-center gap-1.5 rounded-lg py-1 text-sm font-bold text-brand transition-colors hover:text-navy focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                >
                    <ArrowLeft size={16} /> Back to sign in
                </Link>
            </form>
        </main>
    );
}