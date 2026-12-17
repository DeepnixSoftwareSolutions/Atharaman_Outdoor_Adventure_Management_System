import {
    Head,
    router,
} from '@inertiajs/react';

import axios from 'axios';

import {
    AnimatePresence,
    motion,
} from 'framer-motion';

import {
    useEffect,
    useState,
} from 'react';

import PublicLayout from '@/Layouts/PublicLayout';

import VehicleCard from '@/Components/Public/Catalog/VehicleCard';

// import SearchAndFilter from '@/Components/Public/Catalog/SearchAndFilter';


const VEHICLE_TYPES = [

    {
        value:
            'scooter',

        label:
            'Scooters',
    },

    {
        value:
            'motorbike',

        label:
            'Motorbikes',
    },

    {
        value:
            'tuk_tuk',

        label:
            'Tuk-Tuks',
    },

    {
        value:
            'sedan_car',

        label:
            'Sedan Cars',
    },

    {
        value:
            'safari_jeep',

        label:
            'Safari Jeeps',
    },

    {
        value:
            'suv_4x4',

        label:
            'SUV / 4x4',
    },

    {
        value:
            'passenger_van',

        label:
            'Passenger Vans',
    },

    {
        value:
            'mini_bus',

        label:
            'Mini Buses',
    },
];


const RENTAL_TYPES = [

    {
        value:
            'all',

        label:
            'Any Rental Type',
    },

    {
        value:
            'self_drive',

        label:
            'Self Drive',
    },

    {
        value:
            'with_driver',

        label:
            'With Driver',
    },

    {
        value:
            'both',

        label:
            'Both (With Driver & Self Drive)',
    },

    {
        value:
            'both',

        label:
            'Both Options',
    },
];


