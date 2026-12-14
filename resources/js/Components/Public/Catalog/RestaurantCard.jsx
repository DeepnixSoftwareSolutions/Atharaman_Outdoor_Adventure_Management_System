import {
    ArrowRight,
    UtensilsCrossed,
    MapPin,
    Star,
    Accessibility,
    Leaf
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
    'https://images.pexels.com/photos/262978/pexels-photo-262978.jpeg?auto=compress&cs=tinysrgb&w=800';


export default function RestaurantCard({
    restaurant,
    onClick
}) {

    const rating =
        ratingValue(
            restaurant.reviews_avg_rating
        );


    const image =
        getMainImage(
            restaurant,
            fallback
        );


    return (

        <motion.div
            whileHover={{
                y: -12
            }}
            onClick={onClick}
            className="group flex h-full cursor-pointer flex-col overflow-hidden rounded-[2.5rem] border border-gray-100 bg-white shadow-xl shadow-gray-200/50 transition-all duration-500 hover:shadow-2xl hover:shadow-emerald-500/10"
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
                    alt={restaurant.restaurant_name}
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

                    <span className="rounded-2xl bg-emerald-500/90 px-4 py-2 text-[10px] font-black uppercase tracking-widest text-white shadow-lg">

                        {
                            prettyValue(
                                restaurant.budget_tier
                            )
                        }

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


                <div className="absolute bottom-5 left-5 right-5">

                    <div className="flex items-center text-[10px] font-bold uppercase tracking-widest text-white/90">

                        <MapPin
                            size={11}
                            className="mr-1.5 text-emerald-400"
                        />

                        {restaurant.address}

                    </div>

                </div>

            </div>


            <div className="flex flex-1 flex-col p-8">

                <div className="mb-3 flex items-center justify-between">

                    <div className="flex items-center text-[10px] font-black uppercase tracking-widest text-emerald-600">

                        <UtensilsCrossed
                            size={13}
                            className="mr-1.5"
                        />

                        {
                            prettyValue(
                                restaurant.restaurant_type
                            )
                        }

                    </div>


                    <div className="flex items-center gap-2">
                        {
                            restaurant.is_vegetarian_friendly
                            && (
                                <Leaf
                                    size={16}
                                    className="text-emerald-500"
                                    title="Vegetarian Friendly"
                                />
                            )
                        }
                        {
                            restaurant.is_wheelchair_accessible
                            && (

                                <Accessibility
                                    size={17}
                                    className="text-blue-500"
                                    title="Wheelchair Accessible"
                                />
                            )
                        }
                    </div>

                </div>


                <h3 className="mb-3 text-2xl font-bold text-gray-900 transition-colors group-hover:text-emerald-600">

                    {restaurant.restaurant_name}

                </h3>


                <p className="mb-6 line-clamp-2 flex-1 text-sm leading-relaxed text-gray-500">

                    {restaurant.description}

                </p>


                <div className="flex items-center justify-between border-t border-gray-50 pt-6">

                    <div>

                        <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">
                            Avg. Per Person
                        </p>

                        <p className="font-black text-gray-900">

                            {
                                restaurant.avg_price_per_person !== null
                                &&
                                restaurant.avg_price_per_person !== undefined
                                &&
                                restaurant.avg_price_per_person !== ''
                                    ? `LKR ${Number(
                                        restaurant.avg_price_per_person
                                    ).toLocaleString()}`
                                    : 'Contact for pricing'
                            }

                        </p>

                    </div>


                    <div className="flex items-center text-sm font-bold text-emerald-600">

                        View Place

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