import {
    ArrowRight,
    Languages,
    Star,
    UserRound
} from 'lucide-react';

import {
    motion
} from 'framer-motion';

import {
    getMainImage,
    ratingValue
} from './imageHelpers';


const fallback =
    'https://images.pexels.com/photos/3760259/pexels-photo-3760259.jpeg?auto=compress&cs=tinysrgb&w=800';


export default function GuideCard({
    guide,
    onClick
}) {

    const rating =
        ratingValue(
            guide.reviews_avg_rating
        );


    const image =
        getMainImage(
            guide,
            fallback
        );


    const languages =
        Array.isArray(
            guide.languages_spoken
        )
            ? guide.languages_spoken
                .slice(0, 3)
                .join(', ')
            : guide.languages_spoken;


    return (

        <motion.div
            whileHover={{
                y: -12
            }}
            onClick={onClick}
            className="group flex h-full cursor-pointer flex-col overflow-hidden rounded-[2.5rem] border border-gray-100 bg-white shadow-xl shadow-gray-200/50 transition-all duration-500 hover:shadow-2xl hover:shadow-blue-500/10"
        >

            <div className="relative h-64 overflow-hidden">

                <motion.img
                    whileHover={{
                        scale: 1.1
                    }}
                    transition={{
                        duration: 0.8
                    }}
                    src={image}
                    alt={
                        guide.business_profile?.display_name
                        ?? 'Guide'
                    }
                    className="h-full w-full object-cover"
                    onError={
                        event => {
                            event.currentTarget.src =
                                fallback;
                        }
                    }
                />


                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />


                <div className="absolute left-5 top-5">

                    <span className="rounded-2xl bg-blue-500/90 px-4 py-2 text-[10px] font-black uppercase tracking-widest text-white shadow-lg">

                        Local Expert

                    </span>

                </div>


                {
                    rating > 0
                    && (

                        <div className="absolute right-5 top-5 flex items-center rounded-2xl bg-white/90 px-3 py-1.5 shadow-lg">

                            <Star
                                size={12}
                                className="mr-1 fill-current text-orange-500"
                            />

                            <span className="text-xs font-bold">
                                {rating.toFixed(1)}
                            </span>

                        </div>
                    )
                }

            </div>


            <div className="flex flex-1 flex-col p-8">

                <div className="mb-2 flex items-center text-[10px] font-black uppercase tracking-widest text-blue-600">

                    <UserRound
                        size={13}
                        className="mr-1.5"
                    />

                    {
                        guide.specialty
                        || 'Travel Guide'
                    }

                </div>


                <h3 className="mb-3 text-2xl font-bold text-gray-900 transition-colors group-hover:text-blue-600">

                    {
                        guide.business_profile?.display_name
                        ?? 'ATHARAMAN Guide'
                    }

                </h3>


                <div className="mb-5 flex items-center text-xs text-gray-400">

                    <Languages
                        size={14}
                        className="mr-1.5 text-blue-500"
                    />

                    {
                        languages
                        || 'Languages available'
                    }

                </div>


                <p className="mb-6 line-clamp-2 flex-1 text-sm leading-relaxed text-gray-500">

                    {
                        guide.bio
                        || 'Discover Sri Lanka with an experienced local guide.'
                    }

                </p>


                <div className="flex items-center justify-between border-t border-gray-50 pt-6">

                    <div>

                        <p className="text-[10px] uppercase tracking-widest text-gray-400">
                            Daily Rate
                        </p>

                        <p className="font-black text-gray-900">

                            {
                                guide.daily_rate !== null
                                &&
                                guide.daily_rate !== undefined
                                &&
                                guide.daily_rate !== ''
                                    ? `LKR ${Number(
                                        guide.daily_rate
                                    ).toLocaleString()}`
                                    : 'Contact for pricing'
                            }

                        </p>

                    </div>


                    <div className="flex items-center text-sm font-bold text-blue-600">

                        View Guide

                        <ArrowRight
                            size={16}
                            className="ml-1.5"
                        />

                    </div>

                </div>

            </div>

        </motion.div>
    );
}