export default function Vehicles() {

    const [
        vehicles,
        setVehicles,
    ] =
        useState([]);


    const [
        searchTerm,
        setSearchTerm,
    ] =
        useState('');


    const [
        debouncedSearch,
        setDebouncedSearch,
    ] =
        useState('');


    const [
        selectedType,
        setSelectedType,
    ] =
        useState('all');


    const [
        selectedRentalType,
        setSelectedRentalType,
    ] =
        useState('all');


    const [
        currentPage,
        setCurrentPage,
    ] =
        useState(1);


    const [
        lastPage,
        setLastPage,
    ] =
        useState(1);


    const [
        total,
        setTotal,
    ] =
        useState(0);


    const [
        loading,
        setLoading,
    ] =
        useState(true);


    const [
        error,
        setError,
    ] =
        useState(null);


    /*
    |--------------------------------------------------------------------------
    | SEARCH DEBOUNCE
    |--------------------------------------------------------------------------
    */

    useEffect(
        () => {

            const timeout =
                setTimeout(
                    () => {

                        setDebouncedSearch(
                            searchTerm.trim(),
                        );


                        setCurrentPage(
                            1,
                        );

                    },
                    350,
                );


            return () =>
                clearTimeout(
                    timeout,
                );

        },
        [
            searchTerm,
        ],
    );


    /*
    |--------------------------------------------------------------------------
    | FILTER CHANGES
    |--------------------------------------------------------------------------
    */

    const changeVehicleType =
        value => {

            setSelectedType(
                value,
            );


            setCurrentPage(
                1,
            );
        };


    const changeRentalType =
        value => {

            setSelectedRentalType(
                value,
            );


            setCurrentPage(
                1,
            );
        };


    /*
    |--------------------------------------------------------------------------
    | LOAD VEHICLES
    |--------------------------------------------------------------------------
    */

    useEffect(
        () => {

            let cancelled =
                false;


            const loadVehicles =
                async () => {

                    try {

                        setLoading(
                            true,
                        );


                        setError(
                            null,
                        );


                        const params = {

                            page:
                                currentPage,

                            per_page:
                                8,
                        };


                        if (
                            debouncedSearch
                        ) {

                            params.search =
                                debouncedSearch;
                        }


                        if (
                            selectedType
                            !==
                            'all'
                        ) {

                            params.vehicle_type =
                                selectedType;
                        }


                        if (
                            selectedRentalType
                            !==
                            'all'
                        ) {

                            params.rental_type =
                                selectedRentalType;
                        }


                        const {
                            data,
                        } =
                            await axios.get(
                                '/api/catalog/vehicles',
                                {
                                    params,
                                },
                            );


                        if (
                            cancelled
                        ) {

                            return;
                        }


                        setVehicles(
                            data.data
                            ??
                            [],
                        );


                        setCurrentPage(
                            data.current_page
                            ??
                            1,
                        );


                        setLastPage(
                            data.last_page
                            ??
                            1,
                        );


                        setTotal(
                            data.total
                            ??
                            0,
                        );

                    } catch (requestError) {

                        if (
                            cancelled
                        ) {

                            return;
                        }


                        console.error(
                            'Failed to load vehicles:',
                            requestError,
                        );


                        setVehicles(
                            [],
                        );


                        setError(
                            requestError.response?.data?.message
                            ??
                            'Unable to load vehicles at the moment.',
                        );

                    } finally {

                        if (
                            !cancelled
                        ) {

                            setLoading(
                                false,
                            );
                        }
                    }
                };


            loadVehicles();


            return () => {

                cancelled =
                    true;
            };

        },
        [
            currentPage,
            debouncedSearch,
            selectedType,
            selectedRentalType,
        ],
    );


    /*
    |--------------------------------------------------------------------------
    | PAGE CHANGE
    |--------------------------------------------------------------------------
    */

    const changePage =
        page => {

            if (
                page < 1
                ||
                page > lastPage
                ||
                page === currentPage
            ) {

                return;
            }


            setCurrentPage(
                page,
            );


            window.scrollTo({
                top:
                    360,

                behavior:
                    'smooth',
            });
        };


    return (

        <PublicLayout>

            <Head
                title="Vehicles"
            />


            <div className="relative min-h-screen overflow-hidden bg-white">


                {/* ============================================================
                    HERO
                ============================================================ */}

                <div className="relative flex h-[55vh] min-h-[480px] items-center justify-center overflow-hidden">

                    <div className="absolute inset-0">

                        <img
                            src="https://images.pexels.com/photos/11749471/pexels-photo-11749471.jpeg"
                            className="h-full w-full object-cover"
                            alt="Travel vehicles in Sri Lanka"
                        />


                        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/30 to-white" />

                    </div>


                    <div className="relative z-10 max-w-4xl px-4 pb-16 pt-32 text-center">

                        <motion.span
                            initial={{
                                opacity:
                                    0,

                                y:
                                    20,
                            }}
                            animate={{
                                opacity:
                                    1,

                                y:
                                    0,
                            }}
                            className="mb-4 block text-[10px] font-black uppercase tracking-[0.4em] text-cyan-400"
                        >
                            Travel Your Way
                        </motion.span>


                        <motion.h1
                            initial={{
                                opacity:
                                    0,

                                y:
                                    20,
                            }}
                            animate={{
                                opacity:
                                    1,

                                y:
                                    0,
                            }}
                            transition={{
                                delay:
                                    0.1,
                            }}
                            className="mb-6 text-5xl font-bold leading-tight text-white md:text-7xl"
                        >

                            Ready For The{' '}

                            <span className="text-cyan-400">
                                Road
                            </span>

                        </motion.h1>


                        <p className="mx-auto max-w-2xl text-lg font-medium text-white/80 md:text-xl">

                            From scooters and tuk-tuks to safari jeeps, SUVs and passenger vans, find the right ride for every Sri Lankan adventure.

                        </p>

                    </div>

                </div>


                {/* ============================================================
                    CONTENT
                ============================================================ */}

                <main className="relative z-20 mx-auto -mt-12 max-w-full px-6 pb-32 lg:px-12">


                    {/* SEARCH + FILTERS */}

                    <div className="mb-12 rounded-[2.5rem] border border-white/50 bg-white/80 p-8 shadow-2xl backdrop-blur-xl">

                        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_260px_260px]">


                            {/* SEARCH */}

                            <div className="relative">

                                <svg
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    className="absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
                                >
                                    <circle
                                        cx="11"
                                        cy="11"
                                        r="8"
                                    />

                                    <path
                                        d="m21 21-4.3-4.3"
                                    />
                                </svg>


                                <input
                                    type="text"
                                    value={
                                        searchTerm
                                    }
                                    onChange={
                                        event =>
                                            setSearchTerm(
                                                event.target.value
                                            )
                                    }
                                    placeholder="Search vehicles, locations or providers..."
                                    className="h-16 w-full rounded-[1.5rem] border border-gray-100 bg-gray-50/50 pl-14 pr-5 text-sm font-semibold text-gray-700 outline-none transition-all duration-300 placeholder:text-gray-400 focus:border-cyan-500 focus:bg-white focus:ring-4 focus:ring-cyan-500/10"
                                />

                            </div>


                            {/* VEHICLE TYPE */}

                            <div className="relative">

                                <select
                                    value={
                                        selectedType
                                    }
                                    onChange={
                                        event =>
                                            changeVehicleType(
                                                event.target.value
                                            )
                                    }
                                    className="h-16 w-full cursor-pointer appearance-none rounded-[1.5rem] border border-gray-100 bg-gray-50/50 bg-none px-5 pr-12 font-bold text-gray-700 outline-none transition-all duration-300 [background-image:none] focus:border-cyan-500 focus:bg-white focus:ring-4 focus:ring-cyan-500/10"
                                >

                                    <option value="all">
                                        All Vehicle Types
                                    </option>


                                    {
                                        VEHICLE_TYPES.map(
                                            option => (

                                                <option
                                                    key={
                                                        option.value
                                                    }
                                                    value={
                                                        option.value
                                                    }
                                                >
                                                    {
                                                        option.label
                                                    }
                                                </option>
                                            )
                                        )
                                    }

                                </select>


                                <svg
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    className="pointer-events-none absolute right-5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                                >
                                    <path
                                        d="m6 9 6 6 6-6"
                                    />
                                </svg>

                            </div>


                            {/* RENTAL TYPE */}

                            <div className="relative">

                                <select
                                    value={
                                        selectedRentalType
                                    }
                                    onChange={
                                        event =>
                                            changeRentalType(
                                                event.target.value
                                            )
                                    }
                                    className="h-16 w-full cursor-pointer appearance-none rounded-[1.5rem] border border-gray-100 bg-gray-50/50 bg-none px-5 pr-12 font-bold text-gray-700 outline-none transition-all duration-300 [background-image:none] focus:border-cyan-500 focus:bg-white focus:ring-4 focus:ring-cyan-500/10"
                                >

                                    {
                                        RENTAL_TYPES.map(
                                            option => (

                                                <option
                                                    key={
                                                        option.value
                                                    }
                                                    value={
                                                        option.value
                                                    }
                                                >
                                                    {
                                                        option.label
                                                    }
                                                </option>
                                            )
                                        )
                                    }

                                </select>


                                <svg
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    className="pointer-events-none absolute right-5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                                >
                                    <path
                                        d="m6 9 6 6 6-6"
                                    />
                                </svg>

                            </div>

                        </div>

                    </div>


                    {/* RESULT COUNT */}

                    {
                        !loading
                        &&
                        !error
                        &&
                        (

                            <div className="mb-7">

                                <p className="text-sm font-semibold text-slate-500">

                                    <span className="font-black text-slate-900">
                                        {
                                            total
                                        }
                                    </span>

                                    {
                                        total === 1
                                            ? ' vehicle found'
                                            : ' vehicles found'
                                    }

                                </p>

                            </div>
                        )
                    }


                    {/* ERROR */}

                    {
                        error
                        &&
                        (

                            <div className="rounded-[2rem] border border-red-100 bg-red-50 px-6 py-10 text-center">

                                <h3 className="font-black text-red-800">
                                    Unable to load vehicles
                                </h3>


                                <p className="mt-2 text-sm text-red-600">
                                    {
                                        error
                                    }
                                </p>

                            </div>
                        )
                    }


                    {/* LOADING */}

                    {
                        loading
                        &&
                        (

                            <div className="flex min-h-[360px] items-center justify-center">

                                <div className="text-center">

                                    <div className="mx-auto h-11 w-11 animate-spin rounded-full border-4 border-cyan-100 border-t-cyan-500" />


                                    <p className="mt-4 text-sm font-semibold text-slate-500">
                                        Finding vehicles...
                                    </p>

                                </div>

                            </div>
                        )
                    }


                    {/* RESULTS */}

                    <AnimatePresence
                        mode="wait"
                    >

                        {
                            !loading
                            &&
                            !error
                            &&
                            (

                                <motion.div
                                    key={
                                        `${currentPage}-${debouncedSearch}-${selectedType}-${selectedRentalType}`
                                    }
                                    initial={{
                                        opacity:
                                            0,
                                    }}
                                    animate={{
                                        opacity:
                                            1,
                                    }}
                                >

                                    {
                                        vehicles.length > 0
                                            ? (

                                                <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">

                                                    {
                                                        vehicles.map(
                                                            vehicle => (

                                                                <VehicleCard
                                                                    key={
                                                                        vehicle.id
                                                                    }
                                                                    vehicle={
                                                                        vehicle
                                                                    }
                                                                    onClick={
                                                                        () =>
                                                                            router.visit(
                                                                                `/vehicles/${vehicle.id}`,
                                                                            )
                                                                    }
                                                                />

                                                            ),
                                                        )
                                                    }

                                                </div>
                                            )

                                            : (

                                                <div className="py-24 text-center">

                                                    <div className="mb-6 text-5xl">
                                                        🚙
                                                    </div>


                                                    <h3 className="text-2xl font-bold text-slate-900">
                                                        No vehicles found
                                                    </h3>


                                                    <p className="mt-2 text-slate-500">
                                                        Try another vehicle type, rental option or search term.
                                                    </p>

                                                </div>
                                            )
                                    }


                                    <Pagination
                                        currentPage={
                                            currentPage
                                        }
                                        totalPages={
                                            lastPage
                                        }
                                        onChange={
                                            changePage
                                        }
                                    />

                                </motion.div>
                            )
                        }

                    </AnimatePresence>

                </main>

            </div>

        </PublicLayout>
    );
}


