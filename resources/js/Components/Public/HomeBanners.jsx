import { Link } from '@inertiajs/react';
import { ArrowUpRight } from 'lucide-react';
import { motion } from 'framer-motion';

const banners = [
    {
        title: 'Find Places Worth Getting Lost For',
        eyebrow: 'Locations',
        description: 'Mountains, coastlines, forests and cultural landmarks — start with a destination that feels like your kind of adventure.',
        href: '/locations',
        image: 'https://images.pexels.com/photos/19287633/pexels-photo-19287633.jpeg?auto=compress&cs=tinysrgb&w=1800',
        align: 'left',
    },
    {
        title: 'Stay Close to the Experience',
        eyebrow: 'Accommodations',
        description: 'Discover accommodation around the places you want to explore, from practical stays to memorable escapes.',
        href: '/accommodations',
        image: 'https://images.pexels.com/photos/258154/pexels-photo-258154.jpeg?auto=compress&cs=tinysrgb&w=1800',
        align: 'right',
    },
    {
        title: 'Taste the Local Flavours',
        eyebrow: 'Restaurants & Cafes',
        description: 'Find authentic Sri Lankan eateries, scenic hill-country cafes, and street food gems along every route.',
        href: '/restaurants',
        image: 'https://images.pexels.com/photos/262978/pexels-photo-262978.jpeg?auto=compress&cs=tinysrgb&w=1800',
        align: 'left',
    },
    {
        title: 'Journey With Local Experts',
        eyebrow: 'Guides',
        description: 'Meet guides who know the trails, stories and local details that maps alone cannot show you.',
        href: '/guides',
        image: 'https://images.pexels.com/photos/868097/pexels-photo-868097.jpeg?auto=compress&cs=tinysrgb&w=1800',
        align: 'left',
    },
    {
        title: 'Gear Up for the Journey',
        eyebrow: 'Equipment',
        description: 'Rent the travel and outdoor equipment you need without carrying everything from home.',
        href: '/shop-items',
        image: 'https://images.pexels.com/photos/1687845/pexels-photo-1687845.jpeg?auto=compress&cs=tinysrgb&w=1800',
        align: 'right',
    },
    {
        title: 'Take the Road That Fits You',
        eyebrow: 'Vehicles',
        description: 'From scooters and tuk-tuks to 4x4s and passenger vans, find transport suited to the journey ahead.',
        href: '/vehicles',
        image: 'https://images.pexels.com/photos/11749471/pexels-photo-11749471.jpeg?auto=compress&cs=tinysrgb&w=1800',
        align: 'left',
    },
];

export default function HomeBanners() {
    return (
        <section className="bg-slate-50 py-20">
            <div className="mx-auto max-w-7xl px-6 lg:px-8">
                <div className="mb-12 max-w-3xl">
                    <p className="text-xs font-black uppercase tracking-[0.3em] text-orange-500">Build Your Journey</p>
                    <h2 className="mt-3 text-4xl font-black tracking-tight text-slate-950 md:text-5xl">
                        Everything around the destination, in one place.
                    </h2>
                </div>

                <div className="space-y-7">
                    {banners.map((banner, index) => (
                        <motion.div
                            key={banner.title}
                            initial={{ opacity: 0, y: 24 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 0.2 }}
                            transition={{ duration: 0.55, delay: index * 0.04 }}
                        >
                            <Link
                                href={banner.href}
                                className="group relative block min-h-[330px] overflow-hidden rounded-[2.4rem] bg-slate-900 shadow-xl shadow-slate-200/70"
                            >
                                <img
                                    src={banner.image}
                                    alt=""
                                    className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"
                                />

                                <div className="absolute inset-0 bg-slate-950/35" />
                                <div className={`absolute inset-0 ${banner.align === 'right' ? 'bg-gradient-to-l' : 'bg-gradient-to-r'} from-slate-950/90 via-slate-950/45 to-transparent`} />

                                <div className={`relative z-10 flex min-h-[330px] items-center p-8 md:p-12 ${banner.align === 'right' ? 'justify-end text-right' : 'justify-start text-left'}`}>
                                    <div className="max-w-2xl">
                                        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-orange-300">{banner.eyebrow}</p>
                                        <h3 className="mt-3 text-3xl font-black tracking-tight text-white md:text-5xl">{banner.title}</h3>
                                        <p className={`mt-4 max-w-xl text-sm font-medium leading-7 text-white/75 md:text-base ${banner.align === 'right' ? 'ml-auto' : ''}`}>
                                            {banner.description}
                                        </p>
                                        <span className={`mt-7 inline-flex items-center gap-2 text-sm font-black text-white ${banner.align === 'right' ? 'flex-row-reverse' : ''}`}>
                                            Explore {banner.eyebrow}
                                            <ArrowUpRight size={18} className="transition group-hover:translate-x-1 group-hover:-translate-y-1" />
                                        </span>
                                    </div>
                                </div>
                            </Link>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}
