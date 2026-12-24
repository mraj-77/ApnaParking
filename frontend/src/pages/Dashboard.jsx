import { useEffect, useState } from 'react';
import {
    MapPin,
    WifiOff
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import DashboardHeader from '../components/DashboardHeader';
import DashboardBookingsHeader from '../components/DashboardBookingsHeader';
import DashboardBookingCard from '../components/DashboardBookingCard';
import DashboardBookingDetails from '../components/DashboardBookingDetails';

// Badge colours per booking status
const statusStyles = {
    CONFIRMED: 'bg-emerald-50 text-emerald-700 border-emerald-200/90',
    PENDING_PAYMENT: 'bg-amber-50 text-amber-800 border-amber-200/90',
    CANCELLED: 'bg-rose-50 text-rose-700 border-rose-200/90'
};

export default function Dashboard() {
    const { user } = useAuth();

    const [bookings, setBookings] = useState([]);
    const [connected, setConnected] = useState(false);

    // UI only: which booking tab is selected
    const [tab, setTab] = useState('all');

    const [payingId, setPayingId] = useState(null);
    const [lateExitPayingId, setLateExitPayingId] = useState(null);
    const [selectedBooking, setSelectedBooking] = useState(null);

    useEffect(() => {
        let isMounted = true;

        async function loadBookings() {
            try {
                const response = await api.get('/bookings/mine');
                const data = response.data;

                const bookingList = Array.isArray(data)
                    ? data
                    : Array.isArray(data?.bookings)
                        ? data.bookings
                        : Array.isArray(data?.data)
                            ? data.data
                            : [];

                if (isMounted) {
                    setBookings(bookingList);
                    setConnected(true);
                }
            } catch (error) {
                console.error('Bookings API error:', error);

                if (isMounted) {
                    setConnected(false);
                }
            }
        }

        loadBookings();

        const refreshInterval = setInterval(loadBookings, 15000);

        return () => {
            isMounted = false;
            clearInterval(refreshInterval);
        };
    }, []);

    async function retryPayment(booking) {
        try {
            setPayingId(booking.id);

            const { data } = await api.post(
                `/bookings/${booking.id}/retry-payment`
            );

            if (!data.payment?.orderId || !window.Razorpay) {
                toast.error('Payment gateway is unavailable. Please try again.');
                return;
            }

            const rz = new window.Razorpay({
                key: data.keyId,
                order_id: data.payment.orderId,
                amount: data.payment.amount,
                currency: data.payment.currency || 'INR',
                name: 'ApnaParking',
                description: booking.slot?.parking?.name || 'Parking booking',

                handler: async response => {
                    try {
                        const result = await api.post('/payments/verify', response);

                        if (result.data.booking?.status === 'CONFIRMED') {
                            setBookings(previous =>
                                previous.map(item =>
                                    item.id === booking.id
                                        ? { ...item, status: 'CONFIRMED' }
                                        : item
                                )
                            );

                            toast.success('Payment successful! Booking confirmed.');
                        } else {
                            toast(result.data.message || 'Payment verification completed.');
                        }
                    } catch (error) {
                        toast.error(
                            error.response?.data?.message ||
                            'Payment verification failed.'
                        );
                    }
                },

                modal: {
                    ondismiss: () => {
                        toast('Payment window closed.');
                    }
                }
            });

            rz.open();

        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                'Unable to retry payment.'
            );
        } finally {
            setPayingId(null);
        }
    }

    async function payLateExitFee(booking) {
        try {
            setLateExitPayingId(booking.id);

            const { data } = await api.post(
                `/bookings/${booking.id}/late-exit-payment`
            );

            if (!data.payment?.orderId || !window.Razorpay) {
                toast.error('Payment gateway is unavailable. Please try again.');
                return;
            }

            const rz = new window.Razorpay({
                key: data.keyId,
                order_id: data.payment.orderId,
                amount: data.payment.amount,
                currency: data.payment.currency || 'INR',
                name: 'ApnaParking',
                description: 'Late vehicle exit charge',

                handler: async response => {
                    try {
                        const result = await api.post('/payments/verify', response);

                        if (result.data.booking) {
                            setBookings(previous =>
                                previous.map(item =>
                                    item.id === booking.id
                                        ? { ...item, ...result.data.booking }
                                        : item
                                )
                            );
                        }

                        toast.success('Late exit payment successful!');
                    } catch (error) {
                        toast.error(
                            error.response?.data?.message ||
                            'Late exit payment verification failed.'
                        );
                    }
                },

                modal: {
                    ondismiss: () => {
                        toast('Payment window closed.');
                    }
                }
            });

            rz.open();

        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                'Unable to process late exit payment.'
            );
        } finally {
            setLateExitPayingId(null);
        }
    }

    async function cancel(id) {
        try {
            const { data } = await api.patch(`/bookings/${id}/cancel`);

            setBookings(previous =>
                previous.map(booking =>
                    booking.id === id
                        ? { ...booking, status: 'CANCELLED' }
                        : booking
                )
            );

            toast.success(data.message || 'Booking cancelled successfully.');
        } catch (error) {
            toast.error(
                error.response?.data?.message || 'Unable to cancel'
            );
        }
    }

    const safeBookings = Array.isArray(bookings) ? bookings : [];

    const upcomingBookings = safeBookings.filter(
        booking =>
            booking.status === 'CONFIRMED' &&
            booking.startTime &&
            new Date(booking.startTime) > new Date()
    );

    const cancelledBookings = safeBookings.filter(
        booking => booking.status === 'CANCELLED'
    );

    // Display only: list shown for the selected tab
    const visibleBookings =
        tab === 'upcoming'
            ? upcomingBookings
            : tab === 'cancelled'
                ? cancelledBookings
                : safeBookings;

    const tabs = [
        ['all', 'All', safeBookings.length],
        ['upcoming', 'Upcoming', upcomingBookings.length],
        ['cancelled', 'Cancelled', cancelledBookings.length]
    ];

    const firstName = user?.name?.split(' ')[0] || 'Driver';

    return (
        <main className="container py-10">

            {/* Welcome banner */}
            <DashboardHeader
                user={user}
                firstName={firstName}
                totalBookings={safeBookings.length}
                upcomingBookings={upcomingBookings.length}
            />

            {/* Bookings header + tabs */}
            <DashboardBookingsHeader
                tabs={tabs}
                tab={tab}
                setTab={setTab}
            />

            {!connected ? (
                <div className="relative mt-5 flex items-start gap-3.5 overflow-hidden rounded-3xl border border-rose-200/90 bg-gradient-to-br from-rose-50/90 to-red-50/60 p-6 text-sm text-slate-700 shadow-sm shadow-rose-950/[0.04]">
                    <div
                        aria-hidden="true"
                        className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-rose-600 to-amber-400"
                    />
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl border border-rose-200 bg-white text-rose-600 shadow-2xs">
                        <WifiOff size={18} />
                    </span>
                    <div>
                        <p className="font-extrabold text-slate-900">Bookings API unreachable</p>
                        <p className="mt-0.5 text-slate-600">
                            Unable to connect to the bookings API. Please check your connection and try again.
                        </p>
                    </div>
                </div>
            ) : safeBookings.length === 0 ? (
                <div className="relative mt-5 overflow-hidden rounded-3xl border-2 border-dashed border-slate-200 bg-gradient-to-b from-white to-slate-50/80 p-12 text-center shadow-2xs">
                    <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl border border-blue-100 bg-blue-50 text-brand shadow-2xs">
                        <MapPin size={28} />
                    </span>

                    <h3 className="mt-4 text-lg font-extrabold text-slate-900">
                        No bookings yet
                    </h3>

                    <p className="mt-1.5 text-sm text-slate-500">
                        Your confirmed reservations will appear here.
                    </p>
                </div>
            ) : visibleBookings.length === 0 ? (
                <div className="mt-5 rounded-3xl border-2 border-dashed border-slate-200 bg-slate-50/80 p-10 text-center">
                    <p className="font-extrabold text-slate-800">
                        Nothing in this tab
                    </p>

                    <button
                        type="button"
                        onClick={() => setTab('all')}
                        className="mt-3 inline-flex items-center justify-center rounded-xl border border-blue-200/80 bg-blue-50 px-4 py-2 text-sm font-extrabold text-brand transition-all hover:bg-brand hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 active:scale-95"
                    >
                        Show all bookings
                    </button>
                </div>
            ) : (
                <div className="mt-5 grid gap-3.5">
                    {visibleBookings.map(booking => (
                        <DashboardBookingCard
                            key={booking.id}
                            booking={booking}
                            statusStyles={statusStyles}
                            setSelectedBooking={setSelectedBooking}
                            payLateExitFee={payLateExitFee}
                            lateExitPayingId={lateExitPayingId}
                            retryPayment={retryPayment}
                            payingId={payingId}
                            cancel={cancel}
                        />
                    ))}
                </div>
            )}

            {selectedBooking && (
                <DashboardBookingDetails
                    booking={selectedBooking}
                    onClose={() => setSelectedBooking(null)}
                />
            )}
        </main>
    );
}