/*
|--------------------------------------------------------------------------
| PAGINATION
|--------------------------------------------------------------------------
*/

function Pagination({
    currentPage,
    totalPages,
    onChange,
}) {

    if (
        totalPages <= 1
    ) {

        return null;
    }


    const pages =
        [];


    for (
        let page = 1;
        page <= totalPages;
        page += 1
    ) {

        pages.push(
            page,
        );
    }


    return (

        <div className="mt-14 flex flex-wrap items-center justify-center gap-2">

            <button
                type="button"
                disabled={
                    currentPage <= 1
                }
                onClick={
                    () =>
                        onChange(
                            currentPage - 1,
                        )
                }
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-600 transition hover:border-cyan-300 hover:text-cyan-600 disabled:cursor-not-allowed disabled:opacity-40"
            >
                Previous
            </button>


            {
                pages.map(
                    page => (

                        <button
                            key={
                                page
                            }
                            type="button"
                            onClick={
                                () =>
                                    onChange(
                                        page,
                                    )
                            }
                            className={
                                page === currentPage
                                    ? 'h-10 min-w-10 rounded-xl bg-cyan-500 px-3 text-sm font-black text-white shadow-lg shadow-cyan-500/20'
                                    : 'h-10 min-w-10 rounded-xl border border-slate-200 bg-white px-3 text-sm font-black text-slate-600 transition hover:border-cyan-300 hover:text-cyan-600'
                            }
                        >
                            {
                                page
                            }
                        </button>

                    )
                )
            }


            <button
                type="button"
                disabled={
                    currentPage >= totalPages
                }
                onClick={
                    () =>
                        onChange(
                            currentPage + 1,
                        )
                }
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-600 transition hover:border-cyan-300 hover:text-cyan-600 disabled:cursor-not-allowed disabled:opacity-40"
            >
                Next
            </button>

        </div>
    );
}