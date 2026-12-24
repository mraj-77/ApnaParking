import { useEffect, useState } from 'react';
import {
    Users,
    MapPin,
    CarFront,
    IndianRupee,
    AlertCircle
} from 'lucide-react';

import api from '../services/api';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

import OrderManagement from '../components/admin/OrderManagement';
import RefundManagement from '../components/admin/RefundManagement';
import UsersManagement from '../components/admin/UsersManagement';
import ParkingApprovals from '../components/admin/ParkingApprovals';
import ReportsManagement from '../components/admin/ReportsManagement';
import ProviderManagement from '../components/admin/ProviderManagement';
import DashboardMetrics from '../components/admin/DashboardMetrics';
import ParkingUtilization from '../components/admin/ParkingUtilization';
import AdminHeader from '../components/admin/AdminHeader';
import AdminNavigation from '../components/admin/AdminNavigation';

const panel = 'relative overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-5 shadow-sm shadow-slate-900/[0.04] sm:p-6';

export default function Admin() {
    const { user } = useAuth();

    const [data, setData] = useState(null);
    const [parkings, setParkings] = useState([]);
    const [providers, setProviders] = useState([]);
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);

    // Users and orders management
    const [users, setUsers] = useState([]);
    const [orders, setOrders] = useState([]);
    const [selectedUser, setSelectedUser] = useState(null);
    const [activeSection, setActiveSection] = useState(null);
    const [loadingUsers, setLoadingUsers] = useState(false);
    const [loadingOrders, setLoadingOrders] = useState(false);

    // Refund management
    const [refunds, setRefunds] = useState([]);
    const [loadingRefunds, setLoadingRefunds] = useState(false);
    const [processingRefundId, setProcessingRefundId] = useState(null);

    const [loadingUserDetails, setLoadingUserDetails] = useState(false);
    const [deletingUserId, setDeletingUserId] = useState(null);

    // Load admin dashboard data
    async function load() {
        try {
            const [a, b, c] = await Promise.all([
                api.get('/admin/overview'),
                api.get('/admin/parkings'),
                api.get('/admin/providers')
            ]);

            setData(a.data);
            setReports(a.data.reports || []);
            setParkings(b.data.parkings || []);
            setProviders(c.data.providers || []);
        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                'Unable to load admin data',
                { id: 'load-error' }
            );
        } finally {
            setLoading(false);
        }
    }

    // Auto-refresh dashboard
    useEffect(() => {
        const id = setInterval(() => {
            if (!document.hidden) load();
        }, 5000);

        return () => clearInterval(id);
    }, []);

    useEffect(() => {
        load();
    }, []);

    // Load registered users
    async function openUsers() {
        setActiveSection('users');
        setSelectedUser(null);
        setLoadingUsers(true);

        try {
            const response = await api.get('/admin/users');
            setUsers(response.data.users || []);
        } catch (error) {
            toast.error(
                error.response?.data?.message || 'Unable to load users'
            );
        } finally {
            setLoadingUsers(false);
        }
    }

    // Load individual user details
    async function openUserDetails(userId) {
        setLoadingUserDetails(true);
        setSelectedUser(null);

        try {
            const response = await api.get(`/admin/users/${userId}`);
            setSelectedUser(response.data.user);
        } catch (error) {
            toast.error(
                error.response?.data?.message || 'Unable to load user details'
            );
        } finally {
            setLoadingUserDetails(false);
        }
    }

    // Delete user
    async function removeUser(user) {
        const confirmed = window.confirm(
            `Are you sure you want to delete ${user.name} (${user.email})? This action cannot be undone.`
        );

        if (!confirmed) return;

        setDeletingUserId(user.id);

        try {
            const response = await api.delete(`/admin/users/${user.id}`);

            toast.success(
                response.data.message || 'User deleted successfully.'
            );

            setUsers(current =>
                current.filter(item => item.id !== user.id)
            );

            if (selectedUser?.id === user.id) {
                setSelectedUser(null);
            }

            load();
        } catch (error) {
            toast.error(
                error.response?.data?.message || 'Unable to delete user.'
            );
        } finally {
            setDeletingUserId(null);
        }
    }

    // Load all orders and payments
    async function openOrders() {
        setActiveSection('orders');
        setSelectedUser(null);
        setLoadingOrders(true);

        try {
            const response = await api.get('/admin/orders');
            setOrders(response.data.orders || []);
        } catch (error) {
            toast.error(
                error.response?.data?.message || 'Unable to load orders'
            );
        } finally {
            setLoadingOrders(false);
        }
    }

    // Load refund requests
    async function openRefunds() {
        setActiveSection('refunds');
        setSelectedUser(null);
        setLoadingRefunds(true);

        try {
            const response = await api.get('/admin/refunds');
            setRefunds(response.data.refunds || []);
        } catch (error) {
            toast.error(
                error.response?.data?.message || 'Unable to load refund requests'
            );
        } finally {
            setLoadingRefunds(false);
        }
    }

    // Process refund
    async function processRefund(refund) {
        const confirmed = window.confirm(
            `Process refund of ₹${Number(refund.amount).toFixed(2)} for this booking?`
        );

        if (!confirmed) return;

        setProcessingRefundId(refund.id);

        try {
            const response = await api.post(
                `/admin/refunds/${refund.id}/process`
            );

            toast.success(
                response.data.message || 'Refund request processed.'
            );

            await openRefunds();
        } catch (error) {
            toast.error(
                error.response?.data?.message || 'Unable to process refund.'
            );

            await openRefunds();
        } finally {
            setProcessingRefundId(null);
        }
    }

    // Approve or reject parking
    async function approveParking(parking, status) {
        try {
            await api.patch(`/admin/parkings/${parking.id}`, {
                status,
                verified: status === 'APPROVED'
            });

            toast.success(`Parking ${status.toLowerCase()}`);
            load();
        } catch (error) {
            toast.error(
                error.response?.data?.message || 'Parking update failed'
            );
        }
    }

    // Approve or reject provider
    async function approveProvider(provider, approved) {
        try {
            await api.patch(`/admin/providers/${provider.id}`, {
                approved
            });

            toast.success(
                approved
                    ? 'Provider approved successfully'
                    : 'Provider approval rejected'
            );

            load();
        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                'Provider update failed'
            );
        }
    }

    // Resend provider approval email
    async function resendApprovalEmail(provider) {
        try {
            const response = await api.post(
                `/admin/providers/${provider.id}/resend-email`
            );

            toast.success(
                response.data.message || 'Approval email sent successfully!'
            );
        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                'Could not resend approval email'
            );
        }
    }

    // Update report status
    async function reportStatus(report, status) {
        try {
            await api.patch(`/admin/reports/${report.id}`, {
                status
            });

            toast.success('Report status updated');
            load();
        } catch (error) {
            toast.error('Could not update report');
        }
    }

    // Dashboard loading state
    if (loading) {
        return (
            <main className="container py-10" aria-label="Loading dashboard">
                <div className="h-44 rounded-3xl border border-blue-200/50 bg-gradient-to-br from-slate-100 via-blue-50/70 to-slate-100 animate-pulse motion-reduce:animate-none" />

                <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {[0, 1, 2, 3].map(i => (
                        <div
                            key={i}
                            className="h-32 rounded-3xl border border-slate-200/80 bg-slate-100/90 animate-pulse motion-reduce:animate-none"
                        />
                    ))}
                </div>
            </main>
        );
    }

    const s = data?.stats;

    // Dashboard metrics
    const metrics = [
        [Users, 'Registered users', s?.users ?? 0, openUsers],
        [MapPin, 'Parking locations', s?.parkings ?? 0, null],
        [CarFront, 'Total slots', s?.slots ?? 0, null],
        [IndianRupee, 'Captured revenue', `₹${s?.revenue ?? 0}`, null]
    ];

    // Pending approvals
    const pendingProviders = providers.filter(p => !p.approved).length;
    const pendingParkings = parkings.filter(
        p => p.status === 'PENDING'
    ).length;

    // Navigation links
    const navLinks = [
        ['overview', 'Overview'],
        ['providers', 'Providers'],
        ['parkings', 'Parkings'],
        ['reports', 'Reports']
    ];

    return (
        <main className="container py-10">

            {/* Admin header */}
            <AdminHeader
                user={user}
                data={data}
                pendingProviders={pendingProviders}
                pendingParkings={pendingParkings}
            />

            {!data ? (
                <div className={`${panel} mt-8 flex items-center gap-3 text-sm font-bold text-slate-600`}>
                    <div
                        aria-hidden="true"
                        className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-brand via-blue-600 to-cyan-400"
                    />
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-amber-50 text-amber-700">
                        <AlertCircle size={18} />
                    </span>
                    <span>Dashboard data unavailable.</span>
                </div>
            ) : (
                <>
                    {/* Section navigation */}
                    <AdminNavigation navLinks={navLinks} />

                    {/* Dashboard metrics */}
                    <DashboardMetrics
                        metrics={metrics}
                        activeSection={activeSection}
                    />

                    {/* Users management */}
                    {activeSection === 'users' && (
                        <UsersManagement
                            users={users}
                            loadingUsers={loadingUsers}
                            openUserDetails={openUserDetails}
                            removeUser={removeUser}
                            deletingUserId={deletingUserId}
                            loadingUserDetails={loadingUserDetails}
                            selectedUser={selectedUser}
                            setSelectedUser={setSelectedUser}
                            closeUsers={() => {
                                setActiveSection(null);
                                setSelectedUser(null);
                            }}
                        />
                    )}

                    {/* Order management */}
                    {activeSection === 'orders' && (
                        <OrderManagement
                            orders={orders}
                            loadingOrders={loadingOrders}
                            openOrders={openOrders}
                            closeOrders={() => setActiveSection(null)}
                        />
                    )}

                    {/* Refund management */}
                    {activeSection === 'refunds' && (
                        <RefundManagement
                            refunds={refunds}
                            loadingRefunds={loadingRefunds}
                            processingRefundId={processingRefundId}
                            processRefund={processRefund}
                            openRefunds={openRefunds}
                        />
                    )}

                    {/* Parking utilization */}
                    <ParkingUtilization
                        s={s}
                        panel={panel}
                        openOrders={openOrders}
                        openRefunds={openRefunds}
                    />

                    {/* Provider approvals */}
                    <ProviderManagement
                        providers={providers}
                        approveProvider={approveProvider}
                        resendApprovalEmail={resendApprovalEmail}
                    />

                    {/* Parking approvals */}
                    <ParkingApprovals
                        parkings={parkings}
                        approveParking={approveParking}
                        load={load}
                    />

                    {/* User reports */}
                    <ReportsManagement
                        reports={reports}
                        reportStatus={reportStatus}
                    />
                </>
            )}
        </main>
    );
}