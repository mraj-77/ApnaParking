import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    Phone, UserRound, Mail, Lock, Eye, EyeOff, Building2, CarFront,
    CheckCircle2, ShieldCheck, Clock3, ArrowRight, Loader2, MapPin, Sparkles
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const iconClass = 'pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 transition-colors group-focus-within/field:text-brand';
const inputClass =
    'input rounded-xl border-slate-200/90 bg-white !py-3 !pl-10 transition-all focus:border-brand focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400';

const accountTypes = [
    ['DRIVER', 'Driver', 'I want to park', CarFront],
    ['PROVIDER', 'Parking provider', 'I have space', Building2]
];

const zones = [
    { name: 'Sitabuldi', status: '18 slots free', price: '₹20/hr' },
    { name: 'Dharampeth', status: '12 slots free', price: '₹25/hr' },
    { name: 'Sadar', status: '9 slots free', price: '₹20/hr' }
];

function Field({ label, Icon, children }) {
    return (
        <label className="group/field block text-sm font-bold text-slate-800">
            {label}
            <div className="relative mt-2">
                <Icon size={18} className={iconClass} />
                {children}
            </div>
        </label>
    );
}

function Brand({ light }) {
    return (
        <Link
            to="/"
            className="inline-flex items-center gap-3 rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
        >
            <span
                aria-hidden="true"
                className="grid h-11 w-11 place-items-center rounded-xl border border-cyan-300/35 bg-gradient-to-br from-brand to-cyan-500 text-2xl font-black text-white shadow-md shadow-blue-600/25"
            >
                P
            </span>
            <span className={`text-2xl font-extrabold tracking-tight ${light ? 'text-white' : 'text-slate-900'}`}>
                ApnaParking
            </span>
        </Link>
    );
}

