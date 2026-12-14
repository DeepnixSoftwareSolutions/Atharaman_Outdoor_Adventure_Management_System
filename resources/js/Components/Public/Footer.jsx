import { Link } from '@inertiajs/react';
import { ArrowUpRight, Compass, Mail, MapPin } from 'lucide-react';

const links = [
    ['Home', '/'],
    ['Locations', '/locations'],
    ['Guides', '/guides'],
    ['Accommodations', '/accommodations'],
    ['Restaurants & Cafes', '/restaurants'],
    ['Equipment', '/shop-items'],
    ['Vehicles', '/vehicles'],
];

export default function Footer() {
    return (
        <footer className="bg-[#07101f] text-slate-300">
            <div className="mx-auto max-w-7xl px-6 py-16 lg:px-8">
                <div className="grid gap-12 lg:grid-cols-[1.4fr_0.8fr_0.8fr]">
                    <div className="max-w-xl">
                        <Link href="/" className="inline-flex items-center rounded-xl bg-white/5 p-2 ring-1 ring-white/10">
                            <img src="/images/Logo.jpg" alt="ATHARAMAN" className="h-14 w-auto" />
                        </Link>
                        <p className="mt-6 max-w-lg text-sm leading-7 text-slate-400">
                            A Sri Lankan travel discovery platform connecting memorable destinations with the local stays, guides, vehicles and equipment that help you experience them.
                        </p>
                        <div className="mt-6 flex items-center gap-2 text-xs font-black uppercase tracking-[0.18em] text-orange-400">
                            <Compass size={15} />
                            Find your own way
                        </div>
                    </div>

                    <div>
                        <p className="text-xs font-black uppercase tracking-[0.2em] text-white">Explore</p>
                        <div className="mt-5 grid grid-cols-2 gap-x-5 gap-y-3 lg:grid-cols-1">
                            {links.map(([label, href]) => (
                                <Link key={href} href={href} className="group inline-flex items-center gap-1 text-sm text-slate-400 transition hover:text-white">
                                    {label}
                                    <ArrowUpRight size={13} className="opacity-0 transition group-hover:opacity-100" />
                                </Link>
                            ))}
                        </div>
                    </div>

                    <div>
                        <p className="text-xs font-black uppercase tracking-[0.2em] text-white">ATHARAMAN</p>
                        <div className="mt-5 space-y-4 text-sm text-slate-400">
                            <p className="flex items-start gap-3"><MapPin size={16} className="mt-0.5 shrink-0 text-orange-400" />Sri Lanka</p>
                            <p className="flex items-start gap-3"><Mail size={16} className="mt-0.5 shrink-0 text-orange-400" />support@atharaman.com</p>
                            <a href="/#about" className="inline-block transition hover:text-white">Our story</a>
                        </div>
                    </div>
                </div>

                <div className="mt-14 flex flex-col gap-3 border-t border-white/10 pt-7 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
                    <p>© {new Date().getFullYear()} ATHARAMAN. All rights reserved.</p>
                    <p>Built in Sri Lanka for travellers who want to explore beyond the obvious.</p>
                </div>
            </div>
        </footer>
    );
}
