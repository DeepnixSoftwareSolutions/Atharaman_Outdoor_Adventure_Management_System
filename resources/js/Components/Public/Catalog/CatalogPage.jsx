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
    useMemo,
    useState
} from 'react';

import PublicLayout from '@/Layouts/PublicLayout';

import SearchAndFilter from './SearchAndFilter';


export default function CatalogPage({
    title,
    eyebrow,
    heading,
    accentWord,
    description,
    heroImage,

    endpoint,
    detailBase,

    Card,

    filters = [],
    filterLabel,
    filterField,

    searchFields = [],

    emptyEmoji = '🔍',
    emptyTitle = 'No results found',
    emptyText = 'Try changing your search or filter.',

    accentClass = 'text-emerald-500',
    buttonClass = 'bg-emerald-500',
}) {

    const [
        data,
        setData
    ] = useState([]);


    const [
        search,
        setSearch
    ] = useState('');


    const [
        filter,
        setFilter
    ] = useState('all');


    const [
        page,
        setPage
    ] = useState(1);


    const [
        loading,
        setLoading
    ] = useState(true);


    const perPage = 8;


    useEffect(
        () => {

            axios
                .get(endpoint)
                .then(
                    response => {

                        setData(
                            response.data.data
                            ?? []
                        );
                    }
                )
                .catch(
                    error =>
                        console.error(
                            `Failed to load ${title}:`,
                            error
                        )
                )
                .finally(
                    () =>
                        setLoading(false)
                );

        },
        [
            endpoint,
            title
        ]
    );


    const filtered =
        useMemo(
            () => {

                const term =
                    search
                        .trim()
                        .toLowerCase();


                return data.filter(
                    item => {

                        const matchesSearch =
                            !term
                            ||
                            searchFields.some(
                                field => {

                                    const value =
                                        field
                                            .split('.')
                                            .reduce(
                                                (
                                                    current,
                                                    key
                                                ) =>
                                                    current?.[key],
                                                item
                                            );


                                    return String(
                                        value ?? ''
                                    )
                                        .toLowerCase()
                                        .includes(term);
                                }
                            );


                        const matchesFilter =
                            !filterField
                            ||
                            filter === 'all'
                            ||
                            item[filterField] === filter;


                        return (
                            matchesSearch
                            &&
                            matchesFilter
                        );
                    }
                );

            },
            [
                data,
                search,
                filter,
                searchFields,
                filterField
            ]
        );


    useEffect(
        () => {
            setPage(1);
        },
        [
            search,
            filter
        ]
    );


    const totalPages =
        Math.ceil(
            filtered.length
            /
            perPage
        );


    const items =
        filtered.slice(
            (page - 1) * perPage,
            page * perPage
        );


    return (

        <PublicLayout>

            <Head title={title} />


            <div className="relative min-h-screen overflow-hidden bg-white">

                <div className="relative flex h-[55vh] min-h-[480px] items-center justify-center overflow-hidden">

                    <div className="absolute inset-0">

                        <img
                            src={heroImage}
                            className="h-full w-full object-cover"
                            alt={title}
                        />

                        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/30 to-white" />

                    </div>


                    <div className="relative z-10 max-w-4xl px-4 pb-16 pt-32 text-center">

                        <motion.span
                            initial={{
                                opacity: 0,
                                y: 20
                            }}
                            animate={{
                                opacity: 1,
                                y: 0
                            }}
                            className={`mb-4 block text-[10px] font-black uppercase tracking-[0.4em] ${accentClass}`}
                        >
                            {eyebrow}
                        </motion.span>


                        <motion.h1
                            initial={{
                                opacity: 0,
                                y: 20
                            }}
                            animate={{
                                opacity: 1,
                                y: 0
                            }}
                            transition={{
                                delay: 0.1
                            }}
                            className="mb-6 text-5xl font-bold leading-tight text-white md:text-7xl"
                        >

                            {heading}{' '}

                            <span className={accentClass}>
                                {accentWord}
                            </span>

                        </motion.h1>


                        <p className="mx-auto max-w-2xl text-lg font-medium text-white/80 md:text-xl">
                            {description}
                        </p>

                    </div>

                </div>


                <main className="relative z-20 mx-auto -mt-12 max-w-full px-6 pb-32 lg:px-12">

                    <div className="mb-12 rounded-[2.5rem] border border-white/50 bg-white/80 p-8 shadow-2xl backdrop-blur-xl">

                        <SearchAndFilter
                            searchTerm={search}
                            onSearchChange={setSearch}

                            selectedFilter={filter}
                            onFilterChange={setFilter}

                            filterOptions={filters}

                            filterLabel={filterLabel}

                            showFilter={
                                Boolean(
                                    filterField
                                    &&
                                    filters.length > 0
                                )
                            }

                            placeholder={`Search ${title.toLowerCase()}...`}
                        />

                    </div>


                    <AnimatePresence mode="wait">

                        {
                            !loading
                            && (

                                <motion.div
                                    initial={{
                                        opacity: 0
                                    }}
                                    animate={{
                                        opacity: 1
                                    }}
                                >

                                    <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">

                                        {
                                            items.map(
                                                item => (

                                                    <Card
                                                        key={item.id}
                                                        {...{
                                                            [
                                                                title === 'Accommodations'
                                                                    ? 'accommodation'
                                                                    : title === 'Guides'
                                                                        ? 'guide'
                                                                        : title === 'Vehicles'
                                                                            ? 'vehicle'
                                                                            : 'item'
                                                            ]:
                                                                item
                                                        }}
                                                        onClick={
                                                            () =>
                                                                router.visit(
                                                                    `${detailBase}/${item.id}`
                                                                )
                                                        }
                                                    />

                                                )
                                            )
                                        }

                                    </div>


                                    {
                                        filtered.length === 0
                                        && (

                                            <div className="py-24 text-center">

                                                <div className="mb-6 text-5xl">
                                                    {emptyEmoji}
                                                </div>

                                                <h3 className="text-2xl font-bold text-gray-900">
                                                    {emptyTitle}
                                                </h3>

                                                <p className="mt-2 text-gray-500">
                                                    {emptyText}
                                                </p>

                                            </div>
                                        )
                                    }


                                    {
                                        totalPages > 1
                                        && (

                                            <div className="mt-20 flex items-center justify-center gap-3">

                                                <button
                                                    disabled={
                                                        page === 1
                                                    }
                                                    onClick={
                                                        () =>
                                                            setPage(
                                                                page - 1
                                                            )
                                                    }
                                                    className="rounded-2xl border-2 border-gray-100 bg-white px-6 py-3 font-bold disabled:opacity-30"
                                                >
                                                    Previous
                                                </button>


                                                {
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
                                                    ).map(
                                                        pageNumber => (

                                                            <button
                                                                key={
                                                                    pageNumber
                                                                }
                                                                onClick={
                                                                    () =>
                                                                        setPage(
                                                                            pageNumber
                                                                        )
                                                                }
                                                                className={
                                                                    `h-12 w-12 rounded-xl font-bold ${
                                                                        page === pageNumber
                                                                            ? `${buttonClass} text-white shadow-lg`
                                                                            : 'border-2 border-gray-100 bg-white'
                                                                    }`
                                                                }
                                                            >
                                                                {
                                                                    pageNumber
                                                                }
                                                            </button>

                                                        )
                                                    )
                                                }


                                                <button
                                                    disabled={
                                                        page === totalPages
                                                    }
                                                    onClick={
                                                        () =>
                                                            setPage(
                                                                page + 1
                                                            )
                                                    }
                                                    className={`${buttonClass} rounded-2xl px-6 py-3 font-bold text-white disabled:opacity-30`}
                                                >
                                                    Next
                                                </button>

                                            </div>
                                        )
                                    }

                                </motion.div>
                            )
                        }

                    </AnimatePresence>

                </main>

            </div>

        </PublicLayout>
    );
}