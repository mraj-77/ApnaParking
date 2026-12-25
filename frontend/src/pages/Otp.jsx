import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, KeyRound, Loader2, MailCheck, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { auth } from '../firebase';
import {
    sendPasswordResetEmail,
    signOut
} from 'firebase/auth';

export default function Otp({ reset = false }) {
    const nav = useNavigate();
    const [email, setEmail] = useState(useLocation().state?.email || '');
    const [busy, setBusy] = useState(false);

    async function submit(e) {
        e.preventDefault();
        setBusy(true);

        try {
            if (reset) {
                await sendPasswordResetEmail(
                    auth,
                    email.trim().toLowerCase()
                );

                toast.success(
                    'Password reset link has been sent to your email.'
                );

                nav('/login', { replace: true });
                return;
            }

            const currentUser = auth.currentUser;

            if (!currentUser) {
                throw new Error(
                    'Registration session not found. Please register again.'
                );
            }

            await currentUser.reload();

            if (!currentUser.emailVerified) {
                throw new Error(
                    'Email is not verified yet. Please check your inbox.'
                );
            }

            await signOut(auth);

            toast.success('Email verified successfully. Please log in.');

            nav('/login', { replace: true });

        } catch (err) {
            toast.error(
                err.response?.data?.message ||
                err.message ||
                'Something went wrong.'
            );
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
                        {reset
                            ? 'Enter your registered email address. We will send you a secure password reset link.'
                            : 'We have sent a verification link to your email. Verify your email, then return here.'}
                    </p>
                </div>

                {reset ? (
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
                ) : (
                    <div className="rounded-xl border border-blue-100 bg-blue-50/70 px-4 py-3 text-center text-sm font-semibold text-slate-700">
                        {auth.currentUser?.email || email}
                    </div>
                )}

                <button
                    disabled={busy}
                    className="mt-1 inline-flex w-full items-center justify-center rounded-xl bg-gradient-to-r from-brand to-cyan-500 !py-3.5 text-sm font-extrabold text-white shadow-lg shadow-blue-600/20 transition-all hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 active:scale-[0.99] disabled:opacity-50"
                >
                    <span className="inline-flex items-center gap-2">
                        {busy && <Loader2 size={18} className="animate-spin" />}
                        {busy
                            ? 'Please wait...'
                            : reset
                                ? 'Send password reset link'
                                : 'I have verified my email'
                        }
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