import {
    ArrowRight,
    Car,
    MapPin,
    Mountain,
    Star,
    Users,
} from 'lucide-react';

import {
    motion,
} from 'framer-motion';

import {
    getMainImage,
    prettyValue,
    ratingValue,
} from './imageHelpers';

import {
    formatVehicleRentalType,
    hasRateValue,
} from '@/Components/Common/VehiclePricingFields';


const fallback =
    'https://images.pexels.com/photos/11749471/pexels-photo-11749471.jpeg';


export default function VehicleCard({
    vehicle,
    onClick,
}) {

    const rating =
        ratingValue(
            vehicle.reviews_avg_rating,
        );


    const image =
        getMainImage(
            vehicle,
            fallback,
        );


    const hasDayRate =
        vehicle.rate_per_day !== null
        &&
        vehicle.rate_per_day !== undefined
        &&
        vehicle.rate_per_day !== '';


    const hasKmRate =
        vehicle.rate_per_km !== null
        &&
        vehicle.rate_per_km !== undefined
        &&
        vehicle.rate_per_km !== '';


    const pricingText =
        hasDayRate
            ? `LKR ${Number(
                vehicle.rate_per_day,
            ).toLocaleString()} / day`
            : hasKmRate
                ? `LKR ${Number(
                    vehicle.rate_per_km,
                ).toLocaleString()} / km`
                : 'Contact for pricing';


    return (

        <motion.div
            whileHover={{
                y:
                    -12,
            }}
            onClick={
                onClick
            }
            className="group flex h-full cursor-pointer flex-col overflow-hidden rounded-[2.5rem] border border-gray-100 bg-white shadow-xl shadow-gray-200/50 transition-all duration-500 hover:shadow-2xl hover:shadow-cyan-500/10"
        >

            {/* ============================================================
                IMAGE
            ============================================================ */}

            <div className="relative h-64 overflow-hidden">

                <motion.img
                    whileHover={{
                        scale:
                            1.1,
                    }}
                    transition={{
                        duration:
                            0.8,
                    }}
                    src={
                        image
                    }
                    alt={
                        vehicle.vehicle_make_model
                    }
                    className="h-full w-full object-cover"
                    onError={
                        event => {

                            event.currentTarget.src =
                                fallback;
                        }
                    }
                />


                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />


                {/* VEHICLE TYPE */}

                <div className="absolute left-5 top-5">

                    <span className="rounded-2xl bg-cyan-500/90 px-4 py-2 text-[10px] font-black uppercase tracking-widest text-white shadow-lg backdrop-blur-md">

                        {
                            prettyValue(
                                vehicle.vehicle_type,
                            )
                        }

                    </span>

                </div>


                {/* RATING */}

                {
                    rating > 0
                    &&
                    (

                        <div className="absolute right-5 top-5 flex items-center rounded-2xl bg-white/90 px-3 py-1.5 shadow-lg backdrop-blur-md">

                            <Star
                                size={12}
                                className="mr-1 fill-current text-orange-500"
                            />


                            <span className="text-xs font-bold text-gray-900">

                                {
                                    rating.toFixed(
                                        1,
                                    )
                                }

                            </span>

                        </div>
                    )
                }


                {/* LOCATION + NAME */}

                <div className="absolute bottom-5 left-5 right-5">

                    {
                        vehicle.location_label
                        &&
                        (

                            <div className="mb-2 flex items-center text-[10px] font-black uppercase tracking-widest text-white/90">

                                <MapPin
                                    size={12}
                                    className="mr-2 text-cyan-400"
                                />


                                <span className="truncate">

                                    {
                                        vehicle.location_label
                                    }

                                </span>

                            </div>
                        )
                    }


                    <h3 className="text-2xl font-bold leading-tight text-white transition-colors group-hover:text-cyan-400">

                        {
                            vehicle.vehicle_make_model
                        }

                    </h3>

                </div>

            </div>


            {/* ============================================================
                BODY
            ============================================================ */}

            <div className="flex flex-1 flex-col p-7">


                {/* RENTAL TYPE */}

                <div className="mb-3 flex items-center text-[10px] font-black uppercase tracking-widest text-cyan-600">

                    <Car
                        size={13}
                        className="mr-1.5"
                    />


                    {
                        formatVehicleRentalType(
                            vehicle.rental_type,
                        )
                    }

                </div>


                {/* REGISTRATION */}

                {
                    vehicle.registration_number
                    &&
                    (

                        <p className="mb-4 font-mono text-[10px] font-medium uppercase tracking-wider text-gray-400">

                            {
                                vehicle.registration_number
                            }

                        </p>
                    )
                }


                {/* QUICK INFO */}

                <div className="mb-6 flex flex-wrap gap-x-4 gap-y-3 text-xs text-gray-500">


                    <span className="flex items-center">

                        <Users
                            size={14}
                            className="mr-1.5 text-cyan-500"
                        />

                        {
                            vehicle.passenger_capacity
                        } passengers

                    </span>


                    {
                        vehicle.terrain_capability
                        &&
                        (

                            <span className="flex items-center">

                                <Mountain
                                    size={14}
                                    className="mr-1.5 text-cyan-500"
                                />

                                {
                                    prettyValue(
                                        vehicle.terrain_capability,
                                    )
                                }

                            </span>
                        )
                    }

                </div>


                {/* PROVIDER */}

                {
                    vehicle.business_profile?.display_name
                    &&
                    (

                        <p className="mb-6 line-clamp-1 text-sm text-gray-500">

                            Provided by{' '}

                            <span className="font-bold text-gray-700">

                                {
                                    vehicle.business_profile.display_name
                                }

                            </span>

                        </p>
                    )
                }


                {/* FOOTER */}

                <div className="mt-auto flex items-end justify-between gap-4 border-t border-gray-50 pt-6">

                    <div>
                        {vehicle.rental_type === 'both' ? (
                            <div className="space-y-1.5">
                                {(hasRateValue(vehicle.self_drive_rate_per_day) || hasRateValue(vehicle.self_drive_rate_per_km)) && (
                                    <div>
                                        <p className="text-[10px] font-black uppercase tracking-widest text-emerald-600">
                                            Self Drive
                                        </p>
                                        <p className="text-xs font-black text-gray-900">
                                            {hasRateValue(vehicle.self_drive_rate_per_day)
                                                ? `LKR ${Number(vehicle.self_drive_rate_per_day).toLocaleString()} / day`
                                                : `LKR ${Number(vehicle.self_drive_rate_per_km).toLocaleString()} / km`}
                                        </p>
                                    </div>
                                )}
                                {(hasRateValue(vehicle.with_driver_rate_per_day) || hasRateValue(vehicle.with_driver_rate_per_km)) && (
                                    <div>
                                        <p className="text-[10px] font-black uppercase tracking-widest text-blue-600">
                                            With Driver
                                        </p>
                                        <p className="text-xs font-black text-gray-900">
                                            {hasRateValue(vehicle.with_driver_rate_per_day)
                                                ? `LKR ${Number(vehicle.with_driver_rate_per_day).toLocaleString()} / day`
                                                : `LKR ${Number(vehicle.with_driver_rate_per_km).toLocaleString()} / km`}
                                        </p>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <>
                                <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">
                                    {
                                        hasDayRate
                                            ? 'Rate Per Day'
                                            : hasKmRate
                                                ? 'Rate Per KM'
                                                : 'Pricing'
                                    }
                                </p>

                                <p className="mt-1 font-black text-gray-900">
                                    {pricingText}
                                </p>
                            </>
                        )}
                    </div>


                    <div className="flex shrink-0 items-center text-sm font-bold text-cyan-600">

                        View Vehicle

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