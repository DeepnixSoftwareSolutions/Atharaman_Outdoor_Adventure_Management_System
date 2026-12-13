import { Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';

export default function GuestLayout({
    children,
    glass = false,
}) {
    return (
        <div className="relative min-h-screen overflow-hidden bg-slate-950 font-sans">
            <img
                src="/images/Wangedigala_1.jpg"
                alt="Sri Lankan mountain landscape"
                className="absolute inset-0 h-full w-full object-cover"
            />

            <div className="absolute inset-0 bg-slate-950/55" />
            <div className="absolute inset-0 bg-gradient-to-b from-slate-950/35 via-transparent to-slate-950/75" />

            <header className="absolute inset-x-0 top-0 z-20 flex items-center justify-between px-5 py-5 sm:px-8 lg:px-12">
                <Link
                    href="/"
                    className="flex items-center gap-3"
                >
                    <img
                        src="/images/Logo.jpg"
                        alt="ATHARAMAN"
                        className="h-11 w-11 rounded-xl object-cover shadow-xl"
                    />

                    <span className="hidden text-sm font-black tracking-[0.08em] text-white sm:block">
                        ATHARAMAN
                    </span>
                </Link>

                <Link
                    href="/"
                    className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/15 px-4 py-2 text-xs font-bold text-white/80 backdrop-blur-md transition hover:bg-white/10 hover:text-white"
                >
                    <ArrowLeft size={15} />
                    Home
                </Link>
            </header>

            <main className="relative z-10 flex min-h-screen items-center justify-center px-5 pb-8 pt-24 sm:px-8">
                <div
                    className={
                        glass
                            ? 'w-full max-w-[450px] rounded-[2rem] border border-white/20 bg-slate-950/35 p-6 shadow-2xl shadow-black/30 backdrop-blur-2xl sm:p-8'
                            : 'w-full max-w-[450px] rounded-[2rem] border border-white/70 bg-white/90 p-6 shadow-2xl shadow-black/20 backdrop-blur-xl sm:p-8'
                    }
                >
                    {children}
                </div>
            </main>
        </div>
    );
}
