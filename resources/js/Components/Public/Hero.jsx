import { Link } from '@inertiajs/react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { useEffect, useState } from 'react';

const heroImages = [
    'https://images.pexels.com/photos/36496005/pexels-photo-36496005.jpeg?auto=compress&cs=tinysrgb&w=2000',
    'https://images.pexels.com/photos/38497079/pexels-photo-38497079.jpeg?auto=compress&cs=tinysrgb&w=2000',
    'https://images.pexels.com/photos/15317338/pexels-photo-15317338.jpeg?auto=compress&cs=tinysrgb&w=2000',
    'https://images.pexels.com/photos/5042817/pexels-photo-5042817.jpeg?auto=compress&cs=tinysrgb&w=2000',
    'https://images.pexels.com/photos/32398182/pexels-photo-32398182.jpeg?auto=compress&cs=tinysrgb&w=2000',
    'https://images.pexels.com/photos/36846999/pexels-photo-36846999.jpeg?auto=compress&cs=tinysrgb&w=2000',
    'https://images.pexels.com/photos/19287633/pexels-photo-19287633.jpeg?auto=compress&cs=tinysrgb&w=2000',
    'https://images.pexels.com/photos/2440296/pexels-photo-2440296.jpeg?auto=compress&cs=tinysrgb&w=2000',
];

export default function Hero() {
    const [activeImage, setActiveImage] = useState(0);

    useEffect(() => {
        const timer = window.setInterval(() => {
            setActiveImage(current => (current + 1) % heroImages.length);
        }, 6500);

        return () => window.clearInterval(timer);
    }, []);

    return (
        <section className="relative flex min-h-[92vh] items-center overflow-hidden bg-slate-950">
            <div className="absolute inset-0">
                <AnimatePresence mode="wait">
                    <motion.img
                        key={activeImage}
                        src={heroImages[activeImage]}
                        alt="Sri Lankan travel landscape"
                        initial={{ opacity: 0, scale: 1.04 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 1.2 }}
                        className="absolute inset-0 h-full w-full object-cover"
                    />
                </AnimatePresence>

                <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/58 to-slate-950/20" />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-slate-950/25" />
            </div>

            <div className="relative z-10 mx-auto w-full max-w-7xl px-6 pb-20 pt-32 lg:px-8">
                <motion.div
                    initial={{ opacity: 0, y: 28 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7 }}
                    className="max-w-4xl"
                >
                    <p className="text-xs font-black uppercase tracking-[0.42em] text-orange-400">
                        Experience Sri Lanka Differently
                    </p>

                    <h1 className="mt-6 text-6xl font-black leading-[0.95] tracking-[-0.045em] text-white sm:text-7xl lg:text-[6.7rem]">
                        Wander the island... Discover your path...
                    </h1>

                    <p className="mt-7 max-w-2xl text-lg font-medium leading-8 text-white/75 md:text-xl">
                        Discover remarkable places across Sri Lanka and connect with the stays, local experts, transport and equipment that make each journey possible.
                    </p>

                    <Link
                        href="/locations"
                        className="mt-10 inline-flex items-center gap-3 rounded-2xl bg-orange-500 px-7 py-4 text-sm font-black uppercase tracking-[0.12em] text-white shadow-2xl shadow-orange-950/30 transition hover:-translate-y-0.5 hover:bg-orange-600"
                    >
                        Explore Locations
                        <ArrowRight size={18} />
                    </Link>
                </motion.div>
            </div>

            <div className="absolute bottom-7 left-1/2 z-10 -translate-x-1/2 text-center text-white/60">
                <p className="text-[9px] font-black uppercase tracking-[0.35em]">Discover More</p>
                <ChevronDown className="mx-auto mt-2 animate-bounce" size={18} />
            </div>

            <div className="absolute bottom-8 right-8 z-10 hidden gap-2 sm:flex">
                {heroImages.map((_, index) => (
                    <button
                        key={index}
                        type="button"
                        aria-label={`Show hero image ${index + 1}`}
                        onClick={() => setActiveImage(index)}
                        className={`h-1.5 rounded-full transition-all ${
                            index === activeImage
                                ? 'w-9 bg-orange-400'
                                : 'w-4 bg-white/35 hover:bg-white/60'
                        }`}
                    />
                ))}
            </div>
        </section>
    );
}
