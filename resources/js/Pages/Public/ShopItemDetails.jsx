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
    ArrowRight,
    Boxes,
    ChevronLeft,
    ChevronRight,
    CircleDollarSign,
    ImageOff,
    MapPin,
    PackageCheck,
    PackageX,
    Star,
    Store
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


const fallbackHero =
    'https://images.pexels.com/photos/1036857/pexels-photo-1036857.jpeg?auto=compress&cs=tinysrgb&w=1600';


export default function ShopItemDetails({
    shopItemId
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
        item,
        setItem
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
    | LOAD ITEM
    |--------------------------------------------------------------------------
    */

    const loadItem =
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
                    `/api/catalog/shop-items/${shopItemId}`
                );


            setItem(
                data
            );

        } catch (requestError) {

            console.error(
                'Failed to load shop item:',
                requestError
            );


            setError(
                requestError.response?.data?.message
                ??
                'Unable to load this equipment item.'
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

            loadItem(
                true
            );

        },
        [
            shopItemId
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
                    !item?.images?.length
                ) {

                    return [
                        fallbackHero
                    ];
                }


                return item.images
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
                item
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

                        <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-orange-100 border-t-orange-500" />


                        <p className="mt-4 font-semibold text-slate-500">
                            Loading equipment...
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
        !item
    ) {

        return (

            <PublicLayout>

                <Head
                    title="Equipment"
                />


                <div className="flex min-h-[70vh] items-center justify-center bg-slate-50 px-6">

                    <div className="max-w-xl text-center">

                        <h1 className="text-3xl font-black text-slate-900">
                            Equipment unavailable
                        </h1>


                        <p className="mt-3 text-slate-500">

                            {
                                error
                                ??
                                'This equipment item could not be found.'
                            }

                        </p>


                        <button
                            type="button"
                            onClick={
                                () =>
                                    router.visit(
                                        '/shop-items'
                                    )
                            }
                            className="mt-6 rounded-xl bg-orange-500 px-5 py-3 text-sm font-black text-white transition hover:bg-orange-600"
                        >
                            Back to Equipment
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

    const shop =
        item.shop
        ??
        null;


    const profile =
        shop?.business_profile
        ??
        null;

    
    const shopItems =
        Array.isArray(
            shop?.items
        )
            ? shop.items
            : [];


    const shopImage =
        shop?.images?.find(
            image =>
                image.is_primary
        )
        ??
        shop?.images?.[0]
        ??
        null;


    const shopImageUrl =
        shopImage
            ? resolveImageUrl(
                shopImage,
                null
            )
            : null;


    const rating =
        Number(
            item.reviews_avg_rating
            ??
            0
        );


    const reviewCount =
        Number(
            item.reviews_count
            ??
            item.reviews?.length
            ??
            0
        );


    const listingType = item.listing_type ?? 'rental';

    const hasPrice =
        (listingType === 'rental' || listingType === 'both')
        && item.rental_price_per_day !== null
        && item.rental_price_per_day !== undefined
        && item.rental_price_per_day !== '';

    const hasRetailPrice =
        (listingType === 'retail' || listingType === 'both')
        && item.retail_price !== null
        && item.retail_price !== undefined
        && item.retail_price !== '';


    const inStock =
        Number(
            item.stock_quantity
            ??
            0
        ) > 0;


    return (

        <PublicLayout>

            <Head
                title={
                    item.item_name
                }
            />


            <div className="min-h-screen bg-slate-50">


                {/* ============================================================
                    EQUIPMENT HERO
                ============================================================ */}

                <section className="relative overflow-hidden bg-slate-950">

                    {/* BLURRED BACKGROUND */}

                    <div className="absolute inset-0 overflow-hidden">

                        <AnimatePresence mode="wait">

                            <motion.img
                                key={`background-${currentImage}`}
                                src={images[currentImage]}
                                alt=""
                                initial={{
                                    opacity: 0,
                                }}
                                animate={{
                                    opacity: 0.24,
                                }}
                                exit={{
                                    opacity: 0,
                                }}
                                transition={{
                                    duration: 0.5,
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
                        onClick={() =>
                            router.visit(
                                '/shop-items'
                            )
                        }
                        className="absolute left-6 top-24 z-30 rounded-2xl border border-white/20 bg-black/20 p-3 text-white backdrop-blur-md transition hover:bg-black/40 md:left-12"
                    >
                        <ArrowLeft size={22} />
                    </button>


                    <div className="relative z-10 mx-auto grid min-h-[650px] max-w-7xl items-center gap-12 px-6 pb-24 pt-32 lg:grid-cols-[420px_1fr] lg:px-8">


                        {/* PRIMARY PRODUCT IMAGE */}

                        <div className="relative mx-auto w-full max-w-[400px]">

                            <div className="relative aspect-[4/5] overflow-hidden rounded-[2.5rem] border border-white/10 bg-slate-900/40 shadow-2xl backdrop-blur-sm">

                                <AnimatePresence mode="wait">

                                    <motion.img
                                        key={currentImage}
                                        src={images[currentImage]}
                                        alt={item.item_name}
                                        initial={{
                                            opacity: 0,
                                            scale: 1.04,
                                        }}
                                        animate={{
                                            opacity: 1,
                                            scale: 1,
                                        }}
                                        exit={{
                                            opacity: 0,
                                        }}
                                        transition={{
                                            duration: 0.45,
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
                                                onClick={previousImage}
                                                className="rounded-full border border-slate-200 bg-white/90 p-2.5 text-slate-800 shadow-lg backdrop-blur-md transition hover:bg-white"
                                            >
                                                <ChevronLeft size={19} />
                                            </button>


                                            <button
                                                type="button"
                                                onClick={nextImage}
                                                className="rounded-full border border-slate-200 bg-white/90 p-2.5 text-slate-800 shadow-lg backdrop-blur-md transition hover:bg-white"
                                            >
                                                <ChevronRight size={19} />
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
                                        {currentImage + 1} / {images.length}
                                    </p>
                                )
                            }

                        </div>


                        {/* ITEM INFORMATION */}

                        <motion.div
                            initial={{
                                opacity: 0,
                                y: 25,
                            }}
                            animate={{
                                opacity: 1,
                                y: 0,
                            }}
                            className="pb-12 text-center lg:text-left"
                        >

                            <div className="flex flex-wrap justify-center gap-3 lg:justify-start">

                                <span className="rounded-full bg-orange-500 px-4 py-2 text-[10px] font-black uppercase tracking-[0.2em] text-white">

                                    {
                                        prettyValue(
                                            item.item_category
                                        )
                                    }

                                </span>


                                <span
                                    className={
                                        `rounded-full px-4 py-2 text-xs font-black ${
                                            inStock
                                                ? 'bg-emerald-500 text-white'
                                                : 'bg-red-500 text-white'
                                        }`
                                    }
                                >

                                    {
                                        inStock
                                            ? `${item.stock_quantity} Available`
                                            : 'Out of Stock'
                                    }

                                </span>


                                <span className="flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-bold text-white backdrop-blur-md">

                                    <Star
                                        size={14}
                                        className="fill-orange-400 text-orange-400"
                                    />

                                    {
                                        rating > 0
                                            ? rating.toFixed(1)
                                            : 'New'
                                    }

                                    <span className="text-white/50">
                                        ({reviewCount} reviews)
                                    </span>

                                </span>

                            </div>


                            <h1 className="mt-7 text-5xl font-black tracking-tight text-white md:text-7xl">

                                {item.item_name}

                            </h1>


                            {
                                shop?.shop_name
                                &&
                                (

                                    <div className="mt-6 flex items-center justify-center gap-2 font-semibold text-white/75 lg:justify-start">

                                        <Store
                                            size={18}
                                            className="text-orange-400"
                                        />

                                        {shop.shop_name}

                                    </div>
                                )
                            }


                            {
                                item.description
                                &&
                                (

                                    <p className="mt-7 max-w-2xl text-lg leading-8 text-white/65">

                                        {item.description}

                                    </p>
                                )
                            }


                            <div className="mt-8">

                                {
                                    hasPrice
                                        ? (

                                            <div>

                                                <p className="text-xs font-black uppercase tracking-[0.15em] text-orange-300">
                                                    Rental / Day
                                                </p>

                                                <p className="mt-1 text-3xl font-black text-white">

                                                    LKR {
                                                        Number(
                                                            item.rental_price_per_day
                                                        ).toLocaleString()
                                                    }

                                                </p>

                                            </div>
                                        )

                                        : (

                                            <p className="text-lg font-black text-white">
                                                Contact for pricing
                                            </p>
                                        )
                                }

                            </div>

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


                            {/* ABOUT */}

                            <section className="rounded-[2.5rem] border border-white bg-white p-8 shadow-xl md:p-10">

                                <div className="mb-7 flex items-center gap-4">

                                    <div className="rounded-2xl bg-orange-100 p-4 text-orange-600">

                                        <Boxes
                                            size={27}
                                        />

                                    </div>


                                    <div>

                                        <p className="text-xs font-black uppercase tracking-[0.2em] text-orange-500">
                                            Equipment Details
                                        </p>


                                        <h2 className="mt-1 text-3xl font-black text-slate-900">
                                            Ready for Your Adventure
                                        </h2>

                                    </div>

                                </div>


                                <p className="text-lg leading-9 text-slate-600">

                                    {
                                        item.description
                                        ??
                                        'Travel and adventure equipment available for rental.'
                                    }

                                </p>


                                <div className="mt-9 grid gap-4 sm:grid-cols-2">

                                    <InfoCard
                                        icon={
                                            CircleDollarSign
                                        }
                                        label={
                                            hasPrice && hasRetailPrice
                                                ? 'Rent / Buy Price'
                                                : hasRetailPrice
                                                    ? 'Retail Price (Buy)'
                                                    : 'Rental Price / Day'
                                        }
                                        value={
                                            hasPrice && hasRetailPrice
                                                ? `Rent: LKR ${Number(item.rental_price_per_day).toLocaleString()}/day • Buy: LKR ${Number(item.retail_price).toLocaleString()}`
                                                : hasRetailPrice
                                                    ? `LKR ${Number(item.retail_price).toLocaleString()}`
                                                    : hasPrice
                                                        ? `LKR ${Number(item.rental_price_per_day).toLocaleString()}`
                                                        : 'Contact for pricing'
                                        }
                                    />


                                    <InfoCard
                                        icon={
                                            inStock
                                                ? PackageCheck
                                                : PackageX
                                        }
                                        label="Availability"
                                        value={
                                            inStock
                                                ? `${item.stock_quantity} units available`
                                                : 'Currently out of stock'
                                        }
                                    />


                                    <InfoCard
                                        icon={
                                            Boxes
                                        }
                                        label="Category"
                                        value={
                                            prettyValue(
                                                item.item_category
                                            )
                                        }
                                    />


                                    <InfoCard
                                        icon={
                                            Store
                                        }
                                        label="Rental Shop"
                                        value={
                                            shop?.shop_name
                                            ??
                                            'ATHARAMAN Partner'
                                        }
                                    />

                                </div>

                            </section>


                            {/* SHOP LOCATION */}

                            {
                                shop
                                &&
                                (

                                    <section className="rounded-[2.5rem] border border-white bg-white p-8 shadow-xl md:p-10">

                                        <div className="flex items-start gap-4">

                                            <div className="rounded-2xl bg-orange-100 p-4 text-orange-600">

                                                <MapPin
                                                    size={25}
                                                />

                                            </div>


                                            <div>

                                                <p className="text-xs font-black uppercase tracking-[0.2em] text-orange-500">
                                                    Pickup Location
                                                </p>


                                                <h2 className="mt-1 text-2xl font-black text-slate-900">

                                                    {
                                                        shop.shop_name
                                                    }

                                                </h2>


                                                <p className="mt-3 text-sm leading-7 text-slate-500">

                                                    {
                                                        shop.address
                                                        ??
                                                        'Shop address not provided.'
                                                    }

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


                                {/* DIRECT ITEM INTERACTIONS */}

                                <ListingInteractionPanel
                                    entityType="shop_item"
                                    entityId={
                                        item.id
                                    }
                                    title="Contact About This Item"
                                    contactOptions={
                                        item.contact_options
                                        ??
                                        {}
                                    }
                                />


                                {/* SHOP */}

                                {
                                    shop
                                    &&
                                    (

                                        <section className="rounded-[2rem] bg-white p-7 shadow-xl">

                                            <p className="text-xs font-black uppercase tracking-[0.15em] text-slate-400">
                                                Available From
                                            </p>


                                            <h3 className="mt-2 text-xl font-black text-slate-900">

                                                {
                                                    shop.shop_name
                                                }

                                            </h3>


                                            {
                                                profile?.display_name
                                                &&
                                                (

                                                    <p className="mt-2 text-sm font-bold text-orange-600">

                                                        {
                                                            profile.display_name
                                                        }

                                                    </p>
                                                )
                                            }


                                            {
                                                profile?.description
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
                                                shop.address
                                                &&
                                                (

                                                    <div className="mt-5 flex items-start gap-2 text-sm text-slate-500">

                                                        <MapPin
                                                            size={16}
                                                            className="mt-0.5 shrink-0 text-orange-500"
                                                        />

                                                        {
                                                            shop.address
                                                        }

                                                    </div>
                                                )
                                            }

                                        </section>
                                    )
                                }


                                {/* PRICE */}

                                <section className="space-y-4 rounded-[2rem] border border-orange-100 bg-orange-50 p-7">
                                    {hasPrice && (
                                        <div>
                                            <p className="text-xs font-black uppercase tracking-[0.15em] text-blue-600">
                                                Rental / Day
                                            </p>
                                            <p className="mt-1 text-3xl font-black text-slate-900">
                                                LKR {Number(item.rental_price_per_day).toLocaleString()}
                                            </p>
                                        </div>
                                    )}

                                    {hasRetailPrice && (
                                        <div>
                                            <p className="text-xs font-black uppercase tracking-[0.15em] text-amber-600">
                                                Buy (Retail Price)
                                            </p>
                                            <p className="mt-1 text-3xl font-black text-slate-900">
                                                LKR {Number(item.retail_price).toLocaleString()}
                                            </p>
                                        </div>
                                    )}

                                    {!hasPrice && !hasRetailPrice && (
                                        <p className="text-xl font-black text-slate-900">
                                            Contact for pricing
                                        </p>
                                    )}

                                    {item.shop?.id && (
                                        <button
                                            type="button"
                                            onClick={() => router.visit(`/shops/${item.shop.id}`)}
                                            className="mt-2 inline-flex w-full items-center justify-center rounded-xl bg-slate-900 px-4 py-3 text-xs font-black text-white transition hover:bg-slate-800"
                                        >
                                            Visit {item.shop.shop_name}
                                        </button>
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

                                    <p className="text-xs font-black uppercase tracking-[0.2em] text-orange-500">
                                        Gallery
                                    </p>


                                    <h2 className="mt-2 text-4xl font-black tracking-tight text-slate-900">
                                        Equipment Images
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
                                                            `${item.item_name} ${index + 1}`
                                                        }
                                                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                                                    />

                                                </button>

                                            )
                                        )
                                    }

                                </div>

                            </section>
                        )
                    }


                    {/* ========================================================
                        SHOPFRONT
                    ======================================================== */}

                    {
                        shop
                        &&
                        (

                            <section>

                                <div className="mb-7">

                                    <p className="text-xs font-black uppercase tracking-[0.2em] text-orange-500">
                                        Shopfront
                                    </p>


                                    <h2 className="mt-2 text-4xl font-black tracking-tight text-slate-900">
                                        More From {shop.shop_name}
                                    </h2>


                                    <p className="mt-3 max-w-3xl text-slate-500">
                                        Browse other travel and adventure equipment available in the this shop.
                                    </p>

                                </div>


                                <div className="overflow-hidden rounded-[2.5rem] border border-slate-100 bg-white shadow-xl">


                                    {/* ============================================================
                                        SHOP HEADER
                                    ============================================================ */}

                                    <div className="grid gap-0 lg:grid-cols-[340px_1fr]">


                                        {/* SHOP IMAGE */}

                                        <div className="relative min-h-[280px] overflow-hidden bg-slate-900">

                                            {
                                                shopImageUrl
                                                    ? (

                                                        <img
                                                            src={
                                                                shopImageUrl
                                                            }
                                                            alt={
                                                                shop.shop_name
                                                            }
                                                            className="absolute inset-0 h-full w-full object-cover"
                                                        />
                                                    )

                                                    : (

                                                        <div className="absolute inset-0 flex items-center justify-center">

                                                            <div className="text-center text-white/50">

                                                                <Store
                                                                    size={44}
                                                                    className="mx-auto"
                                                                />


                                                                <p className="mt-3 text-sm font-bold">
                                                                    Shop image unavailable
                                                                </p>

                                                            </div>

                                                        </div>
                                                    )
                                            }


                                            <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent" />


                                            <div className="absolute bottom-6 left-6 right-6">

                                                <h3 className="mt-2 text-2xl font-black text-white">
                                                    {
                                                        shop.shop_name
                                                    }
                                                </h3>

                                            </div>

                                        </div>


                                        {/* SHOP DETAILS */}

                                        <div className="flex flex-col justify-center p-8 md:p-10">

                                            {
                                                profile?.display_name
                                                &&
                                                (

                                                    <div>

                                                        <p className="text-xs font-black uppercase tracking-[0.18em] text-slate-400">
                                                            Managed By
                                                        </p>


                                                        <p className="mt-2 text-xl font-black text-slate-900">
                                                            {
                                                                profile.display_name
                                                            }
                                                        </p>

                                                    </div>
                                                )
                                            }


                                            {
                                                profile?.description
                                                &&
                                                (

                                                    <p className="mt-5 max-w-2xl text-sm leading-7 text-slate-500">
                                                        {
                                                            profile.description
                                                        }
                                                    </p>
                                                )
                                            }


                                            {
                                                shop.address
                                                &&
                                                (

                                                    <div className="mt-6 flex items-start gap-3 rounded-2xl bg-slate-50 p-5">

                                                        <MapPin
                                                            size={20}
                                                            className="mt-0.5 shrink-0 text-orange-500"
                                                        />


                                                        <div>

                                                            <p className="text-xs font-black uppercase tracking-wider text-slate-400">
                                                                Pickup Location
                                                            </p>


                                                            <p className="mt-1 text-sm font-semibold leading-6 text-slate-700">
                                                                {
                                                                    shop.address
                                                                }
                                                            </p>

                                                        </div>

                                                    </div>
                                                )
                                            }

                                        </div>

                                    </div>


                                    {/* ============================================================
                                        OTHER ITEMS
                                    ============================================================ */}

                                    {
                                        shopItems.length > 0
                                        &&
                                        (

                                            <div className="border-t border-slate-100 p-8 md:p-10">

                                                <div className="mb-6 flex items-end justify-between gap-4">

                                                    <div>

                                                        <p className="text-xs font-black uppercase tracking-[0.18em] text-orange-500">
                                                            Available Equipment
                                                        </p>


                                                        <h3 className="mt-2 text-2xl font-black text-slate-900">
                                                            Other Items From This Shop
                                                        </h3>

                                                    </div>

                                                </div>


                                                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">

                                                    {
                                                        shopItems.map(
                                                            shopItem => (

                                                                <ShopfrontItemCard
                                                                    key={
                                                                        shopItem.id
                                                                    }
                                                                    item={
                                                                        shopItem
                                                                    }
                                                                    onClick={
                                                                        () =>
                                                                            router.visit(
                                                                                `/shop-items/${shopItem.id}`
                                                                            )
                                                                    }
                                                                />

                                                            )
                                                        )
                                                    }

                                                </div>

                                            </div>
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
                        entityType="shop_item"
                        entityId={
                            item.id
                        }
                        reviews={
                            item.reviews
                            ??
                            []
                        }
                        averageRating={
                            item.reviews_avg_rating
                            ??
                            0
                        }
                        reviewCount={
                            item.reviews_count
                            ??
                            0
                        }
                        user={
                            user
                        }
                        onSaved={
                            () =>
                                loadItem(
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

            <div className="rounded-xl bg-white p-3 text-orange-500 shadow-sm">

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


/*
|--------------------------------------------------------------------------
| SHOPFRONT ITEM CARD
|--------------------------------------------------------------------------
*/

function ShopfrontItemCard({
    item,
    onClick
}) {

    const primaryImage =
        item.images?.find(
            image =>
                image.is_primary
        )
        ??
        item.images?.[0]
        ??
        null;


    const imageUrl =
        primaryImage
            ? resolveImageUrl(
                primaryImage,
                null
            )
            : null;


    const rating =
        Number(
            item.reviews_avg_rating
            ??
            0
        );


    const listingType = item.listing_type ?? 'rental';

    const hasPrice =
        (listingType === 'rental' || listingType === 'both')
        && item.rental_price_per_day !== null
        && item.rental_price_per_day !== undefined
        && item.rental_price_per_day !== '';

    const hasRetailPrice =
        (listingType === 'retail' || listingType === 'both')
        && item.retail_price !== null
        && item.retail_price !== undefined
        && item.retail_price !== '';


    return (

        <button
            type="button"
            onClick={
                onClick
            }
            className="group overflow-hidden rounded-[1.75rem] border border-slate-100 bg-slate-50 text-left transition duration-300 hover:-translate-y-1 hover:border-orange-200 hover:bg-white hover:shadow-xl"
        >

            <div className="relative aspect-square overflow-hidden bg-slate-200">

                {
                    imageUrl
                        ? (

                            <img
                                src={
                                    imageUrl
                                }
                                alt={
                                    item.item_name
                                }
                                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                            />
                        )

                        : (

                            <div className="flex h-full items-center justify-center">

                                <ImageOff
                                    size={30}
                                    className="text-slate-300"
                                />

                            </div>
                        )
                }


                {
                    rating > 0
                    &&
                    (

                        <div className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-xs font-black text-slate-800 shadow-sm backdrop-blur">

                            <Star
                                size={11}
                                className="fill-orange-400 text-orange-400"
                            />


                            {
                                rating.toFixed(
                                    1
                                )
                            }

                        </div>
                    )
                }

            </div>


            <div className="p-5">

                <p className="text-[10px] font-black uppercase tracking-widest text-orange-500">
                    {
                        prettyValue(
                            item.item_category
                        )
                    }
                </p>


                <h4 className="mt-2 line-clamp-2 text-lg font-black text-slate-900 transition group-hover:text-orange-600">
                    {
                        item.item_name
                    }
                </h4>


                <div className="mt-4 flex items-end justify-between gap-3">

                    <div>

                        <p className="text-[9px] font-black uppercase tracking-wider text-slate-400">
                            Rental / Day
                        </p>


                        <p className="mt-1 text-sm font-black text-slate-900">

                            {
                                hasPrice
                                    ? `LKR ${Number(
                                        item.rental_price_per_day
                                    ).toLocaleString()}`
                                    : 'Contact for pricing'
                            }

                        </p>

                    </div>


                    <ArrowRight
                        size={18}
                        className="shrink-0 text-orange-500 transition-transform group-hover:translate-x-1"
                    />

                </div>

            </div>

        </button>
    );
}