import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { ArrowLeft, Compass, MapPinOff } from 'lucide-react';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Explore from './pages/Explore';
import Auth from './pages/Auth';
import ParkingDetail from './pages/ParkingDetail';
import Dashboard from './pages/Dashboard';
import Admin from './pages/Admin';
import Provider from './pages/Provider';
import Otp from './pages/Otp';
import Guide from './pages/Guide';
import Chatbot from './components/Chatbot';
import Support from './pages/Support';
import Profile from './pages/Profile';

function NotFound() {
    return (
        <main className="container flex flex-1 items-center justify-center py-20">
            <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-8 text-center shadow-xl shadow-blue-950/[0.06] sm:p-10">
                <div
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-brand via-blue-600 to-cyan-400"
                />

                <span className="inline-flex rounded-full border border-blue-200/80 bg-blue-50 px-3 py-1 text-[11px] font-extrabold tracking-[0.14em] text-brand tabular-nums">
                    ERROR 404
                </span>

                <span className="mx-auto mt-5 grid h-16 w-16 place-items-center rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 to-cyan-50 text-brand">
                    <MapPinOff size={30} />
                </span>

                <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-navy">
                    Page not found
                </h1>
                <p className="mt-2 text-sm leading-relaxed text-slate-500">
                    The link you followed may be broken or this parking route no longer exists.
                </p>

                <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                    <Link
                        to="/"
                        className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-brand to-cyan-500 px-5 py-3 text-sm font-extrabold text-white shadow-md shadow-blue-600/20 transition hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                    >
                        <ArrowLeft size={16} />
                        Go home
                    </Link>
                    <Link
                        to="/explore"
                        className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700 transition hover:border-brand/50 hover:text-brand focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                    >
                        <Compass size={16} />
                        Explore parking
                    </Link>
                </div>
            </div>
        </main>
    );
}

function Shell() {
    return (
        <div className="flex min-h-screen flex-col bg-slate-50">
            <Navbar />
            <div className="flex flex-1 flex-col">
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/explore" element={<Explore />} />
                    <Route path="/parking/:code" element={<ParkingDetail />} />
                    <Route path="/login" element={<Auth />} />
                    <Route path="/register" element={<Auth mode="register" />} />
                    <Route path="/verify-otp" element={<Otp />} />
                    <Route path="/support" element={<ProtectedRoute roles={['DRIVER', 'PROVIDER', 'ADMIN']}><Support /></ProtectedRoute>} />
                    <Route
                        path="/profile"
                        element={
                            <ProtectedRoute roles={['DRIVER', 'PROVIDER', 'ADMIN']}>
                                <Profile />
                            </ProtectedRoute>
                        }
                    />
                    <Route path="/guide" element={<Guide />} />
                    <Route path="/forgot-password" element={<Otp reset />} />

                    <Route
                        path="/dashboard"
                        element={
                            <ProtectedRoute roles={['DRIVER']}>
                                <Dashboard />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/admin"
                        element={
                            <ProtectedRoute roles={['ADMIN']}>
                                <Admin />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/provider"
                        element={
                            <ProtectedRoute roles={['PROVIDER']}>
                                <Provider />
                            </ProtectedRoute>
                        }
                    />

                    <Route path="*" element={<NotFound />} />
                </Routes>
            </div>
            <Footer />
            <Chatbot />
        </div>
    );
}

export default function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <Shell />
                <Toaster
                    position="top-right"
                    toastOptions={{
                        duration: 3500,
                        style: {
                            borderRadius: '14px',
                            background: '#0B172A',
                            color: '#F8FAFC',
                            border: '1px solid rgba(56, 189, 248, 0.25)',
                            fontSize: '13px',
                            fontWeight: 600
                        },
                        success: {
                            iconTheme: { primary: '#34D399', secondary: '#0B172A' }
                        },
                        error: {
                            iconTheme: { primary: '#FBBF24', secondary: '#0B172A' }
                        }
                    }}
                />
            </AuthProvider>
        </BrowserRouter>
    );
}