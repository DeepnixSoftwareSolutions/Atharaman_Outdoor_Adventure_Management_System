import {
    ArrowRight,
    MapPin,
    Star
} from 'lucide-react';

import {
    motion
} from 'framer-motion';

import {
    getMainImage,
    prettyValue,
    ratingValue
} from './imageHelpers';


const fallback =
    'https://images.pexels.com/photos/1591373/pexels-photo-1591373.jpeg?auto=compress&cs=tinysrgb&w=800';


export default function LocationCard({
    location,
    onClick
}) {

    const rating =
        ratingValue(
            location.reviews_avg_rating
        );


    const image =
        getMainImage(
            location,
            fallback
        );


    return (

        <motion.div
            whileHover={{
                y: -12
            }}
            onClick={onClick}
            className="group flex h-full cursor-pointer flex-col overflow-hidden rounded-[2.5rem] border border-gray-100 bg-white shadow-xl shadow-gray-200/50 transition-all duration-500 hover:shadow-2xl hover:shadow-orange-500/10"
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
                    alt={location.name}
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

                    <span className="rounded-2xl bg-orange-500/90 px-4 py-2 text-[10px] font-black uppercase tracking-widest text-white shadow-lg backdrop-blur-md">

                        {
                            prettyValue(
                                location.location_type
                            )
                        }

                    </span>

                </div>


                {
                    rating > 0
                    && (

                        <div className="absolute right-5 top-5 flex items-center rounded-2xl bg-white/90 px-3 py-1.5 shadow-lg backdrop-blur-md">

                            <Star
                                size={12}
                                className="mr-1 fill-current text-orange-500"
                            />

                            <span className="text-xs font-bold text-gray-900">
                                {
                                    rating.toFixed(
                                        1
                                    )
                                }
                            </span>

                        </div>
                    )
                }


                <div className="absolute bottom-5 left-5 right-5">

                    <div className="mb-2 flex items-center text-[10px] font-black uppercase tracking-widest text-white/90">

                        <MapPin
                            size={12}
                            className="mr-2 text-orange-400"
                        />

                        {location.district}, {location.province}

                    </div>


                    <h3 className="text-2xl font-bold leading-tight text-white transition-colors group-hover:text-orange-400">

                        {location.name}

                    </h3>

                </div>

            </div>


            <div className="flex flex-1 flex-col p-7">

                <p className="mb-6 line-clamp-3 flex-1 text-sm leading-relaxed text-gray-500">

                    {location.description}

                </p>


                <div className="flex items-center justify-between border-t border-gray-50 pt-5">

                    <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">

                        {
                            location.reviews_count ?? 0
                        } Experiences

                    </span>


                    <div className="flex items-center text-sm font-bold text-orange-500">

                        Explore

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