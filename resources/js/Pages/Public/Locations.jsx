import {
    Head,
    router,
    usePage,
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

import LocationCard from '@/Components/Public/Catalog/LocationCard';
import SearchAndFilter from '@/Components/Public/Catalog/SearchAndFilter';


const filters = [

    {
        value:
            'mountain_trek',

        label:
            'Mountain Treks',
    },

    {
        value:
            'waterfall',

        label:
            'Waterfalls',
    },

    {
        value:
            'tea_estate',

        label:
            'Tea Estates',
    },

    {
        value:
            'lake_reservoir',

        label:
            'Lakes & Reservoirs',
    },

    {
        value:
            'beach_coastal',

        label:
            'Beaches',
    },

    {
        value:
            'wildlife_safari',

        label:
            'Wildlife & Safari',
    },

    {
        value:
            'rainforest',

        label:
            'Rainforests',
    },

    {
        value:
            'ancient_ruins',

        label:
            'Ancient Ruins',
    },

    {
        value:
            'religious_site',

        label:
            'Religious Sites',
    },

    {
        value:
            'botanical_garden',

        label:
            'Botanical Gardens',
    },

    {
        value:
            'urban_city',

        label:
            'Cities',
    },

    {
        value:
            'campsite',

        label:
            'Campsites',
    },

    {
        value:
            'village_getaway',

        label:
            'Village Getaways',
    },
];


export default function Locations() {

    const {
        auth,
    } =
        usePage().props;


    const [
        locations,
        setLocations,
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
        selectedFilter,
        setSelectedFilter,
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
    | FILTER CHANGE
    |--------------------------------------------------------------------------
    */

    const changeFilter =
        value => {

            setSelectedFilter(
                value,
            );

            setCurrentPage(
                1,
            );
        };


    /*
    |--------------------------------------------------------------------------
    | LOAD LOCATIONS
    |--------------------------------------------------------------------------
    */

    useEffect(
        () => {

            let cancelled =
                false;


            const load =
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
                            selectedFilter
                            !==
                            'all'
                        ) {

                            params.type =
                                selectedFilter;
                        }


                        const {
                            data,
                        } =
                            await axios.get(
                                '/api/catalog/locations',
                                {
                                    params,
                                },
                            );


                        if (
                            cancelled
                        ) {

                            return;
                        }


                        setLocations(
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

                    }
                    catch (
                        requestError
                    ) {

                        if (
                            cancelled
                        ) {

                            return;
                        }


                        console.error(
                            'Failed to load locations:',
                            requestError,
                        );


                        setLocations(
                            [],
                        );


                        setError(
                            requestError.response?.data?.message
                            ??
                            'Unable to load locations at the moment.',
                        );

                    }
                    finally {

                        if (
                            !cancelled
                        ) {

                            setLoading(
                                false,
                            );
                        }
                    }
                };


            load();


            return () => {

                cancelled =
                    true;
            };

        },
        [
            currentPage,
            debouncedSearch,
            selectedFilter,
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
                    420,

                behavior:
                    'smooth',
            });
        };


    return (

        <PublicLayout>

            <Head
                title="Explore Locations"
            />


            <div className="relative min-h-screen overflow-hidden bg-white">


                <div className="absolute right-0 top-0 -z-10 h-[500px] w-[500px] -translate-y-1/2 translate-x-1/2 rounded-full bg-sky-100/50 blur-3xl" />


                {/* HERO */}

                <div className="relative flex h-[55vh] min-h-[480px] items-center justify-center overflow-hidden">

                    <div className="absolute inset-0">

                        <img
                            src="https://images.pexels.com/photos/4769075/pexels-photo-4769075.jpeg"
                            className="h-full w-full object-cover"
                            alt="Sri Lankan Landscape"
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
                            className="mb-4 block text-[10px] font-black uppercase tracking-[0.4em] text-orange-400"
                        >
                            Explore Sri Lanka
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

                            Discover Your Next

                            <span className="text-orange-500">
                                {' '}
                                Adventure
                            </span>

                        </motion.h1>


                        <p className="mx-auto max-w-2xl text-lg font-medium text-white/80 md:text-xl">

                            {
                                auth?.user
                                    ? 'Discover destinations for your journey across Sri Lanka.'
                                    : 'Explore Sri Lanka’s highest-rated destinations, from misty mountains to golden shores.'
                            }

                        </p>

                    </div>

                </div>


                {/* CONTENT */}

                <main className="relative z-20 mx-auto -mt-12 max-w-full px-6 pb-32 lg:px-12">


                    {/* SEARCH */}

                    <div className="mb-12 rounded-[2.5rem] border border-white/50 bg-white/80 p-8 shadow-2xl backdrop-blur-xl">

                        <SearchAndFilter
                            searchTerm={
                                searchTerm
                            }
                            onSearchChange={
                                setSearchTerm
                            }
                            selectedFilter={
                                selectedFilter
                            }
                            onFilterChange={
                                changeFilter
                            }
                            filterOptions={
                                filters
                            }
                            filterLabel="All Location Types"
                            placeholder="Search locations, districts or provinces..."
                        />

                    </div>


                    {/* RESULT COUNT */}

                    {
                        !loading
                        &&
                        !error
                        &&
                        (

                            <div className="mb-7 flex items-center justify-between gap-4">

                                <p className="text-sm font-semibold text-slate-500">

                                    <span className="font-black text-slate-900">
                                        {
                                            total
                                        }
                                    </span>

                                    {
                                        total === 1
                                            ? ' destination found'
                                            : ' destinations found'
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
                                    Unable to load locations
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

                                    <div className="mx-auto h-11 w-11 animate-spin rounded-full border-4 border-orange-100 border-t-orange-500" />


                                    <p className="mt-4 text-sm font-semibold text-slate-500">
                                        Finding destinations...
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
                                        `${currentPage}-${debouncedSearch}-${selectedFilter}`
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
                                        locations.length > 0
                                            ? (

                                                <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">

                                                    {
                                                        locations.map(
                                                            location => (

                                                                <LocationCard
                                                                    key={
                                                                        location.id
                                                                    }
                                                                    location={
                                                                        location
                                                                    }
                                                                    onClick={
                                                                        () =>
                                                                            router.visit(
                                                                                `/locations/${location.id}`,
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
                                                        🏔️
                                                    </div>


                                                    <h3 className="text-2xl font-bold text-slate-900">
                                                        No locations found
                                                    </h3>


                                                    <p className="mt-2 text-slate-500">
                                                        Try a different search or location type.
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
        Array.from(
            {
                length:
                    totalPages,
            },
            (
                _,
                index,
            ) =>
                index + 1,
        );


    return (

        <div className="mt-20 flex flex-wrap items-center justify-center gap-3">

            <button
                type="button"
                disabled={
                    currentPage === 1
                }
                onClick={
                    () =>
                        onChange(
                            currentPage - 1,
                        )
                }
                className="rounded-2xl border-2 border-gray-100 bg-white px-6 py-3 font-bold transition hover:border-orange-200 hover:text-orange-600 disabled:cursor-not-allowed disabled:opacity-30"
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
                                `h-12 w-12 rounded-xl font-bold transition ${
                                    currentPage
                                    ===
                                    page
                                        ? 'bg-orange-500 text-white shadow-lg'
                                        : 'border-2 border-gray-100 bg-white hover:border-orange-200 hover:text-orange-600'
                                }`
                            }
                        >
                            {
                                page
                            }
                        </button>

                    ),
                )
            }


            <button
                type="button"
                disabled={
                    currentPage
                    ===
                    totalPages
                }
                onClick={
                    () =>
                        onChange(
                            currentPage + 1,
                        )
                }
                className="rounded-2xl bg-orange-500 px-6 py-3 font-bold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-30"
            >
                Next
            </button>

        </div>
    );
}