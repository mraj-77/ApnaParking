import { useEffect, useMemo, useState } from 'react';
import {
    Building2,
    AlertCircle,
    CarFront,
    Loader2,
    CalendarDays,
    Wallet,
    TrendingUp,
    ParkingCircle,
    LayoutDashboard,
    RefreshCw,
    Phone,
    ShieldCheck,
    Activity,
    CircleDollarSign,
    Mail,
    UserRound
} from 'lucide-react';

import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

import {
    StatusBadge,
    StatCard,
    SectionHeader
} from '../components/provider/ProviderUI';

import ProviderParkingForm from '../components/provider/ProviderParkingForm';
import ProviderBookings from '../components/provider/ProviderBookings';
import ProviderParkingListings from '../components/provider/ProviderParkingListings';

const initialForm = {
    name: '',
    address: '',
    area: 'Sitabuldi',
    latitude: '21.1458',
    longitude: '79.0806',
    hourlyRate: '30',
    capacity: '5',
    vehicleTypes: ['TWO_WHEELER'],
    description: ''
};

const money = value =>
    new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0
    }).format(Number(value || 0));

const dateTime = value => {
    if (!value) return 'N/A';

    return new Date(value).toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short'
    });
};

export default function Provider() {
    const { user } = useAuth();

    const [form, setForm] = useState(initialForm);
    const [provider, setProvider] = useState(null);
    const [mine, setMine] = useState([]);
    const [summary, setSummary] = useState(null);
    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [expandedParking, setExpandedParking] = useState(null);
    const [bookingFilter, setBookingFilter] = useState('ALL');
    const [refreshing, setRefreshing] = useState(false);
    const [exitBusyId, setExitBusyId] = useState(null);

    async function loadProviderData(showRefresh = false) {
        try {
            if (showRefresh) setRefreshing(true);

            const { data } = await api.get('/provider/parkings');

            setProvider(data.provider);
            setMine(data.parkings || []);
            setSummary(data.summary || null);

            setForm(current => ({
                ...current,
                name: current.name || data.provider.businessName
            }));
        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                'Could not load provider details.',
                { id: 'load-error' }
            );
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }

    useEffect(() => {
        loadProviderData();
    }, []);

    useEffect(() => {
        const id = setInterval(() => {
            if (!document.hidden) loadProviderData();
        }, 5000);

        return () => clearInterval(id);
    }, []);

    function change(e) {
        setForm(current => ({
            ...current,
            [e.target.name]: e.target.value
        }));
    }

    function toggleVehicle(type) {
        setForm(current => ({
            ...current,
            vehicleTypes: current.vehicleTypes.includes(type)
                ? current.vehicleTypes.filter(item => item !== type)
                : [...current.vehicleTypes, type]
        }));
    }

    async function submit(e) {
        e.preventDefault();

        if (!form.vehicleTypes.length) {
            toast.error('Please select at least one vehicle type.');
            return;
        }

        setBusy(true);

        try {
            const { data } = await api.post('/provider/parkings', form);

            toast.success('Parking submitted for admin approval!');

            setMine(current => [data.parking, ...current]);

            setForm({
                ...initialForm,
                name: provider?.businessName || ''
            });

            await loadProviderData();

        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                'Could not submit parking location.'
            );
        } finally {
            setBusy(false);
        }
    }

    async function requestExit(booking) {
        setExitBusyId(booking.id);

        try {
            const { data } = await api.post(
                `/provider/bookings/${booking.id}/exit-request`
            );

            toast.success(data.message);

            if (data.lateExitFee > 0) {
                toast(`Late exit fee: ${money(data.lateExitFee)}`);
            }

            await loadProviderData();

        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                'Could not request vehicle exit.'
            );
        } finally {
            setExitBusyId(null);
        }
    }

    async function confirmExit(booking) {
        setExitBusyId(booking.id);

        try {
            const { data } = await api.patch(
                `/provider/bookings/${booking.id}/confirm-exit`
            );

            toast.success(data.message);
            await loadProviderData();

        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                'Could not confirm vehicle exit.'
            );
        } finally {
            setExitBusyId(null);
        }
    }

    const allBookings = useMemo(() => {
        return mine.flatMap(parking =>
            (parking.slots || []).flatMap(slot =>
                (slot.bookings || []).map(booking => ({
                    ...booking,
                    parkingName: parking.name,
                    parkingCode: parking.parkingCode,
                    slotCode: slot.slotCode,
                    slotLabel: slot.label
                }))
            )
        ).sort((a, b) =>
            new Date(b.createdAt) - new Date(a.createdAt)
        );
    }, [mine]);

    const filteredBookings = useMemo(() => {
        if (bookingFilter === 'ALL') return allBookings;

        return allBookings.filter(
            booking => booking.status === bookingFilter
        );
    }, [allBookings, bookingFilter]);

    const stats = summary || {
        totalParkings: mine.length,
        totalBookings: allBookings.length,
        confirmedBookings: allBookings.filter(b => b.status === 'CONFIRMED').length,
        pendingBookings: allBookings.filter(b => b.status === 'PENDING_PAYMENT').length,
        completedBookings: allBookings.filter(b => b.status === 'COMPLETED').length,
        cancelledBookings: allBookings.filter(b => b.status === 'CANCELLED').length,
        totalSlots: mine.reduce((sum, p) => sum + (p.slots?.length || 0), 0),
        availableSlots: mine.reduce(
            (sum, p) => sum + (p.slots?.filter(s => s.status === 'AVAILABLE').length || 0),
            0
        ),
        earnings: {
            grossCaptured: 0,
            refundedAmount: 0,
            pendingRefundAmount: 0,
            netEarnings: 0
        }
    };

    const bookingTabs = [
        ['ALL', 'All'],
        ['CONFIRMED', 'Confirmed'],
        ['PENDING_PAYMENT', 'Pending payment'],
        ['COMPLETED', 'Completed'],
        ['CANCELLED', 'Cancelled'],
        ['EXPIRED', 'Expired']
    ];

    const countFor = key =>
        key === 'ALL'
            ? allBookings.length
            : allBookings.filter(b => b.status === key).length;

    const sectionLinks = [
        ['overview', 'Overview'],
        ['earnings', 'Earnings'],
        ['profile', 'Profile'],
        ['bookings', 'Bookings'],
        ['locations', 'Locations'],
        ...(provider?.approved ? [['add', 'Add parking']] : [])
    ];

    const labelClass = 'text-[11px] font-extrabold text-slate-500 uppercase tracking-wider';

    if (loading) {
        return (
            <main className="grid min-h-screen place-items-center bg-gradient-to-b from-[#EEF4FF] via-[#F8FAFC] to-slate-50">
                <div className="text-center">
                    <Loader2 className="mx-auto animate-spin text-brand" size={38} />
                    <p className="mt-4 font-semibold text-slate-500">
                        Loading your dashboard...
                    </p>
                </div>
            </main>
        );
    }

    return (
        <main className="min-h-screen bg-gradient-to-b from-[#EEF4FF] via-[#F8FAFC] to-slate-50 pb-16">

            {/* HERO HEADER */}
            <section className="relative overflow-hidden bg-gradient-to-br from-navy via-[#0D1E3A] to-blue-950 text-white shadow-xl shadow-slate-950/15">
                <div className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full bg-cyan-400/20 blur-3xl" />
                <div className="pointer-events-none absolute -left-24 bottom-0 h-72 w-72 rounded-full bg-blue-500/25 blur-3xl" />

                <div className="container relative py-10 md:py-14">

                    <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">

                        <div className="flex items-start gap-5">

                            <Link
                                to="/profile"
                                title="View Profile"
                                className="hidden h-16 w-16 shrink-0 cursor-pointer place-items-center overflow-hidden rounded-2xl border border-cyan-300/30 bg-white/10 text-2xl font-extrabold text-cyan-100 backdrop-blur transition-all hover:ring-2 hover:ring-amber-400 sm:grid"
                            >
                                {user?.profilePhoto ? (
                                    <img
                                        src={user.profilePhoto}
                                        alt="Profile"
                                        className="h-full w-full object-cover"
                                    />
                                ) : (
                                    (user?.name || 'P').charAt(0).toUpperCase()
                                )}
                            </Link>

                            <div>
                                <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/25 bg-white/10 px-4 py-1.5 text-xs font-extrabold tracking-wider text-cyan-200 backdrop-blur">
                                    <LayoutDashboard size={15} />
                                    PROVIDER DASHBOARD
                                </div>

                                <h1 className="mt-4 text-3xl font-extrabold tracking-tight md:text-4xl">
                                    Welcome back, {user?.name || 'Provider'}!
                                </h1>

                                <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-blue-100/90 sm:text-base">
                                    Manage your parking business, monitor bookings
                                    and track your earnings from one place.
                                </p>

                                <div className="mt-4 flex flex-wrap items-center gap-3">
                                    <span className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-3.5 py-2 text-sm font-semibold backdrop-blur">
                                        <Building2 size={16} className="text-cyan-300" />
                                        {provider?.businessName}
                                    </span>

                                    <span className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-3.5 py-2 text-sm font-semibold backdrop-blur">
                                        <ShieldCheck size={16} className="text-emerald-400" />
                                        {provider?.approved ? 'Verified Provider' : 'Approval Pending'}
                                    </span>
                                </div>
                            </div>

                        </div>

                        <button
                            type="button"
                            onClick={() => loadProviderData(true)}
                            disabled={refreshing}
                            className="flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-extrabold text-navy shadow-md transition hover:bg-blue-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 disabled:opacity-60"
                        >
                            <RefreshCw
                                size={17}
                                className={refreshing ? 'animate-spin' : ''}
                            />
                            Refresh Dashboard
                        </button>

                    </div>
                </div>

                <div
                    aria-hidden="true"
                    className="h-1 w-full bg-gradient-to-r from-brand via-blue-500 to-cyan-400"
                />
            </section>

            <div className="container">

                {/* SECTION NAV */}
                <nav
                    aria-label="Dashboard sections"
                    className="sticky top-24 z-30 mt-6 flex gap-1 overflow-x-auto rounded-2xl border border-slate-200/90 bg-white/95 p-1.5 shadow-sm backdrop-blur"
                >
                    {sectionLinks.map(([id, label]) => (
                        id === 'profile' ? (
                            <Link
                                key={id}
                                to="/profile"
                                className="shrink-0 rounded-xl px-4 py-2 text-sm font-bold text-slate-600 transition-colors hover:bg-blue-50/70 hover:text-brand focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                            >
                                {label}
                            </Link>
                        ) : (
                            <a
                                key={id}
                                href={`#${id}`}
                                className="shrink-0 rounded-xl px-4 py-2 text-sm font-bold text-slate-600 transition-colors hover:bg-blue-50/70 hover:text-brand focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                            >
                                {label}
                            </a>
                        )
                    ))}
                </nav>

                {/* PROVIDER APPROVAL NOTICE */}
                {!provider?.approved && (
                    <div className="mt-7 flex gap-4 rounded-2xl border border-amber-200 bg-amber-50/90 p-5 shadow-2xs">
                        <AlertCircle className="shrink-0 text-amber-600" size={25} />

                        <div>
                            <h3 className="font-extrabold text-amber-950">
                                Provider approval pending
                            </h3>

                            <p className="mt-1 text-sm text-amber-800">
                                Admin approval is required before you can submit
                                new parking locations.
                            </p>
                        </div>
                    </div>
                )}

                {/* OVERVIEW CARDS */}
                <section id="overview" className="mt-8 grid scroll-mt-40 gap-5 sm:grid-cols-2 lg:grid-cols-4">

                    <StatCard
                        title="Total Parking Locations"
                        value={stats.totalParkings}
                        subtitle="Your registered locations"
                        icon={ParkingCircle}
                        gradient="from-blue-500 to-blue-700"
                    />

                    <StatCard
                        title="Total Bookings"
                        value={stats.totalBookings}
                        subtitle={`${stats.confirmedBookings} confirmed bookings`}
                        icon={CalendarDays}
                        gradient="from-violet-500 to-purple-700"
                    />

                    <StatCard
                        title="Available Slots"
                        value={`${stats.availableSlots}/${stats.totalSlots}`}
                        subtitle="Currently available slot records"
                        icon={CarFront}
                        gradient="from-emerald-500 to-teal-600"
                    />

                    <StatCard
                        title="Net Earnings"
                        value={money(stats.earnings?.netEarnings)}
                        subtitle="After processed refunds"
                        icon={Wallet}
                        gradient="from-orange-500 to-amber-600"
                    />

                </section>

                {/* EARNINGS */}
                <section id="earnings" className="mt-12 scroll-mt-40">

                    <SectionHeader
                        icon={TrendingUp}
                        tone="bg-emerald-100 text-emerald-700"
                        title="Earnings Overview"
                        subtitle="Your payment collection and refund summary"
                    />

                    <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">

                        <div className="relative overflow-hidden rounded-3xl border border-blue-400/20 bg-gradient-to-br from-navy via-[#0D1E3A] to-blue-950 p-7 text-white shadow-lg">

                            <div className="pointer-events-none absolute -bottom-10 -right-10 h-48 w-48 rounded-full bg-cyan-400/15 blur-2xl" />

                            <div className="relative flex items-center justify-between">
                                <p className="font-semibold text-cyan-200">
                                    Net Earnings
                                </p>
                                <Wallet size={25} className="text-cyan-300" />
                            </div>

                            <h3 className="relative mt-6 text-4xl font-extrabold tabular-nums sm:text-5xl">
                                {money(stats.earnings?.netEarnings)}
                            </h3>

                            <p className="relative mt-3 text-sm text-blue-100/90">
                                Gross collection minus processed refunds
                            </p>
                        </div>

                        <div className="grid gap-5">

                            <div className="rounded-3xl bg-gradient-to-br from-emerald-600 to-teal-700 p-5 text-white shadow-lg">
                                <div className="flex items-center justify-between">
                                    <p className="font-semibold text-emerald-100">
                                        Gross Collection
                                    </p>
                                    <CircleDollarSign size={22} />
                                </div>

                                <h3 className="mt-3 text-2xl font-extrabold tabular-nums">
                                    {money(stats.earnings?.grossCaptured)}
                                </h3>

                                <p className="mt-1 text-xs text-emerald-100">
                                    Captured payment collection
                                </p>
                            </div>

                            <div className="rounded-3xl bg-gradient-to-br from-orange-500 to-amber-600 p-5 text-white shadow-lg">
                                <div className="flex items-center justify-between">
                                    <p className="font-semibold text-orange-100">
                                        Refunded Amount
                                    </p>
                                    <RefreshCw size={22} />
                                </div>

                                <h3 className="mt-3 text-2xl font-extrabold tabular-nums">
                                    {money(stats.earnings?.refundedAmount)}
                                </h3>

                                <p className="mt-1 text-xs text-orange-100">
                                    Successfully processed refunds
                                </p>
                            </div>

                        </div>

                    </div>

                    {Number(stats.earnings?.pendingRefundAmount || 0) > 0 && (
                        <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                            Pending refunds: <strong>{money(stats.earnings.pendingRefundAmount)}</strong>
                        </div>
                    )}

                </section>

                {/* BUSINESS PROFILE */}
                <section id="profile" className="relative mt-12 scroll-mt-40 overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm shadow-slate-900/[0.04] sm:p-7">
                    <div
                        aria-hidden="true"
                        className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-brand via-blue-600 to-cyan-400"
                    />

                    <SectionHeader
                        icon={Building2}
                        tone="bg-blue-100 text-blue-700"
                        title="Business Profile"
                        subtitle="Your registered provider information"
                    />

                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

                        <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-4">
                            <p className={`${labelClass} flex items-center gap-1.5`}>
                                <Building2 size={13} className="text-brand" /> Business Name
                            </p>
                            <p className="mt-2 font-bold text-slate-900">
                                {provider?.businessName || 'Not available'}
                            </p>
                        </div>

                        <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-4">
                            <p className={`${labelClass} flex items-center gap-1.5`}>
                                <UserRound size={13} className="text-brand" /> Registered Name
                            </p>
                            <p className="mt-2 font-bold text-slate-900">
                                {user?.name || 'Not available'}
                            </p>
                        </div>

                        <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-4">
                            <p className={`${labelClass} flex items-center gap-1.5`}>
                                <Mail size={13} className="text-brand" /> Email Address
                            </p>
                            <p className="mt-2 break-all font-bold text-slate-900">
                                {user?.email || 'Not available'}
                            </p>
                        </div>

                        <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-4">
                            <p className={`${labelClass} flex items-center gap-1.5`}>
                                <Phone size={13} className="text-brand" /> Phone Number
                            </p>
                            <p className="mt-2 font-bold text-slate-900 tabular-nums">
                                {user?.phone || 'Not provided'}
                            </p>
                        </div>

                        <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-4">
                            <p className={`${labelClass} flex items-center gap-1.5`}>
                                <ShieldCheck size={13} className="text-brand" /> Provider Status
                            </p>
                            <div className="mt-2">
                                <StatusBadge status={provider?.approved ? 'APPROVED' : 'PENDING'} />
                            </div>
                        </div>

                        <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-4">
                            <p className={`${labelClass} flex items-center gap-1.5`}>
                                <Activity size={13} className="text-brand" /> Total Listings
                            </p>
                            <p className="mt-2 font-bold text-slate-900 tabular-nums">
                                {mine.length} locations
                            </p>
                        </div>

                    </div>
                </section>

                {/* BOOKINGS */}
                <ProviderBookings
                    bookingTabs={bookingTabs}
                    bookingFilter={bookingFilter}
                    setBookingFilter={setBookingFilter}
                    countFor={countFor}
                    filteredBookings={filteredBookings}
                    money={money}
                    dateTime={dateTime}
                    requestExit={requestExit}
                    confirmExit={confirmExit}
                    exitBusyId={exitBusyId}
                />

                {/* PARKING LISTINGS */}
                <ProviderParkingListings
                    mine={mine}
                    expandedParking={expandedParking}
                    setExpandedParking={setExpandedParking}
                    loadProviderData={loadProviderData}
                />

                {/* ADD PARKING */}
                {provider?.approved && (
                    <ProviderParkingForm
                        provider={provider}
                        form={form}
                        change={change}
                        toggleVehicle={toggleVehicle}
                        busy={busy}
                        submit={submit}
                    />
                )}

            </div>
        </main>
    );
}