export default function Auth({ mode = 'login' }) {
    const isRegister = mode === 'register';

    const { login, register } = useAuth();
    const nav = useNavigate();

    const [form, setForm] = useState({
        name: '',
        phone: '',
        email: '',
        password: '',
        accountType: 'DRIVER',
        businessName: ''
    });

    const [busy, setBusy] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const change = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    async function submit(e) {
        e.preventDefault();
        setBusy(true);

        try {
            if (isRegister) {
                const data = await register(form);

                toast.success(
                    data.message ||
                    'Account created! Please verify your email.'
                );

                nav('/verify-otp', { state: { email: form.email } });
                return;
            }

            const u = await login({
                email: form.email,
                password: form.password
            });

            toast.success('Welcome back');

            nav(
                u.role === 'ADMIN'
                    ? '/admin'
                    : u.role === 'PROVIDER'
                        ? '/provider'
                        : '/dashboard'
            );

        } catch (err) {
            toast.error(
                err.response?.data?.message ||
                err.message ||
                'Unable to continue. Please try again.'
            );
        } finally {
            setBusy(false);
        }
    }

    return (
        <main className="grid min-h-[calc(100vh-4rem)] lg:grid-cols-[1.25fr_0.75fr] xl:grid-cols-[1.3fr_minmax(500px,600px)]">

            {/* Left section */}
            <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-navy via-[#0D1E3A] to-blue-950 p-10 text-white lg:flex xl:p-12">
                <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-cyan-400/20 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-24 -left-20 h-80 w-80 rounded-full bg-blue-500/25 blur-3xl" />

                <div className="relative flex items-center justify-between">
                    <Brand light />
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-300/25 bg-white/10 px-3 py-1 text-[11px] font-bold text-cyan-200 backdrop-blur">
                        <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]" />
                        Nagpur Live
                    </span>
                </div>

                <div className="relative my-6 space-y-5">
                    <div>
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.08] px-3 py-1 text-[11px] font-extrabold tracking-[0.14em] text-cyan-200 backdrop-blur">
                            <Sparkles size={13} />
                            SMART CITY PARKING
                        </span>

                        <h1 className="mt-3.5 text-4xl font-extrabold leading-[1.15] tracking-tight xl:text-[42px]">
                            Make every arrival a little{' '}
                            <span className="bg-gradient-to-r from-cyan-300 to-blue-400 bg-clip-text text-transparent">
                                easier.
                            </span>
                        </h1>

                        <p className="mt-2.5 max-w-md text-sm leading-6 text-slate-300">
                            Find verified parking spaces near busy Nagpur markets, reserve your slot ahead of time, and drive straight in.
                        </p>
                    </div>

                    {/* Preview card */}
                    <div className="rounded-3xl border border-white/15 bg-white/[0.07] p-4 shadow-2xl shadow-slate-950/25 backdrop-blur-md sm:p-5">
                        <div className="flex items-center justify-between border-b border-white/10 pb-3">
                            <div>
                                <p className="text-[11px] font-semibold uppercase tracking-wider text-cyan-200">
                                    Popular zones
                                </p>
                                <p className="text-sm font-bold text-white">
                                    Ready to book now
                                </p>
                            </div>
                            <span className="rounded-full bg-emerald-400/15 px-2.5 py-1 text-[11px] font-bold text-emerald-300 ring-1 ring-emerald-400/25">
                                Verified
                            </span>
                        </div>

                        <div className="mt-3 space-y-2">
                            {zones.map((zone) => (
                                <div
                                    key={zone.name}
                                    className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.05] px-3.5 py-2.5 transition-colors hover:bg-white/[0.1]"
                                >
                                    <div className="flex items-center gap-3">
                                        <span className="grid h-8 w-8 place-items-center rounded-xl bg-brand/30 text-cyan-200 ring-1 ring-white/10">
                                            <MapPin size={15} />
                                        </span>
                                        <div>
                                            <p className="text-sm font-bold text-white">{zone.name}</p>
                                            <p className="text-xs text-slate-300">{zone.status}</p>
                                        </div>
                                    </div>
                                    <span className="rounded-lg bg-white/10 px-2.5 py-1 text-xs font-extrabold text-cyan-200 tabular-nums">
                                        {zone.price}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Compact feature row */}
                    <div className="grid grid-cols-3 gap-2.5">
                        {[
                            [CheckCircle2, 'Live slots', 'Real-time updates'],
                            [ShieldCheck, 'Verified', 'Admin approved'],
                            [Clock3, 'Fast booking', 'Instant pass']
                        ].map(([Icon, title, sub]) => (
                            <div
                                key={title}
                                className="rounded-2xl border border-white/10 bg-white/[0.05] p-3 backdrop-blur"
                            >
                                <span className="grid h-7 w-7 place-items-center rounded-lg bg-cyan-400/15 text-cyan-200">
                                    <Icon size={15} />
                                </span>
                                <p className="mt-2 text-xs font-extrabold text-white">{title}</p>
                                <p className="mt-0.5 text-[11px] text-slate-300">{sub}</p>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="relative flex items-center justify-between border-t border-white/10 pt-4 text-xs font-medium text-slate-400">
                    <span>ApnaParking · Nagpur MVP</span>
                    <span className="text-slate-300">Fast · Secure · Verified</span>
                </div>
            </div>

            {/* Right section */}
            <div className="flex items-center justify-center bg-gradient-to-b from-[#F4F7FF] via-slate-50 to-slate-100/70 px-4 py-8 sm:px-6 lg:px-8">
                <form
                    onSubmit={submit}
                    className={`relative my-auto w-full overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xl shadow-blue-950/[0.07] sm:p-8 ${isRegister ? 'max-w-lg' : 'max-w-md'
                        }`}
                >
                    <div
                        aria-hidden="true"
                        className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-brand via-blue-600 to-cyan-400"
                    />

                    <div className="mb-5 lg:hidden">
                        <Brand />
                    </div>

                    {/* Switch between sign in and register */}
                    <nav
                        aria-label="Sign in or create account"
                        className="grid grid-cols-2 gap-1 rounded-2xl border border-slate-200/80 bg-slate-100/90 p-1 text-center text-sm font-bold shadow-inner"
                    >
                        {[['/login', 'Sign in', !isRegister], ['/register', 'Create account', isRegister]].map(([to, label, active]) => (
                            <Link
                                key={to}
                                to={to}
                                aria-current={active ? 'page' : undefined}
                                className={`rounded-xl py-2.5 transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${active
                                    ? 'bg-gradient-to-r from-navy via-[#0D1E3A] to-blue-900 text-white shadow-md shadow-slate-950/15'
                                    : 'text-slate-600 hover:bg-white hover:text-slate-900'
                                    }`}
                            >
                                {label}
                            </Link>
                        ))}
                    </nav>

                    <h2 className="mt-5 text-2xl font-extrabold tracking-tight text-slate-900">
                        {isRegister ? 'Create your account' : 'Sign in to ApnaParking'}
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                        {isRegister ? 'Join a smarter way to park.' : 'Your next parking spot is just a few clicks away.'}
                    </p>

                    <div className="mt-5 grid gap-3.5">

                        {isRegister && (
                            <>
                                {/* Account type */}
                                <div>
                                    <p className="text-sm font-bold text-slate-800">Account type</p>
                                    <div className="mt-2 grid grid-cols-2 gap-3">
                                        {accountTypes.map(([value, label, hint, Icon]) => {
                                            const selected = form.accountType === value;

                                            return (
                                                <button
                                                    key={value}
                                                    type="button"
                                                    aria-pressed={selected}
                                                    onClick={() => change({ target: { name: 'accountType', value } })}
                                                    className={`rounded-2xl border-2 p-3 text-left transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 active:scale-[0.98] ${selected
                                                        ? 'border-brand bg-gradient-to-br from-blue-50/95 to-cyan-50/75 shadow-sm shadow-blue-600/10'
                                                        : 'border-slate-200/90 bg-white hover:border-brand/40 hover:bg-slate-50/80'
                                                        }`}
                                                >
                                                    <span className="flex items-center justify-between">
                                                        <span
                                                            className={`grid h-8 w-8 place-items-center rounded-xl ${selected
                                                                ? 'bg-brand text-white shadow-sm shadow-blue-600/25'
                                                                : 'bg-blue-50 text-brand'
                                                                }`}
                                                        >
                                                            <Icon size={17} />
                                                        </span>
                                                        {selected && <CheckCircle2 size={17} className="text-emerald-600" />}
                                                    </span>
                                                    <span className="mt-2 block text-sm font-extrabold text-slate-900">{label}</span>
                                                    <span className="block text-xs font-medium text-slate-500">{hint}</span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                <Field label="Full name" Icon={UserRound}>
                                    <input required name="name" autoComplete="name" value={form.name} onChange={change} className={inputClass} placeholder="Your name" />
                                </Field>

                                <Field label="Phone number" Icon={Phone}>
                                    <input required type="tel" name="phone" autoComplete="tel" value={form.phone} onChange={change} className={inputClass} placeholder="Your mobile number" />
                                </Field>

                                {form.accountType === 'PROVIDER' && (
                                    <Field label="Business name" Icon={Building2}>
                                        <input required name="businessName" autoComplete="organization" value={form.businessName} onChange={change} className={inputClass} placeholder="Your parking business" />
                                    </Field>
                                )}
                            </>
                        )}

                        <Field label="Email address" Icon={Mail}>
                            <input required type="email" name="email" autoComplete="email" value={form.email} onChange={change} className={inputClass} placeholder="you@example.com" />
                        </Field>

                        <div>
                            <Field label="Password" Icon={Lock}>
                                <input
                                    required
                                    minLength={isRegister ? 8 : 1}
                                    type={showPassword ? 'text' : 'password'}
                                    name="password"
                                    autoComplete={isRegister ? 'new-password' : 'current-password'}
                                    value={form.password}
                                    onChange={change}
                                    className={`${inputClass} !pr-11`}
                                    placeholder={isRegister ? 'At least 8 characters' : 'Your password'}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                                    className="absolute right-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-brand focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </Field>

                            {isRegister && form.password && (
                                <p className={`mt-1.5 text-xs font-bold ${form.password.length >= 8 ? 'text-emerald-600' : 'text-amber-700'}`}>
                                    {form.password.length >= 8 ? '✓ Length is fine' : `${8 - form.password.length} more characters needed`}
                                </p>
                            )}
                        </div>
                    </div>

                    {!isRegister && (
                        <div className="mt-2.5 flex justify-end">
                            <Link
                                to="/forgot-password"
                                className="rounded text-sm font-bold text-brand transition-colors hover:text-cyan-600 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                            >
                                Forgot password?
                            </Link>
                        </div>
                    )}

                    <button
                        disabled={busy}
                        className="btn btn-primary mt-5 w-full justify-center rounded-xl !py-3.5 font-extrabold shadow-lg shadow-blue-600/25 transition-all hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 active:scale-[0.99] disabled:opacity-50"
                    >
                        <span className="inline-flex items-center gap-2">
                            {busy && <Loader2 size={18} className="animate-spin" />}
                            {busy ? 'Please wait...' : isRegister ? 'Create account' : 'Sign in'}
                            {!busy && <ArrowRight size={18} />}
                        </span>
                    </button>
                </form>
            </div>
        </main>
    );
}