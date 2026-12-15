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

import ShopItemCard from '@/Components/Public/Catalog/ShopItemCard';

import SearchAndFilter from '@/Components/Public/Catalog/SearchAndFilter';


const CATEGORY_FILTERS = [

    {
        value:
            'camping_gear',

        label:
            'Camping Gear'
    },

    {
        value:
            'hiking_trekking',

        label:
            'Hiking & Trekking'
    },

    {
        value:
            'water_sports',

        label:
            'Water Sports'
    },

    {
        value:
            'photography',

        label:
            'Photography'
    },

    {
        value:
            'entertainment',

        label:
            'Entertainment'
    },

    {
        value:
            'general_travel',

        label:
            'General Travel'
    },
];


export default function ShopItems() {

    const [
        items,
        setItems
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
        selectedCategory,
        setSelectedCategory
    ] =
        useState(
            'all'
        );

    const [
        selectedListingType,
        setSelectedListingType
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
    | RESET PAGE WHEN CATEGORY CHANGES
    |--------------------------------------------------------------------------
    */

    useEffect(
        () => {

            setCurrentPage(
                1
            );

        },
        [
            selectedCategory,
            selectedListingType
        ]
    );


    /*
    |--------------------------------------------------------------------------
    | LOAD ITEMS
    |--------------------------------------------------------------------------
    */

    useEffect(
        () => {

            let cancelled =
                false;


            const loadItems =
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
                            selectedCategory
                            !==
                            'all'
                        ) {

                            params.category =
                                selectedCategory;
                        }

                        if (
                            selectedListingType
                            !==
                            'all'
                        ) {

                            params.listing_type =
                                selectedListingType;
                        }


                        const {
                            data
                        } =
                            await axios.get(
                                '/api/catalog/shop-items',
                                {
                                    params
                                }
                            );


                        if (
                            cancelled
                        ) {

                            return;
                        }


                        setItems(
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
                            'Failed to load shop items:',
                            requestError
                        );


                        setItems(
                            []
                        );


                        setError(
                            requestError.response?.data?.message
                            ??
                            'Unable to load rental equipment at the moment.'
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


            loadItems();


            return () => {

                cancelled =
                    true;
            };

        },
        [
            currentPage,
            debouncedSearch,
            selectedCategory,
            selectedListingType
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
                title="Rental Gear"
            />


            <div className="relative min-h-screen overflow-hidden bg-white">


                {/* ============================================================
                    HERO
                ============================================================ */}

                <div className="relative flex h-[55vh] min-h-[480px] items-center justify-center overflow-hidden">

                    <div className="absolute inset-0">

                        <img
                            src="https://images.pexels.com/photos/37263498/pexels-photo-37263498.jpeg"
                            className="h-full w-full object-cover"
                            alt="Travel and adventure equipment"
                        />


                        <div className="absolute inset-0 bg-gradient-to-b from-black/65 via-black/35 to-white" />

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
                            className="mb-4 block text-[10px] font-black uppercase tracking-[0.4em] text-orange-400"
                        >
                            Gear Up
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

                            Adventure{' '}

                            <span className="text-orange-400">
                                Essentials
                            </span>

                        </motion.h1>


                        <p className="mx-auto max-w-2xl text-lg font-medium text-white/80 md:text-xl">

                            Rent or buy camping, trekking, photography, water-sport and travel equipment from trusted ATHARAMAN partners.

                        </p>

                    </div>

                </div>


                {/* ============================================================
                    CONTENT
                ============================================================ */}

                <main className="relative z-20 mx-auto -mt-12 max-w-full px-6 pb-32 lg:px-12">


                    {/* RENTAL / RETAIL TABS + SEARCH + FILTER */}

                    <div className="mb-12 space-y-6 rounded-[2.5rem] border border-white/50 bg-white/80 p-8 shadow-2xl backdrop-blur-xl">

                        <div className="flex flex-wrap items-center gap-3">
                            {[
                                { value: 'all', label: 'All Equipment' },
                                { value: 'rental', label: 'For Rent' },
                                { value: 'retail', label: 'For Sale (Retail)' },
                            ].map(tab => (
                                <button
                                    key={tab.value}
                                    type="button"
                                    onClick={() => setSelectedListingType(tab.value)}
                                    className={`rounded-2xl px-6 py-3 text-sm font-black transition ${
                                        selectedListingType === tab.value
                                            ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/25'
                                            : 'border border-slate-200 bg-white text-slate-600 hover:border-orange-200 hover:text-orange-600'
                                    }`}
                                >
                                    {tab.label}
                                </button>
                            ))}
                        </div>

                        <SearchAndFilter
                            searchTerm={
                                searchTerm
                            }
                            onSearchChange={
                                setSearchTerm
                            }
                            selectedFilter={
                                selectedCategory
                            }
                            onFilterChange={
                                setSelectedCategory
                            }
                            filterOptions={
                                CATEGORY_FILTERS
                            }
                            filterLabel="All Categories"
                            placeholder="Search gear, shops or equipment categories..."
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
                                            ? ' item found'
                                            : ' items found'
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
                                    Unable to load rental gear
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
                                        Finding rental equipment...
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
                                        `${currentPage}-${debouncedSearch}-${selectedCategory}`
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
                                        items.length > 0
                                            ? (

                                                <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">

                                                    {
                                                        items.map(
                                                            item => (

                                                                <ShopItemCard
                                                                    key={
                                                                        item.id
                                                                    }
                                                                    item={
                                                                        item
                                                                    }
                                                                    onClick={
                                                                        () =>
                                                                            router.visit(
                                                                                `/shop-items/${item.id}`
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
                                                        🎒
                                                    </div>


                                                    <h3 className="text-2xl font-bold text-slate-900">
                                                        No rental items found
                                                    </h3>


                                                    <p className="mt-2 text-slate-500">
                                                        Try another item name, shop, location or equipment category.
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
                                        page
                                    )
                            }
                            className={
                                `h-12 w-12 rounded-2xl font-black transition ${
                                    currentPage
                                    ===
                                    page
                                        ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/20'
                                        : 'border-2 border-gray-100 bg-white text-gray-600 hover:border-orange-200 hover:text-orange-600'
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
                className="rounded-2xl border-2 border-gray-100 bg-white px-6 py-3 font-bold transition hover:border-orange-200 hover:text-orange-600 disabled:cursor-not-allowed disabled:opacity-30"
            >
                Next
            </button>

        </div>
    );
}