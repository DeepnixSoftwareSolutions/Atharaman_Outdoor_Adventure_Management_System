import {
    Head,
    router
} from '@inertiajs/react';

import axios from 'axios';

import {
    AnimatePresence,
    motion
} from 'framer-motion';

import {
    useEffect,
    useState
} from 'react';


import PublicLayout from '@/Layouts/PublicLayout';

import RestaurantCard from '@/Components/Public/Catalog/RestaurantCard';

import SearchAndFilter from '@/Components/Public/Catalog/SearchAndFilter';


const TYPE_FILTERS = [

    {
        value:
            'restaurant',

        label:
            'Restaurant'
    },

    {
        value:
            'cafe',

        label:
            'Cafe'
    },

    {
        value:
            'local_eatery',

        label:
            'Local Eatery'
    },

    {
        value:
            'bakery',

        label:
            'Bakery'
    },

    {
        value:
            'street_food',

        label:
            'Street Food'
    },
];


export default function Restaurants() {

    const [
        restaurants,
        setRestaurants
    ] =
        useState([]);


    const [
        searchTerm,
        setSearchTerm
    ] =
        useState('');


    const [
        debouncedSearch,
        setDebouncedSearch
    ] =
        useState('');


    const [
        selectedBudget,
        setSelectedBudget
    ] =
        useState(
            'all'
        );


    const [
        currentPage,
        setCurrentPage
    ] =
        useState(
            1
        );


    const [
        lastPage,
        setLastPage
    ] =
        useState(
            1
        );


    const [
        total,
        setTotal
    ] =
        useState(
            0
        );


    const [
        loading,
        setLoading
    ] =
        useState(
            true
        );


    const [
        error,
        setError
    ] =
        useState(
            null
        );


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
                            searchTerm.trim()
                        );


                        setCurrentPage(
                            1
                        );
                    },
                    350
                );


            return () =>
                clearTimeout(
                    timeout
                );

        },
        [
            searchTerm
        ]
    );


    /*
    |--------------------------------------------------------------------------
    | RESET PAGE WHEN FILTER CHANGES
    |--------------------------------------------------------------------------
    */

    useEffect(
        () => {

            setCurrentPage(
                1
            );

        },
        [
            selectedBudget
        ]
    );


    /*
    |--------------------------------------------------------------------------
    | LOAD RESTAURANTS
    |--------------------------------------------------------------------------
    */

    useEffect(
        () => {

            let cancelled =
                false;


            const loadRestaurants =
                async () => {

                    try {

                        setLoading(
                            true
                        );


                        setError(
                            null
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
                            selectedBudget
                            !==
                            'all'
                        ) {

                            params.restaurant_type =
                                selectedBudget;
                        }


                        const {
                            data
                        } =
                            await axios.get(
                                '/api/catalog/restaurants',
                                {
                                    params
                                }
                            );


                        if (
                            cancelled
                        ) {

                            return;
                        }


                        setRestaurants(
                            data.data
                            ??
                            []
                        );


                        setCurrentPage(
                            data.current_page
                            ??
                            1
                        );


                        setLastPage(
                            data.last_page
                            ??
                            1
                        );


                        setTotal(
                            data.total
                            ??
                            0
                        );

                    } catch (requestError) {

                        if (
                            cancelled
                        ) {

                            return;
                        }


                        console.error(
                            'Failed to load restaurants:',
                            requestError
                        );


                        setRestaurants(
                            []
                        );


                        setError(
                            requestError.response?.data?.message
                            ??
                            'Unable to load restaurants at the moment.'
                        );

                    } finally {

                        if (
                            !cancelled
                        ) {

                            setLoading(
                                false
                            );
                        }
                    }
                };


            loadRestaurants();


            return () => {

                cancelled =
                    true;
            };

        },
        [
            currentPage,
            debouncedSearch,
            selectedBudget
        ]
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
                page
            );


            window.scrollTo({
                top:
                    420,

                behavior:
                    'smooth'
            });
        };


    return (

        <PublicLayout>

            <Head
                title="Restaurants & Cafes"
            />


            <div className="relative min-h-screen overflow-hidden bg-white">


                {/* ============================================================
                    HERO
                ============================================================ */}

                <div className="relative flex h-[55vh] min-h-[480px] items-center justify-center overflow-hidden">

                    <div className="absolute inset-0">

                        <img
                            src="https://images.pexels.com/photos/262978/pexels-photo-262978.jpeg?auto=compress&cs=tinysrgb&w=1600"
                            className="h-full w-full object-cover"
                            alt="Sri Lankan restaurants and cafes"
                        />


                        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/30 to-white" />

                    </div>


                    <div className="relative z-10 max-w-4xl px-4 pb-16 pt-32 text-center">

                        <motion.span
                            initial={{
                                opacity:
                                    0,

                                y:
                                    20
                            }}
                            animate={{
                                opacity:
                                    1,

                                y:
                                    0
                            }}
                            className="mb-4 block text-[10px] font-black uppercase tracking-[0.4em] text-emerald-400"
                        >
                            Taste Sri Lanka
                        </motion.span>


                        <motion.h1
                            initial={{
                                opacity:
                                    0,

                                y:
                                    20
                            }}
                            animate={{
                                opacity:
                                    1,

                                y:
                                    0
                            }}
                            transition={{
                                delay:
                                    0.1
                            }}
                            className="mb-6 text-5xl font-bold leading-tight text-white md:text-7xl"
                        >

                            Restaurants &amp;{' '}

                            <span className="text-emerald-400">
                                Cafes
                            </span>

                        </motion.h1>


                        <p className="mx-auto max-w-2xl text-lg font-medium text-white/80 md:text-xl">

                            Discover authentic local eateries, scenic cafes, street food stalls, and memorable dining along your Sri Lankan trail.

                        </p>

                    </div>

                </div>


                {/* ============================================================
                    CONTENT
                ============================================================ */}

                <main className="relative z-20 mx-auto -mt-12 max-w-full px-6 pb-32 lg:px-12">


                    {/* SEARCH + FILTER */}

                    <div className="mb-12 rounded-[2.5rem] border border-white/50 bg-white/80 p-8 shadow-2xl backdrop-blur-xl">

                        <SearchAndFilter
                            searchTerm={
                                searchTerm
                            }
                            onSearchChange={
                                setSearchTerm
                            }
                            selectedFilter={
                                selectedBudget
                            }
                            onFilterChange={
                                setSelectedBudget
                            }
                            filterOptions={
                                TYPE_FILTERS
                            }
                            filterLabel="All Categories"
                            placeholder="Search restaurants, cafes, cuisines or addresses..."
                        />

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
                                            ? ' restaurant found'
                                            : ' restaurants found'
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
                                    Unable to load restaurants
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

                                    <div className="mx-auto h-11 w-11 animate-spin rounded-full border-4 border-emerald-100 border-t-emerald-500" />


                                    <p className="mt-4 text-sm font-semibold text-slate-500">
                                        Finding restaurants &amp; cafes...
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
                                        `${currentPage}-${debouncedSearch}-${selectedBudget}`
                                    }
                                    initial={{
                                        opacity:
                                            0
                                    }}
                                    animate={{
                                        opacity:
                                            1
                                    }}
                                >

                                    {
                                        restaurants.length > 0
                                            ? (

                                                <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">

                                                    {
                                                        restaurants.map(
                                                            restaurant => (

                                                                <RestaurantCard
                                                                    key={
                                                                        restaurant.id
                                                                    }
                                                                    restaurant={
                                                                        restaurant
                                                                    }
                                                                    onClick={
                                                                        () =>
                                                                            router.visit(
                                                                                `/restaurants/${restaurant.id}`
                                                                            )
                                                                    }
                                                                />

                                                            )
                                                        )
                                                    }

                                                </div>
                                            )

                                            : (

                                                <div className="py-24 text-center">

                                                    <div className="mb-6 text-5xl">
                                                        🍽️
                                                    </div>


                                                    <h3 className="text-2xl font-bold text-slate-900">
                                                        No restaurants or cafes found
                                                    </h3>


                                                    <p className="mt-2 text-slate-500">
                                                        Try another name, cuisine, address, or category.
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
    onChange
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
                    totalPages
            },
            (
                _,
                index
            ) =>
                index + 1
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
                            currentPage - 1
                        )
                }
                className="rounded-2xl border-2 border-gray-100 bg-white px-6 py-3 font-bold transition hover:border-emerald-200 hover:text-emerald-600 disabled:cursor-not-allowed disabled:opacity-30"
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
                                        page
                                    )
                            }
                            className={
                                `h-12 w-12 rounded-2xl font-black transition ${
                                    currentPage
                                    ===
                                    page
                                        ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20'
                                        : 'border-2 border-gray-100 bg-white text-gray-600 hover:border-emerald-200 hover:text-emerald-600'
                                }`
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
                    currentPage
                    ===
                    totalPages
                }
                onClick={
                    () =>
                        onChange(
                            currentPage + 1
                        )
                }
                className="rounded-2xl border-2 border-gray-100 bg-white px-6 py-3 font-bold transition hover:border-emerald-200 hover:text-emerald-600 disabled:cursor-not-allowed disabled:opacity-30"
            >
                Next
            </button>

        </div>
    );
}