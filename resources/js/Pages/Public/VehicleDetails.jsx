import {
    Head,
    router,
    usePage
} from '@inertiajs/react';

import axios from 'axios';

import {
    AnimatePresence,
    motion
} from 'framer-motion';

import {
    ArrowLeft,
    Car,
    ChevronLeft,
    ChevronRight,
    CircleDollarSign,
    Gauge,
    MapPin,
    Mountain,
    ShieldCheck,
    Star,
    UserRound,
    Users
} from 'lucide-react';

import {
    useEffect,
    useMemo,
    useState
} from 'react';


import PublicLayout from '@/Layouts/PublicLayout';

import ListingInteractionPanel from '@/Components/Public/Interactions/ListingInteractionPanel';

import ReviewSection from '@/Components/Public/Reviews/ReviewSection';

import {
    prettyValue,
    resolveImageUrl
} from '@/Components/Public/Catalog/imageHelpers';

import {
    formatVehicleRentalType,
    hasRateValue,
} from '@/Components/Common/VehiclePricingFields';


const fallbackHero =
    'https://images.pexels.com/photos/1119487/pexels-photo-1119487.jpeg?auto=compress&cs=tinysrgb&w=1600';


export default function VehicleDetails({
    vehicleId
}) {

    const {
        auth
    } =
        usePage().props;


    const user =
        auth?.user
        ??
        null;


    const [
        vehicle,
        setVehicle
    ] =
        useState(null);


    const [
        loading,
        setLoading
    ] =
        useState(true);


    const [
        error,
        setError
    ] =
        useState(null);


    const [
        currentImage,
        setCurrentImage
    ] =
        useState(0);


    /*
    |--------------------------------------------------------------------------
    | LOAD VEHICLE
    |--------------------------------------------------------------------------
    */

    const loadVehicle =
        async (
            showPageLoader = false
        ) => {

            try {

                if (
                    showPageLoader
                ) {

                    setLoading(
                        true
                    );
                }


                setError(
                    null
                );


                const {
                    data
                } =
                    await axios.get(
                        `/api/catalog/vehicles/${vehicleId}`
                    );


                setVehicle(
                    data
                );

            } catch (requestError) {

                console.error(
                    'Failed to load vehicle:',
                    requestError
                );


                setError(
                    requestError.response?.data?.message
                    ??
                    'Unable to load this vehicle.'
                );

            } finally {

                if (
                    showPageLoader
                ) {

                    setLoading(
                        false
                    );
                }
            }
        };


    useEffect(
        () => {

            loadVehicle(
                true
            );

        },
        [
            vehicleId
        ]
    );


    /*
    |--------------------------------------------------------------------------
    | IMAGES
    |--------------------------------------------------------------------------
    */

    const images =
        useMemo(
            () => {

                if (
                    !vehicle?.images?.length
                ) {

                    return [
                        fallbackHero
                    ];
                }


                return vehicle.images
                    .map(
                        image =>
                            resolveImageUrl(
                                image,
                                fallbackHero
                            )
                    )
                    .filter(
                        Boolean
                    );

            },
            [
                vehicle
            ]
        );


    const previousImage =
        () => {

            setCurrentImage(
                previous =>
                    previous === 0
                        ? images.length - 1
                        : previous - 1
            );
        };


    const nextImage =
        () => {

            setCurrentImage(
                previous =>
                    previous === images.length - 1
                        ? 0
                        : previous + 1
            );
        };


    /*
    |--------------------------------------------------------------------------
    | LOADING
    |--------------------------------------------------------------------------
    */

    if (
        loading
    ) {

        return (

            <PublicLayout>

                <div className="flex min-h-screen items-center justify-center bg-slate-50">

                    <div className="text-center">

                        <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-cyan-100 border-t-cyan-500" />


                        <p className="mt-4 font-semibold text-slate-500">
                            Loading vehicle...
                        </p>

                    </div>

                </div>

            </PublicLayout>
        );
    }


    /*
    |--------------------------------------------------------------------------
    | ERROR
    |--------------------------------------------------------------------------
    */

    if (
        error
        ||
        !vehicle
    ) {

        return (

            <PublicLayout>

                <Head
                    title="Vehicle"
                />


                <div className="flex min-h-[70vh] items-center justify-center bg-slate-50 px-6">

                    <div className="max-w-xl text-center">

                        <h1 className="text-3xl font-black text-slate-900">
                            Vehicle unavailable
                        </h1>


                        <p className="mt-3 text-slate-500">

                            {
                                error
                                ??
                                'This vehicle could not be found.'
                            }

                        </p>


                        <button
                            type="button"
                            onClick={
                                () =>
                                    router.visit(
                                        '/vehicles'
                                    )
                            }
                            className="mt-6 rounded-xl bg-cyan-500 px-5 py-3 text-sm font-black text-white transition hover:bg-cyan-600"
                        >
                            Back to Vehicles
                        </button>

                    </div>

                </div>

            </PublicLayout>
        );
    }


    /*
    |--------------------------------------------------------------------------
    | DISPLAY VALUES
    |--------------------------------------------------------------------------
    */

    const profile =
        vehicle.business_profile
        ??
        null;


    const rating =
        Number(
            vehicle.reviews_avg_rating
            ??
            0
        );


    const reviewCount =
        Number(
            vehicle.reviews_count
            ??
            vehicle.reviews?.length
            ??
            0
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


    return (

        <PublicLayout>

            <Head
                title={
                    vehicle.vehicle_make_model
                }
            />


            <div className="min-h-screen bg-slate-50">


                {/* ============================================================
                    VEHICLE HERO
                ============================================================ */}

                <section className="relative overflow-hidden bg-slate-950">


                    {/* BLURRED BACKGROUND */}

                    <div className="absolute inset-0 overflow-hidden">

                        <AnimatePresence
                            mode="wait"
                        >

                            <motion.img
                                key={`background-${currentImage}`}
                                src={
                                    images[
                                        currentImage
                                    ]
                                }
                                alt=""
                                initial={{
                                    opacity: 0
                                }}
                                animate={{
                                    opacity: 0.24
                                }}
                                exit={{
                                    opacity: 0
                                }}
                                transition={{
                                    duration: 0.5
                                }}
                                className="h-full w-full scale-110 object-cover blur-2xl"
                            />

                        </AnimatePresence>


                        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/90 to-slate-900/75" />


                        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-slate-50" />

                    </div>


                    {/* BACK */}

                    <button
                        type="button"
                        onClick={
                            () =>
                                router.visit(
                                    '/vehicles'
                                )
                        }
                        className="absolute left-6 top-24 z-30 rounded-2xl border border-white/20 bg-black/20 p-3 text-white backdrop-blur-md transition hover:bg-black/40 md:left-12"
                    >

                        <ArrowLeft
                            size={22}
                        />

                    </button>


                    <div className="relative z-10 mx-auto grid min-h-[650px] max-w-7xl items-center gap-12 px-6 pb-24 pt-32 lg:grid-cols-[420px_1fr] lg:px-8">


                        {/* PRIMARY VEHICLE IMAGE */}

                        <div className="relative mx-auto w-full max-w-[400px]">

                            <div className="relative aspect-[4/5] overflow-hidden rounded-[2.5rem] border border-white/10 bg-slate-900/40 shadow-2xl backdrop-blur-sm">

                                <AnimatePresence
                                    mode="wait"
                                >

                                    <motion.img
                                        key={
                                            currentImage
                                        }
                                        src={
                                            images[
                                                currentImage
                                            ]
                                        }
                                        alt={
                                            vehicle.vehicle_make_model
                                        }
                                        initial={{
                                            opacity: 0,
                                            scale: 1.04
                                        }}
                                        animate={{
                                            opacity: 1,
                                            scale: 1
                                        }}
                                        exit={{
                                            opacity: 0
                                        }}
                                        transition={{
                                            duration: 0.45
                                        }}
                                        className="absolute inset-0 h-full w-full object-cover object-center"
                                    />

                                </AnimatePresence>


                                {
                                    images.length > 1
                                    &&
                                    (

                                        <div className="absolute inset-x-0 bottom-5 flex justify-center gap-3">

                                            <button
                                                type="button"
                                                onClick={
                                                    previousImage
                                                }
                                                className="rounded-full border border-slate-200 bg-white/90 p-2.5 text-slate-800 shadow-lg backdrop-blur-md transition hover:bg-white"
                                            >

                                                <ChevronLeft
                                                    size={19}
                                                />

                                            </button>


                                            <button
                                                type="button"
                                                onClick={
                                                    nextImage
                                                }
                                                className="rounded-full border border-slate-200 bg-white/90 p-2.5 text-slate-800 shadow-lg backdrop-blur-md transition hover:bg-white"
                                            >

                                                <ChevronRight
                                                    size={19}
                                                />

                                            </button>

                                        </div>
                                    )
                                }

                            </div>


                            {
                                images.length > 1
                                &&
                                (

                                    <p className="mt-3 text-center text-xs font-semibold text-white/50">

                                        {
                                            currentImage + 1
                                        } / {
                                            images.length
                                        }

                                    </p>
                                )
                            }

                        </div>


                        {/* VEHICLE INFORMATION */}

                        <motion.div
                            initial={{
                                opacity: 0,
                                y: 25
                            }}
                            animate={{
                                opacity: 1,
                                y: 0
                            }}
                            className="pb-12 text-center lg:text-left"
                        >

                            <div className="flex flex-wrap justify-center gap-3 lg:justify-start">


                                {/* VEHICLE TYPE */}

                                <span className="rounded-full bg-cyan-500 px-4 py-2 text-[10px] font-black uppercase tracking-[0.2em] text-white">

                                    {
                                        prettyValue(
                                            vehicle.vehicle_type
                                        )
                                    }

                                </span>


                                {/* RENTAL TYPE */}

                                <span className="rounded-full bg-emerald-500 px-4 py-2 text-[10px] font-black uppercase tracking-[0.2em] text-white">

                                    {
                                        formatVehicleRentalType(
                                            vehicle.rental_type
                                        )
                                    }

                                </span>


                                {/* RATING */}

                                <span className="flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-bold text-white backdrop-blur-md">

                                    <Star
                                        size={14}
                                        className="fill-orange-400 text-orange-400"
                                    />


                                    {
                                        rating > 0
                                            ? rating.toFixed(
                                                1
                                            )
                                            : 'New'
                                    }


                                    <span className="text-white/50">
                                        ({reviewCount} reviews)
                                    </span>

                                </span>

                            </div>


                            <h1 className="mt-7 text-5xl font-black tracking-tight text-white md:text-7xl">

                                {
                                    vehicle.vehicle_make_model
                                }

                            </h1>


                            {
                                profile?.display_name
                                &&
                                (

                                    <div className="mt-6 flex items-center justify-center gap-2 font-semibold text-white/75 lg:justify-start">

                                        <Car
                                            size={18}
                                            className="text-cyan-400"
                                        />


                                        {
                                            profile.display_name
                                        }

                                    </div>
                                )
                            }


                            {
                                vehicle.location_label
                                &&
                                (

                                    <div className="mt-4 flex items-center justify-center gap-2 font-semibold text-white/60 lg:justify-start">

                                        <MapPin
                                            size={17}
                                            className="text-cyan-400"
                                        />


                                        {
                                            vehicle.location_label
                                        }

                                    </div>
                                )
                            }


                            {/* HERO QUICK DETAILS */}

                            <div className="mt-7 flex flex-wrap justify-center gap-5 text-sm font-semibold text-white/60 lg:justify-start">


                                {
                                    vehicle.passenger_capacity
                                    &&
                                    (

                                        <div className="flex items-center gap-2">

                                            <Users
                                                size={17}
                                                className="text-cyan-400"
                                            />

                                            {
                                                vehicle.passenger_capacity
                                            } passengers

                                        </div>
                                    )
                                }


                                {
                                    vehicle.terrain_capability
                                    &&
                                    (

                                        <div className="flex items-center gap-2">

                                            <Mountain
                                                size={17}
                                                className="text-cyan-400"
                                            />

                                            {
                                                prettyValue(
                                                    vehicle.terrain_capability
                                                )
                                            }

                                        </div>
                                    )
                                }

                            </div>


                            {/* PRICING */}

                            {vehicle.rental_type === 'both' ? (
                                <div className="mt-8 grid max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2">
                                    <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md">
                                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-cyan-300">
                                            With Driver
                                        </p>
                                        <div className="mt-2 space-y-1">
                                            {hasRateValue(vehicle.with_driver_rate_per_day) && (
                                                <p className="text-xl font-black text-white">
                                                    LKR {Number(vehicle.with_driver_rate_per_day).toLocaleString()}{' '}
                                                    <span className="text-xs font-semibold text-white/70">/ day</span>
                                                </p>
                                            )}
                                            {hasRateValue(vehicle.with_driver_rate_per_km) && (
                                                <p className="text-base font-bold text-white/90">
                                                    LKR {Number(vehicle.with_driver_rate_per_km).toLocaleString()}{' '}
                                                    <span className="text-xs font-semibold text-white/70">/ km</span>
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md">
                                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-300">
                                            Self Drive
                                        </p>
                                        <div className="mt-2 space-y-1">
                                            {hasRateValue(vehicle.self_drive_rate_per_day) && (
                                                <p className="text-xl font-black text-white">
                                                    LKR {Number(vehicle.self_drive_rate_per_day).toLocaleString()}{' '}
                                                    <span className="text-xs font-semibold text-white/70">/ day</span>
                                                </p>
                                            )}
                                            {hasRateValue(vehicle.self_drive_rate_per_km) && (
                                                <p className="text-base font-bold text-white/90">
                                                    LKR {Number(vehicle.self_drive_rate_per_km).toLocaleString()}{' '}
                                                    <span className="text-xs font-semibold text-white/70">/ km</span>
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="mt-8 flex flex-wrap justify-center gap-8 lg:justify-start">
                                    {hasDayRate && (
                                        <div>
                                            <p className="text-xs font-black uppercase tracking-[0.15em] text-cyan-300">
                                                Rental / Day
                                            </p>
                                            <p className="mt-1 text-3xl font-black text-white">
                                                LKR {Number(vehicle.rate_per_day).toLocaleString()}
                                            </p>
                                        </div>
                                    )}
                                    {hasKmRate && (
                                        <div>
                                            <p className="text-xs font-black uppercase tracking-[0.15em] text-cyan-300">
                                                Rental / KM
                                            </p>
                                            <p className="mt-1 text-3xl font-black text-white">
                                                LKR {Number(vehicle.rate_per_km).toLocaleString()}
                                            </p>
                                        </div>
                                    )}
                                    {!hasDayRate && !hasKmRate && (
                                        <p className="text-lg font-black text-white">
                                            Contact for pricing
                                        </p>
                                    )}
                                </div>
                            )}

                        </motion.div>

                    </div>

                </section>


                {/* ============================================================
                    MAIN CONTENT
                ============================================================ */}

                <main className="relative z-10 mx-auto -mt-10 max-w-7xl space-y-16 px-6 pb-28 lg:px-8">


                    <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">


                        {/* LEFT */}

                        <div className="space-y-10 lg:col-span-8">


                            {/* VEHICLE DETAILS */}

                            <section className="rounded-[2.5rem] border border-white bg-white p-8 shadow-xl md:p-10">

                                <div className="mb-7 flex items-center gap-4">

                                    <div className="rounded-2xl bg-cyan-100 p-4 text-cyan-600">

                                        <Car
                                            size={27}
                                        />

                                    </div>


                                    <div>

                                        <p className="text-xs font-black uppercase tracking-[0.2em] text-cyan-600">
                                            Vehicle Details
                                        </p>


                                        <h2 className="mt-1 text-3xl font-black text-slate-900">
                                            Ready for the Road
                                        </h2>

                                    </div>

                                </div>


                                <div className="grid gap-4 sm:grid-cols-2">

                                    <InfoCard
                                        icon={
                                            Car
                                        }
                                        label="Vehicle Type"
                                        value={
                                            prettyValue(
                                                vehicle.vehicle_type
                                            )
                                        }
                                    />


                                    <InfoCard
                                        icon={
                                            Users
                                        }
                                        label="Passenger Capacity"
                                        value={
                                            vehicle.passenger_capacity
                                                ? `${vehicle.passenger_capacity} passengers`
                                                : 'Not specified'
                                        }
                                    />


                                    <InfoCard
                                        icon={
                                            Mountain
                                        }
                                        label="Terrain Capability"
                                        value={
                                            vehicle.terrain_capability
                                                ? prettyValue(
                                                    vehicle.terrain_capability
                                                )
                                                : 'Not specified'
                                        }
                                    />


                                    <InfoCard
                                        icon={
                                            Car
                                        }
                                        label="Rental Type"
                                        value={
                                            vehicle.rental_type
                                                ? formatVehicleRentalType(vehicle.rental_type)
                                                : 'Not specified'
                                        }
                                    />


                                    <InfoCard
                                        icon={
                                            ShieldCheck
                                        }
                                        label="Registration"
                                        value={
                                            vehicle.registration_number
                                            ??
                                            'Not specified'
                                        }
                                    />


                                    <InfoCard
                                        icon={
                                            Gauge
                                        }
                                        label="Pricing Model"
                                        value={
                                            vehicle.pricing_model
                                                ? prettyValue(
                                                    vehicle.pricing_model
                                                )
                                                : 'Not specified'
                                        }
                                    />


                                    {
                                        vehicle.driver_name
                                        &&
                                        (

                                            <InfoCard
                                                icon={
                                                    UserRound
                                                }
                                                label="Driver"
                                                value={
                                                    vehicle.driver_name
                                                }
                                            />
                                        )
                                    }

                                </div>

                            </section>


                            {/* BASE LOCATION */}

                            {
                                vehicle.location_label
                                &&
                                (

                                    <section className="rounded-[2.5rem] border border-white bg-white p-8 shadow-xl md:p-10">

                                        <div className="flex items-start gap-4">

                                            <div className="rounded-2xl bg-cyan-100 p-4 text-cyan-600">

                                                <MapPin
                                                    size={25}
                                                />

                                            </div>


                                            <div>

                                                <p className="text-xs font-black uppercase tracking-[0.2em] text-cyan-600">
                                                    Base Location
                                                </p>


                                                <h2 className="mt-1 text-2xl font-black text-slate-900">

                                                    {
                                                        vehicle.location_label
                                                    }

                                                </h2>


                                                <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-500">
                                                    This is the listed base or pickup area for the vehicle. Confirm exact pickup and travel arrangements directly with the provider.
                                                </p>

                                            </div>

                                        </div>

                                    </section>
                                )
                            }

                        </div>


                        {/* RIGHT */}

                        <aside className="lg:col-span-4">

                            <div className="sticky top-24 space-y-6">


                                {/* VEHICLE INTERACTIONS */}

                                <ListingInteractionPanel
                                    entityType="vehicle"
                                    entityId={
                                        vehicle.id
                                    }
                                    title="Contact About This Vehicle"
                                    contactOptions={
                                        vehicle.contact_options
                                        ??
                                        {}
                                    }
                                />


                                {/* PROVIDER */}

                                {
                                    profile
                                    &&
                                    (

                                        <section className="rounded-[2rem] bg-white p-7 shadow-xl">

                                            <p className="text-xs font-black uppercase tracking-[0.15em] text-slate-400">
                                                Vehicle Provider
                                            </p>


                                            <h3 className="mt-2 text-xl font-black text-slate-900">

                                                {
                                                    profile.display_name
                                                    ??
                                                    'ATHARAMAN Partner'
                                                }

                                            </h3>


                                            {
                                                profile.description
                                                &&
                                                (

                                                    <p className="mt-3 text-sm leading-7 text-slate-500">

                                                        {
                                                            profile.description
                                                        }

                                                    </p>
                                                )
                                            }


                                            {
                                                vehicle.location_label
                                                &&
                                                (

                                                    <div className="mt-5 flex items-start gap-2 text-sm text-slate-500">

                                                        <MapPin
                                                            size={16}
                                                            className="mt-0.5 shrink-0 text-cyan-500"
                                                        />


                                                        {
                                                            vehicle.location_label
                                                        }

                                                    </div>
                                                )
                                            }

                                        </section>
                                    )
                                }


                                {/* PRICING */}

                                <section className="rounded-[2rem] border border-cyan-100 bg-cyan-50 p-7">

                                    <div className="flex items-center gap-2">

                                        <CircleDollarSign
                                            size={19}
                                            className="text-cyan-600"
                                        />


                                        <p className="text-xs font-black uppercase tracking-[0.15em] text-cyan-700">
                                            Rental Pricing
                                        </p>

                                    </div>


                                    {vehicle.rental_type === 'both' ? (
                                        <div className="mt-5 space-y-5">
                                            <div className="rounded-2xl border border-blue-100 bg-white p-4">
                                                <p className="text-[11px] font-black uppercase tracking-wider text-blue-700">
                                                    With Driver Rates
                                                </p>
                                                <div className="mt-2.5 space-y-2">
                                                    {hasRateValue(vehicle.with_driver_rate_per_day) && (
                                                        <div className="flex items-baseline justify-between">
                                                            <span className="text-xs font-bold text-slate-500">Per Day</span>
                                                            <span className="text-xl font-black text-slate-900">
                                                                LKR {Number(vehicle.with_driver_rate_per_day).toLocaleString()}
                                                            </span>
                                                        </div>
                                                    )}
                                                    {hasRateValue(vehicle.with_driver_rate_per_km) && (
                                                        <div className="flex items-baseline justify-between">
                                                            <span className="text-xs font-bold text-slate-500">Per Km</span>
                                                            <span className="text-lg font-black text-slate-900">
                                                                LKR {Number(vehicle.with_driver_rate_per_km).toLocaleString()}
                                                            </span>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="rounded-2xl border border-emerald-100 bg-white p-4">
                                                <p className="text-[11px] font-black uppercase tracking-wider text-emerald-700">
                                                    Self Drive Rates
                                                </p>
                                                <div className="mt-2.5 space-y-2">
                                                    {hasRateValue(vehicle.self_drive_rate_per_day) && (
                                                        <div className="flex items-baseline justify-between">
                                                            <span className="text-xs font-bold text-slate-500">Per Day</span>
                                                            <span className="text-xl font-black text-slate-900">
                                                                LKR {Number(vehicle.self_drive_rate_per_day).toLocaleString()}
                                                            </span>
                                                        </div>
                                                    )}
                                                    {hasRateValue(vehicle.self_drive_rate_per_km) && (
                                                        <div className="flex items-baseline justify-between">
                                                            <span className="text-xs font-bold text-slate-500">Per Km</span>
                                                            <span className="text-lg font-black text-slate-900">
                                                                LKR {Number(vehicle.self_drive_rate_per_km).toLocaleString()}
                                                            </span>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ) : (
                                        <>
                                            {hasDayRate && (
                                                <div className="mt-5">
                                                    <p className="text-xs font-black uppercase tracking-wider text-slate-400">
                                                        Per Day
                                                    </p>
                                                    <p className="mt-1 text-3xl font-black text-slate-900">
                                                        LKR {Number(vehicle.rate_per_day).toLocaleString()}
                                                    </p>
                                                </div>
                                            )}

                                            {hasKmRate && (
                                                <div className={hasDayRate ? 'mt-5 border-t border-cyan-100 pt-5' : 'mt-5'}>
                                                    <p className="text-xs font-black uppercase tracking-wider text-slate-400">
                                                        Per Kilometre
                                                    </p>
                                                    <p className="mt-1 text-3xl font-black text-slate-900">
                                                        LKR {Number(vehicle.rate_per_km).toLocaleString()}
                                                    </p>
                                                </div>
                                            )}

                                            {!hasDayRate && !hasKmRate && (
                                                <p className="mt-4 text-xl font-black text-slate-900">
                                                    Contact for pricing
                                                </p>
                                            )}
                                        </>
                                    )}

                                </section>

                            </div>

                        </aside>

                    </div>


                    {/* ========================================================
                        GALLERY
                    ======================================================== */}

                    {
                        images.length > 1
                        &&
                        (

                            <section>

                                <div className="mb-7">

                                    <p className="text-xs font-black uppercase tracking-[0.2em] text-cyan-600">
                                        Gallery
                                    </p>


                                    <h2 className="mt-2 text-4xl font-black tracking-tight text-slate-900">
                                        Vehicle Images
                                    </h2>

                                </div>


                                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

                                    {
                                        images.map(
                                            (
                                                image,
                                                index
                                            ) => (

                                                <button
                                                    key={
                                                        `${image}-${index}`
                                                    }
                                                    type="button"
                                                    onClick={
                                                        () => {

                                                            setCurrentImage(
                                                                index
                                                            );


                                                            window.scrollTo({
                                                                top:
                                                                    0,

                                                                behavior:
                                                                    'smooth'
                                                            });
                                                        }
                                                    }
                                                    className="group relative aspect-[4/3] overflow-hidden rounded-[2rem] bg-slate-100"
                                                >

                                                    <img
                                                        src={
                                                            image
                                                        }
                                                        alt={
                                                            `${vehicle.vehicle_make_model} ${index + 1}`
                                                        }
                                                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                                                    />


                                                    {
                                                        index === 0
                                                        &&
                                                        (

                                                            <span className="absolute left-4 top-4 rounded-full bg-slate-950/80 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-white">
                                                                Primary
                                                            </span>
                                                        )
                                                    }

                                                </button>

                                            )
                                        )
                                    }

                                </div>

                            </section>
                        )
                    }


                    {/* ========================================================
                        REVIEWS
                    ======================================================== */}

                    <ReviewSection
                        entityType="vehicle"
                        entityId={
                            vehicle.id
                        }
                        reviews={
                            vehicle.reviews
                            ??
                            []
                        }
                        averageRating={
                            vehicle.reviews_avg_rating
                            ??
                            0
                        }
                        reviewCount={
                            vehicle.reviews_count
                            ??
                            0
                        }
                        user={
                            user
                        }
                        onSaved={
                            () =>
                                loadVehicle(
                                    false
                                )
                        }
                    />

                </main>

            </div>

        </PublicLayout>
    );
}


/*
|--------------------------------------------------------------------------
| INFO CARD
|--------------------------------------------------------------------------
*/

function InfoCard({
    icon: Icon,
    label,
    value
}) {

    return (

        <div className="flex items-center gap-4 rounded-2xl bg-slate-50 p-5">

            <div className="rounded-xl bg-white p-3 text-cyan-600 shadow-sm">

                <Icon
                    size={20}
                />

            </div>


            <div>

                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                    {
                        label
                    }
                </p>


                <p className="mt-1 font-bold text-slate-800">
                    {
                        value
                    }
                </p>

            </div>

        </div>
    );
}