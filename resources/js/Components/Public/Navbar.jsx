import { useEffect, useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import {
    BriefcaseBusiness,
    CalendarDays,
    ChevronDown,
    Heart,
    Home,
    LayoutDashboard,
    LogOut,
    Menu,
    UserRound,
    X,
} from 'lucide-react';

export default function Navbar() {
    const { auth } = usePage().props;
    const { url } = usePage();

    const user = auth?.user ?? null;
    const businessRoles = auth?.business_roles ?? [];
    const isAdmin = user?.role === 'admin';
    const isProvider = !isAdmin && businessRoles.length > 0;
    const isHome = url === '/' || url?.startsWith('/?');

    const [mobileOpen, setMobileOpen] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        if (!isHome) {
            setScrolled(false);
            return;
        }

        const onScroll = () => setScrolled(window.scrollY > 40);
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, [isHome]);

    const transparent = isHome && !scrolled;

    const navLinks = [
        { name: 'Home', href: '/', icon: Home },
        { name: 'Locations', href: '/locations' },
        { name: 'Guides', href: '/guides' },
        { name: 'Accommodations', href: '/accommodations' },
        { name: 'Restaurants & Cafes', href: '/restaurants' },
        { name: 'Equipment', href: '/shop-items' },
        { name: 'Vehicles', href: '/vehicles' },
    ];

    const logout = () => {
        router.post('/logout', {}, {
            onSuccess: () => {
                setProfileOpen(false);
                setMobileOpen(false);
            },
        });
    };

    const navShell = isHome
        ? `fixed left-0 right-0 top-0 z-50 transition-all duration-300 ${transparent ? 'border-b border-white/10 bg-transparent text-white' : 'border-b border-slate-100 bg-white/95 text-slate-800 shadow-sm backdrop-blur-xl'}`
        : 'sticky top-0 z-50 border-b border-slate-100 bg-white/95 text-slate-800 shadow-sm backdrop-blur-xl';

    const navText = transparent
        ? 'text-white/80 hover:text-white'
        : 'text-slate-600 hover:text-orange-500';

    return (
        <nav className={navShell}>
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="flex h-20 items-center justify-between gap-6">
                    <Link href="/" className={`shrink-0 overflow-hidden rounded-xl ${transparent ? 'bg-black/10' : 'bg-slate-950'} px-2 py-1.5 ring-1 ${transparent ? 'ring-white/10' : 'ring-slate-900/10'}`}>
                        <img src="/images/Logo.jpg" alt="ATHARAMAN" className="h-11 w-auto" />
                    </Link>

                    <div className="hidden flex-1 items-center justify-center gap-7 lg:flex">
                        {navLinks.map(link => {
                            const active = link.href === '/' ? isHome : url?.startsWith(link.href);
                            return (
                                <Link
                                    key={link.name}
                                    href={link.href}
                                    className={`text-sm font-bold transition ${active ? (transparent ? 'text-orange-300' : 'text-orange-500') : navText}`}
                                >
                                    {link.name}
                                </Link>
                            );
                        })}
                    </div>

                    <div className="hidden items-center gap-3 lg:flex">
                        {!user ? (
                            <>
                                <Link href="/login" className={`text-sm font-bold transition ${navText}`}>Log in</Link>
                                <Link href="/register" className="rounded-xl bg-orange-500 px-4 py-2.5 text-sm font-black text-white shadow-lg shadow-orange-950/20 transition hover:bg-orange-600">Sign up</Link>
                            </>
                        ) : (
                            <div className="relative">
                                <button
                                    type="button"
                                    onClick={() => setProfileOpen(value => !value)}
                                    className={`flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-bold transition ${transparent ? 'bg-white/10 text-white hover:bg-white/15' : 'text-slate-800 hover:bg-slate-100'}`}
                                >
                                    <div className={`flex h-8 w-8 items-center justify-center rounded-full ${transparent ? 'bg-white/15 text-white' : 'bg-orange-50 text-orange-600'}`}>
                                        <UserRound size={17} />
                                    </div>
                                    <span className="max-w-40 truncate">{user.name}</span>
                                    <ChevronDown size={16} className={profileOpen ? 'rotate-180 transition' : 'transition'} />
                                </button>

                                {profileOpen && (
                                    <div className="absolute right-0 mt-3 w-64 overflow-hidden rounded-2xl border border-slate-100 bg-white py-2 text-slate-700 shadow-2xl">
                                        {isAdmin ? (
                                            <Link href="/admin" onClick={() => setProfileOpen(false)} className="flex items-center gap-3 px-4 py-3 text-sm font-semibold hover:bg-orange-50 hover:text-orange-700">
                                                <LayoutDashboard size={17} /> Admin Dashboard
                                            </Link>
                                        ) : (
                                            <>
                                                <Link href="/profile" onClick={() => setProfileOpen(false)} className="flex items-center gap-3 px-4 py-3 text-sm font-semibold hover:bg-orange-50 hover:text-orange-700">
                                                    <UserRound size={17} /> My Profile
                                                </Link>
                                                <Link href="/saved" onClick={() => setProfileOpen(false)} className="flex items-center gap-3 px-4 py-3 text-sm font-semibold hover:bg-orange-50 hover:text-orange-700">
                                                    <Heart size={17} /> Saved & Wishlist
                                                </Link>
                                                <Link href="/my-bookings" onClick={() => setProfileOpen(false)} className="flex items-center gap-3 px-4 py-3 text-sm font-semibold hover:bg-orange-50 hover:text-orange-700">
                                                    <CalendarDays size={17} /> My Guide Requests
                                                </Link>
                                                {isProvider && (
                                                    <Link href="/provider" onClick={() => setProfileOpen(false)} className="flex items-center gap-3 px-4 py-3 text-sm font-semibold hover:bg-orange-50 hover:text-orange-700">
                                                        <BriefcaseBusiness size={17} /> Provider Dashboard
                                                    </Link>
                                                )}
                                            </>
                                        )}
                                        <div className="my-1 border-t border-slate-100" />
                                        <button type="button" onClick={logout} className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm font-semibold text-red-600 hover:bg-red-50">
                                            <LogOut size={17} /> Logout
                                        </button>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    <button
                        type="button"
                        onClick={() => setMobileOpen(value => !value)}
                        className={`rounded-xl p-2 lg:hidden ${transparent ? 'text-white hover:bg-white/10' : 'text-slate-700 hover:bg-slate-100'}`}
                    >
                        {mobileOpen ? <X size={24} /> : <Menu size={24} />}
                    </button>
                </div>
            </div>

            {mobileOpen && (
                <div className="border-t border-slate-100 bg-white text-slate-700 shadow-xl lg:hidden">
                    <div className="space-y-1 px-4 py-4">
                        {navLinks.map(link => (
                            <Link key={link.name} href={link.href} onClick={() => setMobileOpen(false)} className="block rounded-xl px-3 py-2.5 font-semibold hover:bg-orange-50 hover:text-orange-700">
                                {link.name}
                            </Link>
                        ))}
                        <div className="my-3 border-t border-slate-100" />
                        {!user ? (
                            <div className="grid grid-cols-2 gap-2">
                                <Link href="/login" onClick={() => setMobileOpen(false)} className="rounded-xl border border-slate-200 px-3 py-2.5 text-center font-bold">Log in</Link>
                                <Link href="/register" onClick={() => setMobileOpen(false)} className="rounded-xl bg-orange-500 px-3 py-2.5 text-center font-bold text-white">Sign up</Link>
                            </div>
                        ) : isAdmin ? (
                            <>
                                <Link href="/admin" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-2.5 font-semibold hover:bg-orange-50"><LayoutDashboard size={17} /> Admin Dashboard</Link>
                                <button type="button" onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left font-semibold text-red-600 hover:bg-red-50"><LogOut size={17} /> Logout</button>
                            </>
                        ) : (
                            <>
                                <Link href="/profile" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-2.5 font-semibold hover:bg-orange-50"><UserRound size={17} /> My Profile</Link>
                                <Link href="/saved" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-2.5 font-semibold hover:bg-orange-50"><Heart size={17} /> Saved & Wishlist</Link>
                                <Link href="/my-bookings" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-2.5 font-semibold hover:bg-orange-50"><CalendarDays size={17} /> My Guide Requests</Link>
                                {isProvider && <Link href="/provider" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-2.5 font-semibold hover:bg-orange-50"><BriefcaseBusiness size={17} /> Provider Dashboard</Link>}
                                <button type="button" onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left font-semibold text-red-600 hover:bg-red-50"><LogOut size={17} /> Logout</button>
                            </>
                        )}
                    </div>
                </div>
            )}
        </nav>
    );
}
