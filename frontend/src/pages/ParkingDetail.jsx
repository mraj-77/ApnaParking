import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
    MapPin,
    ShieldCheck,
    ArrowLeft,
    Navigation,
    CarFront,
    LayoutGrid,
    Wallet,
    CalendarDays,
    Clock3,
    BadgeCheck,
    Flag
} from 'lucide-react';
import api from '../services/api';
import ParkingPhotos from '../components/ParkingPhotos';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function ParkingDetail() {
    const toLocalDateTime = date => {
        const offset = date.getTimezoneOffset();
        return new Date(date.getTime() - offset * 60000)
            .toISOString()
            .slice(0, 16);
    };
    const { code } = useParams();
    const [p, setP] = useState(null);
    const [slots, setSlots] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [start, setStart] = useState('');
    const [end, setEnd] = useState('');
    const [vehicle, setVehicle] = useState('TWO_WHEELER');
    const [number, setNumber] = useState('');
    const [showReport, setShowReport] = useState(false);
    const [reportType, setReportType] = useState('WRONG_INFO');
    const [reportDescription, setReportDescription] = useState('');
    const [reporting, setReporting] = useState(false);

    const { user } = useAuth();
    const nav = useNavigate();

    useEffect(() => {
        let active = true;

        async function loadParking() {
            setLoading(true);
            setError('');
            setP(null);
            setSlots([]);

            try {
                const { data } = await api.get(`/parkings/${code}`, {
                    params: start && end
                        ? {
                            startTime: new Date(start).toISOString(),
                            endTime: new Date(end).toISOString()
                        }
                        : {}
                });

                if (!data?.parking) {
                    throw new Error('Parking location not found.');
                }

                if (active) {
                    setP(data.parking);
                    setSlots(data.parking.slots || []);
                }
            } catch (e) {
                if (active) {
                    setError(
                        e.response?.data?.message ||
                        'Parking details load nahi ho paye. Backend connection check karein.'
                    );
                }
            } finally {
                if (active) setLoading(false);
            }
        }

        loadParking();

        return () => {
            active = false;
        };
    }, [code, start, end]);

    // Live slots: refresh every 5s and when the tab becomes visible
    useEffect(() => {
        let active = true;

        const refresh = async () => {
            if (document.hidden) return;

            try {
                const { data } = await api.get(`/parkings/${code}`, {
                    params: start && end
                        ? {
                            startTime: new Date(start).toISOString(),
                            endTime: new Date(end).toISOString()
                        }
                        : {}
                });
                if (active && data?.parking) {
                    setSlots(data.parking.slots || []);
                }
            } catch {
                // Keep the last known slots if refresh fails.
            }
        };

        const id = setInterval(refresh, 5000);
        document.addEventListener('visibilitychange', refresh);

        return () => {
            active = false;
            clearInterval(id);
            document.removeEventListener('visibilitychange', refresh);
        };
    }, [code, start, end]);

    async function book() {
        if (!user) {
            nav('/login');
            return;
        }

        if (!p || p.status !== 'APPROVED') {
            toast.error('This parking location is not approved.');
            return;
        }

        if (!start || !end || !number.trim()) {
            toast.error('Complete all booking details.');
            return;
        }

        const startDate = new Date(start);
        const endDate = new Date(end);

        if (
            Number.isNaN(startDate.getTime()) ||
            Number.isNaN(endDate.getTime()) ||
            startDate <= new Date() ||
            endDate <= startDate
        ) {
            toast.error('Please select valid future booking times.');
            return;
        }

        try {
            const slot = slots.find(
                s => s.available && s.status === 'AVAILABLE' &&
                    s.vehicleType === vehicle
            );

            if (!slot) {
                throw new Error('No suitable slot is currently available.');
            }

            const { data } = await api.post('/bookings', {
                slotId: slot.id,
                startTime: startDate.toISOString(),
                endTime: endDate.toISOString(),
                vehicleType: vehicle,
                vehicleNumber: number.trim()
            });

            if (data.payment?.orderId && window.Razorpay) {
                const rz = new window.Razorpay({
                    key: data.keyId,
                    order_id: data.payment.orderId,
                    amount: data.payment.amount,
                    currency: 'INR',
                    name: 'ApnaParking',
                    description: p.name,
                    handler: async response => {
                        try {
                            await api.post('/payments/verify', response);
                            toast.success('Payment verified. Booking confirmed.');
                            nav('/dashboard');
                        } catch (e) {
                            toast.error(
                                e.response?.data?.message || 'Payment verification failed.'
                            );
                        }
                    },
                    modal: {
                        ondismiss: () => {
                            toast('Payment window closed. Booking may remain pending.');
                        }
                    }
                });

                rz.open();
            } else {
                toast('Booking created, but payment is not configured. Booking is NOT confirmed.');
            }
        } catch (e) {
            toast.error(
                e.response?.data?.message || e.message || 'Booking failed.'
            );
        }
    }

    // ---------- UI below (logic above is unchanged) ----------

    if (loading) {
        return (
            <main className="container py-10" aria-label="Loading parking details">
                <div className="h-5 w-40 animate-pulse rounded-lg bg-slate-100" />

                <div className="mt-6 grid gap-7 lg:grid-cols-[1.2fr_.8fr]">
                    <div className="h-[460px] animate-pulse rounded-3xl border border-slate-200/70 bg-gradient-to-br from-slate-100 via-blue-50/50 to-slate-100" />
                    <div className="h-[460px] animate-pulse rounded-3xl border border-slate-200/70 bg-gradient-to-br from-slate-100 via-blue-50/50 to-slate-100" />
                </div>
            </main>
        );
    }

    if (error || !p) {
        return (
            <main className="container py-20">
                <div className="relative mx-auto max-w-lg overflow-hidden rounded-3xl border border-rose-200/90 bg-gradient-to-br from-rose-50/90 to-white p-8 text-center shadow-sm">
                    <div
                        aria-hidden="true"
                        className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-rose-600 to-amber-400"
                    />
                    <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl border border-rose-200 bg-white text-rose-500 shadow-2xs">
                        <MapPin size={28} />
                    </span>
                    <p className="mt-4 text-lg font-extrabold text-slate-900">
                        {error || 'Parking location not found.'}
                    </p>
                    <Link
                        to="/explore"
                        className="btn btn-primary mt-6 inline-flex rounded-xl font-extrabold shadow-md shadow-blue-600/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                    >
                        <ArrowLeft size={16} />
                        Back to Explore Parking
                    </Link>
                </div>
            </main>
        );
    }

    const availableSlots = slots.filter(
        s =>
            s.available &&
            s.status === 'AVAILABLE' &&
            s.vehicleType === vehicle
    ).length;

    async function submitReport() {
        try {
            setReporting(true);
            await api.post('/reports', {
                parkingId: p.id,
                type: reportType,
                description: reportDescription
            });
            toast.success('Report submitted successfully');
            setShowReport(false);
            setReportDescription('');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to submit report');
        } finally {
            setReporting(false);
        }
    }

    const fieldIcon = 'pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400';
    const inputClass =
        'input rounded-xl border-slate-200/90 bg-slate-50/50 transition-all focus:border-brand focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400';
    const card =
        'relative overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-5 shadow-sm shadow-slate-900/[0.04] sm:p-6';

    return (
        <main className="container py-8">
            <Link
                to="/explore"
                className="group mb-4 inline-flex items-center gap-2 rounded-lg py-1 text-sm font-bold text-slate-600 transition-colors hover:text-brand focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            >
                <ArrowLeft size={16} className="transition-transform group-hover:-translate-x-1" />
                Back to discovery
            </Link>

            <ParkingPhotos key={p.id} parking={p} />

            <div className="mt-5 grid items-start gap-6 lg:grid-cols-[1.2fr_.8fr]">

                <section className="grid gap-5">

                    {/* Header */}
                    <div className="relative overflow-hidden rounded-3xl border border-blue-200/75 bg-gradient-to-br from-[#F4F7FF] via-white to-cyan-50/50 p-5 shadow-sm shadow-blue-950/[0.04] sm:p-8">
                        <div
                            aria-hidden="true"
                            className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-brand via-blue-600 to-cyan-400"
                        />

                        <div className="flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                                <BadgeCheck size={14} />
                                {p.verified ? 'Verified' : 'Approved'}
                            </span>
                            <span className="rounded-full border border-slate-200/80 bg-white px-2.5 py-1 font-mono text-xs font-bold text-slate-600">
                                {p.parkingCode}
                            </span>
                        </div>

                        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-navy sm:text-4xl">
                            {p.name}
                        </h1>
                        <p className="mt-2 flex gap-2 text-sm leading-relaxed text-slate-600 sm:text-base">
                            <MapPin size={18} className="mt-0.5 shrink-0 text-brand" />
                            <span>{p.address}</span>
                        </p>

                        <div className="mt-5 flex flex-wrap gap-3">
                            <a
                                className="btn btn-outline rounded-xl border-slate-200 bg-white font-bold text-slate-800 hover:border-brand/45 hover:text-brand focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                                target="_blank"
                                rel="noreferrer"
                                href={`https://www.google.com/maps/dir/?api=1&destination=${p.latitude},${p.longitude}`}
                            >
                                <Navigation size={16} />
                                Navigate
                            </a>
                            {/* Phone shortcut to the booking form */}
                            <a
                                href="#book"
                                className="btn btn-primary rounded-xl font-extrabold shadow-md shadow-blue-600/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 lg:!hidden"
                            >
                                Book a slot
                            </a>
                        </div>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-3 gap-2.5 sm:gap-3.5">
                        {[
                            [Wallet, 'Per hour', `₹${p.hourlyRate}`],
                            [CarFront, 'Available', availableSlots],
                            [LayoutGrid, 'Capacity', p.capacity]
                        ].map(([Icon, label, value]) => (
                            <div
                                key={label}
                                className="rounded-2xl border border-slate-200/90 bg-white p-3.5 text-center shadow-2xs sm:p-4"
                            >
                                <span className="mx-auto grid h-9 w-9 place-items-center rounded-xl border border-blue-100 bg-blue-50 text-brand">
                                    <Icon size={18} />
                                </span>
                                <p className="mt-2 text-2xl font-black tracking-tight text-slate-900 tabular-nums">
                                    {value}
                                </p>
                                <p className="text-xs font-semibold text-slate-500">{label}</p>
                            </div>
                        ))}
                    </div>

                    {/* Slot map */}
                    {slots.length > 0 && (
                        <div className={card}>
                            <div
                                aria-hidden="true"
                                className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-brand via-blue-600 to-cyan-400"
                            />
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <h3 className="text-lg font-extrabold text-slate-900">Slot overview</h3>
                                <div className="flex gap-4 text-xs font-semibold text-slate-500">
                                    <span className="flex items-center gap-1.5">
                                        <span className="h-3 w-3 rounded bg-emerald-500" />
                                        Free
                                    </span>
                                    <span className="flex items-center gap-1.5">
                                        <span className="h-3 w-3 rounded bg-rose-500" />
                                        Taken
                                    </span>
                                </div>
                            </div>

                            <div className="mt-4 grid grid-cols-6 gap-2 sm:grid-cols-10">
                                {slots.map((s, index) => {
                                    const free = s.available && s.status === 'AVAILABLE';

                                    return (
                                        <span
                                            key={s.id || s.slotCode || index}
                                            title={`${s.slotCode || 'Slot'} · ${free ? 'Free' : 'Taken'}`}
                                            className={`grid h-11 place-items-center rounded-xl border text-xs font-extrabold tabular-nums transition-transform hover:scale-105 ${free
                                                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                                : 'border-rose-200 bg-rose-50 text-rose-700'
                                                }`}
                                        >
                                            {index + 1}
                                        </span>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {/* About */}
                    <div className={card}>
                        <div
                            aria-hidden="true"
                            className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-brand via-blue-600 to-cyan-400"
                        />
                        <h3 className="text-lg font-extrabold text-slate-900">About this location</h3>
                        <p className="mt-2 text-sm leading-7 text-slate-600">
                            {p.description || 'Parking information provided by the location operator.'}
                        </p>
                        <div className="mt-4 flex flex-wrap gap-2">
                            {(p.vehicleTypes || []).map(v => (
                                <span
                                    key={v}
                                    className="rounded-full border border-blue-200/70 bg-blue-50/80 px-3 py-1.5 text-xs font-bold text-brand"
                                >
                                    {v === 'TWO_WHEELER' ? 'Two wheeler' : 'Four wheeler'}
                                </span>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Booking panel */}
                <aside
                    id="book"
                    className="relative scroll-mt-28 overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-5 shadow-xl shadow-blue-950/[0.06] sm:p-6 lg:sticky lg:top-28"
                >
                    <div
                        aria-hidden="true"
                        className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-brand via-blue-600 to-cyan-400"
                    />
                    <h2 className="pt-1 text-xl font-extrabold text-navy">Reserve a parking slot</h2>

                    {slots.length > 0 ? (
                        <>
                            <p className="mt-2.5 rounded-xl border border-emerald-200/70 bg-emerald-50/90 px-3.5 py-2 text-xs font-bold text-emerald-800 tabular-nums">
                                {availableSlots} slots currently free based on recorded bookings.
                            </p>

                            <div className="mt-5 grid gap-4">
                                <div>
                                    <p className="text-sm font-bold text-slate-800">Vehicle type</p>
                                    <div className="mt-2 grid grid-cols-2 gap-2">
                                        {[['TWO_WHEELER', 'Two wheeler'], ['FOUR_WHEELER', 'Four wheeler']].map(([value, label]) => (
                                            <button
                                                key={value}
                                                type="button"
                                                aria-pressed={vehicle === value}
                                                onClick={() => setVehicle(value)}
                                                className={`rounded-xl border-2 py-3 text-sm font-bold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${vehicle === value
                                                    ? 'border-brand bg-gradient-to-br from-blue-50 to-cyan-50/70 text-brand shadow-2xs'
                                                    : 'border-slate-200 text-slate-600 hover:border-brand/40 hover:bg-slate-50'
                                                    }`}
                                            >
                                                {label}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <label className="text-sm font-bold text-slate-800">
                                    Vehicle number
                                    <div className="relative mt-2">
                                        <ShieldCheck size={18} className={fieldIcon} />
                                        <input
                                            className={`${inputClass} !py-3 !pl-10`}
                                            value={number}
                                            onChange={e => setNumber(e.target.value)}
                                            placeholder="e.g. MH 31 AB 1234"
                                        />
                                    </div>
                                </label>

                                <label className="text-sm font-bold text-slate-800">
                                    Start time
                                    <div className="relative mt-2">
                                        <CalendarDays size={18} className={fieldIcon} />
                                        <input
                                            className={`${inputClass} !py-3 !pl-10`}
                                            type="datetime-local"
                                            min={toLocalDateTime(new Date())}
                                            value={start}
                                            onChange={e => {
                                                setStart(e.target.value);

                                                if (end && new Date(end) <= new Date(e.target.value)) {
                                                    setEnd('');
                                                }
                                            }}
                                        />
                                    </div>
                                </label>

                                <label className="text-sm font-bold text-slate-800">
                                    End time
                                    <div className="relative mt-2">
                                        <Clock3 size={18} className={fieldIcon} />
                                        <input
                                            className={`${inputClass} !py-3 !pl-10`}
                                            type="datetime-local"
                                            min={start ? toLocalDateTime(new Date(new Date(start).getTime() + 60000)) : ''}
                                            value={end}
                                            onChange={e => setEnd(e.target.value)}
                                        />
                                    </div>
                                </label>
                            </div>

                            <button
                                type="button"
                                onClick={book}
                                className="mt-6 flex w-full items-center justify-center rounded-xl bg-gradient-to-r from-brand to-cyan-500 !py-3.5 text-sm font-extrabold text-white shadow-lg shadow-blue-600/20 transition-all hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 active:scale-[0.99]"
                            >
                                Continue to payment →
                            </button>
                        </>
                    ) : (
                        <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm font-medium text-amber-800">
                            No parking slots are currently available at this location.
                        </div>
                    )}

                    <p className="mt-4 flex gap-2 text-xs text-slate-500">
                        <ShieldCheck size={15} className="shrink-0 text-brand" />
                        Payment is confirmed only after backend signature verification.
                    </p>

                    <button
                        type="button"
                        onClick={() => setShowReport(!showReport)}
                        aria-expanded={showReport}
                        className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg border-t border-slate-100 pt-4 text-sm font-bold text-rose-600 transition-colors hover:text-rose-700 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                    >
                        <Flag size={15} />
                        Report this parking
                    </button>

                    {showReport && (
                        <div className="mt-4 space-y-3 rounded-2xl border border-rose-200/80 bg-rose-50/90 p-4">
                            <select
                                className={`${inputClass} bg-white`}
                                aria-label="Report type"
                                value={reportType}
                                onChange={e => setReportType(e.target.value)}
                            >
                                <option value="WRONG_INFO">Wrong information</option>
                                <option value="FAKE_LISTING">Fake listing</option>
                                <option value="UNAVAILABLE">Parking unavailable</option>
                                <option value="OTHER">Other</option>
                            </select>
                            <textarea
                                className={`${inputClass} w-full bg-white`}
                                rows={3}
                                placeholder="Describe the issue..."
                                value={reportDescription}
                                onChange={e => setReportDescription(e.target.value)}
                            />
                            <button
                                type="button"
                                onClick={submitReport}
                                disabled={reporting}
                                className="btn btn-primary w-full justify-center rounded-xl font-extrabold focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 disabled:opacity-50"
                            >
                                {reporting ? 'Submitting...' : 'Submit Report'}
                            </button>
                        </div>
                    )}
                </aside>
            </div>
        </main>
    );
}