import { Navigate } from 'react-router-dom';
import { Car } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

// Car driving to the parking sign
const driveCss = `
@keyframes ap-drive { from { left: 0; } to { left: calc(100% - 4.75rem); } }
.ap-car { left: 0; }
@media (prefers-reduced-motion: no-preference) {
    .ap-car { animation: ap-drive 1.6s ease-in-out infinite; }
}
`;

export default function ProtectedRoute({ children, roles }) {
    const { user, loading } = useAuth();

    // Waiting for auth check
    if (loading) {
        return (
            <div
                role="status"
                aria-live="polite"
                className="grid min-h-[60vh] place-items-center px-4"
            >
                <style>{driveCss}</style>

                <div className="relative w-full max-w-xs overflow-hidden rounded-3xl border border-slate-200/90 bg-white text-center shadow-xl shadow-blue-950/10">
                    {/* Subtle top accent strip */}
                    <div
                        aria-hidden="true"
                        className="h-1 w-full bg-gradient-to-r from-brand via-blue-600 to-cyan-400"
                    />

                    <div className="p-8">
                        <div aria-hidden="true" className="relative h-14">
                            <span className="absolute right-0 top-0 grid h-11 w-11 place-items-center rounded-xl border border-blue-400/25 bg-gradient-to-br from-brand to-cyan-500 text-2xl font-black text-white shadow-md shadow-blue-600/25">
                                P
                            </span>

                            <span className="ap-car absolute bottom-0.5 grid h-10 w-10 place-items-center rounded-xl border border-blue-200/80 bg-blue-50 text-brand shadow-sm">
                                <Car size={22} />
                            </span>
                        </div>

                        {/* Road */}
                        <div
                            aria-hidden="true"
                            className="mt-1 rounded-full bg-navy px-2 py-1.5 shadow-inner"
                        >
                            <div className="border-t-2 border-dashed border-amber-300/85" />
                        </div>

                        <p className="mt-6 text-lg font-extrabold tracking-tight text-slate-900">
                            Loading your space...
                        </p>

                        <p className="mt-1 text-xs font-semibold text-slate-500">
                            Checking your account
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    // Not logged in
    if (!user) {
        return <Navigate to="/login" replace />;
    }

    // Logged in but role not allowed
    if (roles && !roles.includes(user.role)) {
        return <Navigate to="/dashboard" replace />;
    }

    return children;
}