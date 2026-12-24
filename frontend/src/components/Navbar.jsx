import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';

import {
    Menu,
    X,
    LogOut,
    LayoutDashboard,
    ChevronRight,
    Compass,
    Route,
    Sparkles,
    LifeBuoy,
} from 'lucide-react';

import { useAuth } from '../context/AuthContext';

const focusRing =
    'focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2';

const anchors = [
    { href: '/#how', label: 'How It Works', Icon: Route },
    { href: '/#features', label: 'Why ApnaParking', Icon: Sparkles },
];

const desktopItem = `flex items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition-all duration-200 ${focusRing}`;
const desktopIdle =
    'text-slate-600 hover:bg-white hover:text-brand hover:shadow-sm hover:shadow-blue-950/5';

const mobileItem = `flex items-center gap-3 rounded-xl px-3 py-3 font-semibold transition-all duration-150 active:scale-[.98] ${focusRing}`;

// Icon box + label + arrow, used by every mobile menu row
function MobileRow({ Icon, label, active }) {
    return (
        <>
            <span
                className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl border transition-colors ${active
                    ? 'border-brand bg-brand text-white shadow-sm shadow-blue-600/25'
                    : 'border-slate-200/70 bg-slate-50 text-brand'
                    }`}
            >
                <Icon size={18} />
            </span>
            <span className="flex-1 text-left">{label}</span>
            <ChevronRight
                size={17}
                className={active ? 'text-brand' : 'text-slate-300'}
            />
        </>
    );
}

export default function Navbar() {
    // Mobile menu state
    const [open, setOpen] = useState(false);

    // Only for styling: bar compacts a little after scrolling
    const [scrolled, setScrolled] = useState(false);

    // Authentication details
    const { user, logout } = useAuth();

    const navigate = useNavigate();

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 8);
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    // Desktop pill link styling (active page gets a solid pill)
    const navLinkClass = ({ isActive }) =>
        `${desktopItem} ${isActive
            ? 'bg-navy text-white shadow-sm shadow-slate-900/20'
            : desktopIdle
        }`;

    const mobileLinkClass = ({ isActive }) =>
        `${mobileItem} ${isActive
            ? 'bg-blue-50/90 text-brand ring-1 ring-blue-200/70'
            : 'text-slate-700 hover:bg-slate-50'
        }`;

    // Navigate according to user role
    function goToDashboard() {
        if (user.role === 'ADMIN') {
            navigate('/admin');
        } else if (user.role === 'PROVIDER') {
            navigate('/provider');
        } else {
            navigate('/dashboard');
        }

        setOpen(false);
    }

    // Logout user
    function handleLogout() {
        logout();
        setOpen(false);
        navigate('/');
    }

    // Close mobile menu
    function closeMenu() {
        setOpen(false);
    }

    return (
        <header className="sticky top-0 z-50 px-3 pt-3 sm:px-5">
            {/* Floating Navbar Shell */}
            <div
                className={`mx-auto max-w-7xl overflow-hidden rounded-2xl border bg-white/92 backdrop-blur-xl transition-all duration-300 ${scrolled
                    ? 'border-slate-200/90 shadow-xl shadow-slate-900/[0.08] ring-1 ring-blue-950/[0.03]'
                    : 'border-slate-200/60 shadow-md shadow-slate-900/[0.04]'
                    }`}
            >
                {/* Main Bar */}
                <div
                    className={`flex items-center justify-between gap-3 px-4 transition-all duration-300 sm:px-5 ${scrolled ? 'h-[64px]' : 'h-[72px]'
                        }`}
                >
                    {/* Logo */}
                    <Link
                        to="/"
                        onClick={closeMenu}
                        className={`group flex shrink-0 items-center gap-3 rounded-xl py-1 pr-1 ${focusRing}`}
                    >
                        <span className="grid h-11 w-11 place-items-center rounded-xl border border-blue-100 bg-gradient-to-br from-blue-50/80 to-white shadow-inner transition-transform duration-200 group-hover:scale-105">
                            <img
                                src="/logo.png"
                                alt=""
                                className="h-9 w-9 object-contain"
                            />
                        </span>

                        <span className="text-xl font-extrabold leading-none tracking-tight text-slate-900">
                            Apna
                            <span className="bg-gradient-to-r from-brand to-blue-600 bg-clip-text text-transparent">
                                Parking
                            </span>

                            <small className="mt-1 hidden text-[9px] font-bold tracking-[.18em] text-slate-400 sm:block">
                                PARK SMART. MOVE FREELY.
                            </small>
                        </span>
                    </Link>

                    {/* Desktop Navigation */}
                    <nav
                        aria-label="Primary"
                        className="hidden items-center gap-1 rounded-full border border-slate-200/70 bg-slate-100/85 p-1 lg:flex"
                    >
                        <NavLink to="/explore" className={navLinkClass}>
                            <Compass size={16} />
                            Explore Parking
                        </NavLink>

                        {anchors.map(({ href, label, Icon }) => (
                            <a
                                key={href}
                                href={href}
                                className={`${desktopItem} ${desktopIdle}`}
                            >
                                <Icon size={16} className="hidden xl:block" />
                                {label}
                            </a>
                        ))}

                        {user && (
                            <NavLink to="/support" className={navLinkClass}>
                                <LifeBuoy size={16} />
                                Support
                            </NavLink>
                        )}
                    </nav>

                    {/* Desktop Authentication */}
                    <div className="hidden shrink-0 items-center gap-2 lg:flex">
                        {user ? (
                            <>
                                {/* User chip */}
                                <Link
                                    to="/profile"
                                    title="My Profile"
                                    className={`group flex items-center gap-2 rounded-full border border-slate-200/90 bg-white py-1 pl-1 pr-3.5 shadow-sm shadow-slate-900/[0.03] transition-all duration-200 hover:border-brand/50 hover:bg-blue-50/40 ${focusRing}`}
                                >
                                    <span className="relative">
                                        {user.profilePhoto ? (
                                            <img
                                                src={user.profilePhoto}
                                                alt="Profile"
                                                className="h-8 w-8 rounded-full object-cover ring-1 ring-slate-200"
                                            />
                                        ) : (
                                            <span className="grid h-8 w-8 place-items-center rounded-full bg-gradient-to-br from-brand to-blue-700 text-sm font-bold text-white">
                                                {(
                                                    user.name ||
                                                    user.email ||
                                                    user.role ||
                                                    'U'
                                                )
                                                    .trim()
                                                    .charAt(0)
                                                    .toUpperCase()}
                                            </span>
                                        )}
                                        <span
                                            aria-hidden="true"
                                            className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500"
                                        />
                                    </span>

                                    <span className="text-xs font-bold capitalize text-slate-700 group-hover:text-brand">
                                        {String(user.role || 'user').toLowerCase()}
                                    </span>
                                </Link>

                                <button
                                    onClick={goToDashboard}
                                    className="btn btn-primary rounded-xl !py-2.5 shadow-md shadow-blue-600/20 transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-blue-600/25"
                                >
                                    <LayoutDashboard size={17} />
                                    Dashboard
                                </button>

                                <button
                                    onClick={handleLogout}
                                    title="Logout"
                                    aria-label="Logout"
                                    className={`grid h-10 w-10 place-items-center rounded-xl border border-transparent text-slate-500 transition-all duration-200 hover:border-rose-200/80 hover:bg-rose-50 hover:text-rose-600 ${focusRing}`}
                                >
                                    <LogOut size={19} />
                                </button>
                            </>
                        ) : (
                            <>
                                <Link
                                    to="/login"
                                    className={`${desktopItem} text-slate-700 hover:bg-slate-100 hover:text-brand`}
                                >
                                    Log in
                                </Link>

                                <Link
                                    to="/register"
                                    className="btn btn-primary rounded-xl !py-2.5 shadow-md shadow-blue-600/20 transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-blue-600/25"
                                >
                                    Get Started
                                    <ChevronRight size={17} />
                                </Link>
                            </>
                        )}
                    </div>

                    {/* Mobile Menu Button */}
                    <button
                        className={`flex h-11 items-center gap-2 rounded-xl border px-3.5 text-sm font-bold transition-all duration-200 lg:hidden ${focusRing} ${open
                            ? 'border-navy bg-navy text-white shadow-md shadow-slate-900/20'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                            }`}
                        onClick={() => setOpen(!open)}
                        aria-label="Toggle navigation menu"
                        aria-expanded={open}
                    >
                        {open ? <X size={20} /> : <Menu size={20} />}
                        {open ? 'Close' : 'Menu'}
                    </button>
                </div>

                {/* Mobile Navigation */}
                {open && (
                    <div className="max-h-[calc(100vh-7rem)] overflow-y-auto border-t-4 border-dashed border-amber-400 bg-gradient-to-b from-white to-slate-50/70 px-4 pb-5 pt-3.5 lg:hidden">
                        <div className="grid gap-1.5">
                            <NavLink
                                to="/explore"
                                onClick={closeMenu}
                                className={mobileLinkClass}
                            >
                                {({ isActive }) => (
                                    <MobileRow
                                        Icon={Compass}
                                        label="Explore Parking"
                                        active={isActive}
                                    />
                                )}
                            </NavLink>

                            {anchors.map(({ href, label, Icon }) => (
                                <a
                                    key={href}
                                    href={href}
                                    onClick={closeMenu}
                                    className={`${mobileItem} text-slate-700 hover:bg-white hover:shadow-sm`}
                                >
                                    <MobileRow Icon={Icon} label={label} />
                                </a>
                            ))}

                            {user && (
                                <NavLink
                                    to="/support"
                                    onClick={closeMenu}
                                    className={mobileLinkClass}
                                >
                                    {({ isActive }) => (
                                        <MobileRow
                                            Icon={LifeBuoy}
                                            label="Support"
                                            active={isActive}
                                        />
                                    )}
                                </NavLink>
                            )}
                        </div>

                        <div className="mt-4 grid gap-2.5 border-t border-slate-200/70 pt-4">
                            {user ? (
                                <>
                                    <Link
                                        to="/profile"
                                        onClick={closeMenu}
                                        className={`flex items-center gap-3 rounded-xl border border-slate-200/90 bg-white px-3 py-3 font-semibold text-slate-700 shadow-sm shadow-slate-900/[0.02] transition-colors hover:border-brand/40 hover:bg-blue-50/40 ${focusRing}`}
                                    >
                                        {user.profilePhoto ? (
                                            <img
                                                src={user.profilePhoto}
                                                alt="Profile"
                                                className="h-10 w-10 rounded-full object-cover ring-1 ring-slate-200"
                                            />
                                        ) : (
                                            <span className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-brand to-blue-700 font-bold text-white">
                                                {(
                                                    user.name ||
                                                    user.email ||
                                                    'U'
                                                )
                                                    .trim()
                                                    .charAt(0)
                                                    .toUpperCase()}
                                            </span>
                                        )}

                                        <span className="flex-1 text-left">
                                            My Profile
                                        </span>
                                        <ChevronRight
                                            size={17}
                                            className="text-slate-300"
                                        />
                                    </Link>

                                    <button
                                        onClick={goToDashboard}
                                        className="btn btn-primary rounded-xl justify-center shadow-md shadow-blue-600/20"
                                    >
                                        <LayoutDashboard size={19} />
                                        Dashboard
                                    </button>

                                    <button
                                        onClick={handleLogout}
                                        className={`flex items-center justify-center gap-2 rounded-xl border border-rose-200/80 bg-rose-50/80 py-3 font-semibold text-rose-600 transition-colors hover:bg-rose-100/80 ${focusRing}`}
                                    >
                                        <LogOut size={19} />
                                        Log out
                                    </button>
                                </>
                            ) : (
                                <>
                                    <Link
                                        to="/login"
                                        onClick={closeMenu}
                                        className={`rounded-xl border border-slate-200 bg-white py-3 text-center font-semibold text-slate-700 transition-colors hover:bg-slate-50 ${focusRing}`}
                                    >
                                        Log in
                                    </Link>

                                    <Link
                                        to="/register"
                                        onClick={closeMenu}
                                        className="btn btn-primary rounded-xl justify-center shadow-md shadow-blue-600/20"
                                    >
                                        Create Account
                                        <ChevronRight size={17} />
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </header>
    );
}