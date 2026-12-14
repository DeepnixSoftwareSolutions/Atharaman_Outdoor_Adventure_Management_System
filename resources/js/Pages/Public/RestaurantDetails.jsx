import {
    Head,
    router,
    usePage
} from '@inertiajs/react';

import axios from 'axios';

import {
    motion
} from 'framer-motion';

import {
    Accessibility,
    UtensilsCrossed,
    Clock,
    Leaf,
    ShoppingBag,
    Building2,
    CircleDollarSign,
    MapPin,
    Star,
    UsersRound
} from 'lucide-react';

import {
    useEffect,
    useMemo,
    useState
} from 'react';


import PublicLayout from '@/Layouts/PublicLayout';
import ListingInteractionPanel from '@/Components/Public/Interactions/ListingInteractionPanel';
import ReviewSection from '@/Components/Public/Reviews/ReviewSection';
import ScenicMultiImageHero from '@/Components/Public/Common/ScenicMultiImageHero';
import LocationCard from '@/Components/Public/Catalog/LocationCard';
import LocationMap from '@/Components/Public/Locations/LocationMap';

import {
    prettyValue,
    resolveImageUrl
} from '@/Components/Public/Catalog/imageHelpers';


const fallbackHero =
    'https://images.pexels.com/photos/262978/pexels-photo-262978.jpeg?auto=compress&cs=tinysrgb&w=1600';


export default function RestaurantDetails({
    restaurantId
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
        restaurant,
        setRestaurant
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

    
    const [
        nearbyLocations,
        setNearbyLocations
    ] =
        useState([]);


    const [
        nearbyLocationsLoading,
        setNearbyLocationsLoading
    ] =
        useState(true);


    /*
    |--------------------------------------------------------------------------
    | LOAD RESTAURANT
    |--------------------------------------------------------------------------
    */

    const loadRestaurant =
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
                        `/api/catalog/restaurants/${restaurantId}`
                    );


                setRestaurant(
                    data
                );

            } catch (requestError) {

                console.error(
                    'Failed to load restaurant:',
                    requestError
                );


                setError(
                    requestError.response?.data?.message
                    ??
                    'Unable to load this restaurant.'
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


    /*
    |--------------------------------------------------------------------------
    | LOAD NEARBY LOCATIONS
    |--------------------------------------------------------------------------
    */

    const loadNearbyLocations =
        async () => {

            try {

                setNearbyLocationsLoading(
                    true
                );


                const {
                    data
                } =
                    await axios.get(
                        `/api/catalog/restaurants/${restaurantId}/nearby-locations`
                    );


                setNearbyLocations(
                    data.locations
                    ??
                    []
                );

            } catch (requestError) {

                console.error(
                    'Failed to load nearby restaurant locations:',
                    requestError
                );


                setNearbyLocations(
                    []
                );

            } finally {

                setNearbyLocationsLoading(
                    false
                );
            }
        };


    useEffect(
        () => {

            loadRestaurant(
                true
            );


            loadNearbyLocations();

        },
        [
            restaurantId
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
                    !restaurant?.images?.length
                ) {

                    return [
                        fallbackHero
                    ];
                }


                return restaurant.images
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
                restaurant
            ]
        );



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

                        <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-emerald-100 border-t-emerald-500" />


                        <p className="mt-4 font-semibold text-slate-500">
                            Loading restaurant...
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
        !restaurant
    ) {

        return (

            <PublicLayout>

                <Head
                    title="Restaurant"
                />


                <div className="flex min-h-[70vh] items-center justify-center bg-slate-50 px-6">

                    <div className="max-w-xl text-center">

                        <h1 className="text-3xl font-black text-slate-900">
                            Restaurant unavailable
                        </h1>


                        <p className="mt-3 text-slate-500">

                            {
                                error
                                ??
                                'This restaurant could not be found.'
                            }

                        </p>


                        <button
                            type="button"
                            onClick={
                                () =>
                                    router.visit(
                                        '/restaurants'
                                    )
                            }
                            className="mt-6 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-black text-white transition hover:bg-emerald-700"
                        >
                            Back to Restaurants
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
        restaurant.business_profile
        ??
        null;


    const rating =
        Number(
            restaurant.reviews_avg_rating
            ??
            0
        );


    const reviewCount =
        Number(
            restaurant.reviews_count
            ??
            restaurant.reviews?.length
            ??
            0
        );


    const openingHours =
        restaurant.opening_time && restaurant.closing_time
            ? `${String(restaurant.opening_time).slice(0, 5)} – ${String(restaurant.closing_time).slice(0, 5)}`
            : 'Contact for hours';


    return (

        <PublicLayout>

            <Head
                title={
                    restaurant.restaurant_name
                }
            />


            <div className="min-h-screen bg-slate-50">


                {/* ============================================================
                    HERO
                ============================================================ */}

                <ScenicMultiImageHero
                    images={images}
                    currentImage={currentImage}
                    setCurrentImage={setCurrentImage}
                    alt={restaurant.restaurant_name}
                    backHref="/restaurants"
                >

                    <motion.div
                        initial={{
                            opacity: 0,
                            y: 25
                        }}
                        animate={{
                            opacity: 1,
                            y: 0
                        }}
                    >

                        <div className="mb-5 flex flex-wrap items-center gap-3">

                            <span className="rounded-full bg-emerald-500 px-4 py-2 text-[10px] font-black uppercase tracking-[0.2em] text-white">
                                {prettyValue(restaurant.budget_tier)}
                            </span>


                            <span className="rounded-full border border-white/20 bg-black/30 px-4 py-2 text-xs font-bold text-white backdrop-blur-md">
                                {prettyValue(restaurant.restaurant_type)}
                            </span>


                            <span className="flex items-center gap-2 rounded-full border border-white/20 bg-black/30 px-4 py-2 text-xs font-bold text-white backdrop-blur-md">

                                <Star
                                    size={14}
                                    className="fill-orange-400 text-orange-400"
                                />

                                {
                                    rating > 0
                                        ? rating.toFixed(1)
                                        : 'New'
                                }

                                <span className="text-white/60">
                                    ({reviewCount} reviews)
                                </span>

                            </span>

                        </div>


                        <h1 className="max-w-5xl text-5xl font-black tracking-tight text-white drop-shadow-xl md:text-7xl">
                            {restaurant.restaurant_name}
                        </h1>


                        <div className="mt-5 flex max-w-3xl items-start gap-2 font-semibold text-white/90">

                            <MapPin
                                size={18}
                                className="mt-0.5 shrink-0 text-emerald-400"
                            />

                            <span>
                                {restaurant.address}
                            </span>

                        </div>

                    </motion.div>

                </ScenicMultiImageHero>


                {/* ============================================================
                    MAIN
                ============================================================ */}

                <main className="relative z-10 mx-auto -mt-10 max-w-7xl space-y-16 px-6 pb-28 lg:px-8">


                    <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">


                        {/* LEFT */}

                        <div className="space-y-10 lg:col-span-8">


                            {/* ABOUT */}

                            <section className="rounded-[2.5rem] border border-white bg-white p-8 shadow-xl md:p-10">

                                <div className="mb-7 flex items-center gap-4">

                                    <div className="rounded-2xl bg-emerald-100 p-4 text-emerald-600">

                                        <Building2
                                            size={27}
                                        />

                                    </div>


                                    <div>

                                        <p className="text-xs font-black uppercase tracking-[0.2em] text-emerald-500">
                                            About the Restaurant
                                        </p>


                                        <h2 className="mt-1 text-3xl font-black text-slate-900">
                                            Dining &amp; Atmosphere
                                        </h2>

                                    </div>

                                </div>


                                <p className="text-lg leading-9 text-slate-600">

                                    {
                                        restaurant.description
                                        ??
                                        'Restaurant details are not currently available.'
                                    }

                                </p>


                                {/* RESTAURANT DETAILS */}

                                <div className="mt-9 grid gap-4 sm:grid-cols-2">

                                    <InfoCard
                                        icon={
                                            CircleDollarSign
                                        }
                                        label="Avg. Price Per Person"
                                        value={
                                            restaurant.avg_price_per_person !== null
                                            &&
                                            restaurant.avg_price_per_person !== undefined
                                            &&
                                            restaurant.avg_price_per_person !== ''
                                                ? `LKR ${Number(
                                                    restaurant.avg_price_per_person
                                                ).toLocaleString()} / person`
                                                : 'Contact for pricing'
                                        }
                                    />


                                    <InfoCard
                                        icon={
                                            UtensilsCrossed
                                        }
                                        label="Category & Cuisine"
                                        value={
                                            restaurant.cuisine
                                                ? `${prettyValue(restaurant.restaurant_type)} • ${restaurant.cuisine}`
                                                : prettyValue(restaurant.restaurant_type)
                                        }
                                    />


                                    <InfoCard
                                        icon={
                                            Clock
                                        }
                                        label="Opening Hours"
                                        value={openingHours}
                                    />


                                    <InfoCard
                                        icon={
                                            Leaf
                                        }
                                        label="Vegetarian Options"
                                        value={
                                            restaurant.is_vegetarian_friendly
                                                ? 'Vegetarian Friendly'
                                                : 'Standard Menu'
                                        }
                                    />


                                    <InfoCard
                                        icon={
                                            ShoppingBag
                                        }
                                        label="Takeaway"
                                        value={
                                            restaurant.offers_takeaway
                                                ? 'Takeaway Available'
                                                : 'Dine-in Only'
                                        }
                                    />


                                    <InfoCard
                                        icon={
                                            Accessibility
                                        }
                                        label="Accessibility"
                                        value={
                                            restaurant.is_wheelchair_accessible
                                                ? 'Wheelchair Accessible'
                                                : 'Not marked accessible'
                                        }
                                    />

                                </div>

                            </section>


                            {/* MENU & PRICES */}

                            <MenuSection items={restaurant.menu_items ?? []} />


                            {/* MAP */}

                            <section className="rounded-[2.5rem] border border-white bg-white p-6 shadow-xl">

                                <div className="mb-6 px-2 pt-2">

                                    <p className="text-xs font-black uppercase tracking-[0.2em] text-emerald-500">
                                        Location
                                    </p>


                                    <h2 className="mt-1 text-3xl font-black text-slate-900">
                                        Find This Place
                                    </h2>


                                    <p className="mt-2 text-sm leading-6 text-slate-500">
                                        {
                                            restaurant.address
                                        }
                                    </p>

                                </div>


                                <LocationMap
                                    latitude={
                                        restaurant.latitude
                                    }
                                    longitude={
                                        restaurant.longitude
                                    }
                                    name={
                                        restaurant.restaurant_name
                                    }
                                />

                            </section>

                        </div>


                        {/* RIGHT */}

                        <aside className="lg:col-span-4">

                            <div className="sticky top-24 space-y-6">


                                {/* CONTACT + BOOKMARK */}

                                <ListingInteractionPanel
                                    entityType="restaurant"
                                    entityId={
                                        restaurant.id
                                    }
                                    title="Contact Restaurant"
                                    contactOptions={
                                        restaurant.contact_options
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
                                                Managed By
                                            </p>


                                            <h3 className="mt-2 text-xl font-black text-slate-900">

                                                {
                                                    profile.display_name
                                                    ??
                                                    'ATHARAMAN Provider'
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

                                        </section>
                                    )
                                }


                                {/* PRICE SUMMARY */}

                                <section className="rounded-[2rem] border border-emerald-100 bg-emerald-50 p-7">

                                    <p className="text-xs font-black uppercase tracking-[0.15em] text-emerald-600">
                                        Avg. Meal Price
                                    </p>


                                    {
                                        restaurant.avg_price_per_person !== null
                                        &&
                                        restaurant.avg_price_per_person !== undefined
                                        &&
                                        restaurant.avg_price_per_person !== ''
                                            ? (

                                                <>

                                                    <p className="mt-2 text-3xl font-black text-slate-900">

                                                        LKR {
                                                            Number(
                                                                restaurant.avg_price_per_person
                                                            ).toLocaleString()
                                                        }

                                                    </p>


                                                    <p className="mt-1 text-sm font-semibold text-slate-500">
                                                        per person
                                                    </p>

                                                </>
                                            )

                                            : (

                                                <p className="mt-2 text-xl font-black text-slate-900">
                                                    Contact for pricing
                                                </p>
                                            )
                                    }

                                </section>

                            </div>

                        </aside>

                    </div>


                    {/* ========================================================
                        IMAGE GALLERY
                    ======================================================== */}

                    {
                        images.length > 1
                        &&
                        (

                            <section>

                                <div className="mb-7">

                                    <p className="text-xs font-black uppercase tracking-[0.2em] text-emerald-500">
                                        Gallery
                                    </p>


                                    <h2 className="mt-2 text-4xl font-black tracking-tight text-slate-900">
                                        Explore the Property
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
                                                            `${restaurant.restaurant_name} ${index + 1}`
                                                        }
                                                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                                                    />


                                                    <div className="absolute inset-0 bg-black/0 transition group-hover:bg-black/10" />

                                                </button>

                                            )
                                        )
                                    }

                                </div>

                            </section>
                        )
                    }


                    {/* ========================================================
                        NEARBY LOCATIONS
                    ======================================================== */}

                    <section>

                        <div className="mb-7">

                            <span className="text-xs font-black uppercase tracking-[0.25em] text-emerald-600">
                                Nearby Destinations
                            </span>


                            <h2 className="mt-2 text-4xl font-black tracking-tight text-slate-900">
                                Explore Around {restaurant.restaurant_name}
                            </h2>


                            <p className="mt-3 max-w-3xl text-slate-500">
                                Discover destinations located around this restaurant.
                            </p>

                        </div>


                        {
                            nearbyLocationsLoading
                                ? (

                                    <div className="py-12 text-center">

                                        <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-emerald-100 border-t-emerald-500" />


                                        <p className="mt-4 text-sm font-semibold text-slate-500">
                                            Finding nearby destinations...
                                        </p>

                                    </div>
                                )

                                : nearbyLocations.length > 0
                                    ? (

                                        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

                                            {
                                                nearbyLocations.map(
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
                                                                        `/locations/${location.id}`
                                                                    )
                                                            }
                                                        />

                                                    )
                                                )
                                            }

                                        </div>
                                    )

                                    : (

                                        <div className="rounded-[2rem] border border-dashed border-slate-200 bg-white py-12 text-center">

                                            <p className="font-bold text-slate-700">
                                                No nearby destinations found.
                                            </p>


                                            <p className="mt-2 text-sm text-slate-400">
                                                There are no registered destinations closely around this restaurant.
                                            </p>

                                        </div>
                                    )
                        }

                    </section>


                    {/* ========================================================
                        REVIEWS
                    ======================================================== */}

                    <ReviewSection
                        entityType="restaurant"
                        entityId={
                            restaurant.id
                        }
                        reviews={
                            restaurant.reviews
                            ??
                            []
                        }
                        averageRating={
                            restaurant.reviews_avg_rating
                            ??
                            0
                        }
                        reviewCount={
                            restaurant.reviews_count
                            ??
                            0
                        }
                        user={
                            user
                        }
                        onSaved={
                            () =>
                                loadRestaurant(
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

            <div className="rounded-xl bg-white p-3 text-emerald-500 shadow-sm">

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

function MenuSection({ items }) {
    const [selectedCategory, setSelectedCategory] = useState('all');

    const categories = Array.from(
        new Set(items.map(item => item.category).filter(Boolean))
    );

    const visibleItems =
        selectedCategory === 'all'
            ? items
            : items.filter(item => item.category === selectedCategory);

    return (
        <section className="rounded-[2.5rem] border border-white bg-white p-8 shadow-xl md:p-10">
            <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <div className="rounded-2xl bg-amber-100 p-4 text-amber-600">
                        <UtensilsCrossed size={26} />
                    </div>
                    <div>
                        <p className="text-xs font-black uppercase tracking-[0.2em] text-amber-600">
                            Food &amp; Beverage Menu
                        </p>
                        <h2 className="mt-1 text-3xl font-black text-slate-900">
                            Menu &amp; Prices
                        </h2>
                    </div>
                </div>

                {items.length > 0 && (
                    <span className="rounded-full bg-slate-100 px-4 py-1.5 text-xs font-black text-slate-600">
                        {items.length} {items.length === 1 ? 'item' : 'items'}
                    </span>
                )}
            </div>

            {items.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-6 py-10 text-center">
                    <p className="font-bold text-slate-700">Menu items have not been added yet.</p>
                    <p className="mt-1 text-sm text-slate-500">
                        Contact this restaurant directly for today&apos;s dishes and pricing.
                    </p>
                </div>
            ) : (
                <>
                    {categories.length > 1 && (
                        <div className="mb-6 flex flex-wrap gap-2">
                            <button
                                type="button"
                                onClick={() => setSelectedCategory('all')}
                                className={`rounded-full px-4 py-2 text-xs font-black transition ${
                                    selectedCategory === 'all'
                                        ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/20'
                                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                }`}
                            >
                                All ({items.length})
                            </button>
                            {categories.map(category => (
                                <button
                                    key={category}
                                    type="button"
                                    onClick={() => setSelectedCategory(category)}
                                    className={`rounded-full px-4 py-2 text-xs font-black transition ${
                                        selectedCategory === category
                                            ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/20'
                                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                    }`}
                                >
                                    {prettyValue(category)}
                                </button>
                            ))}
                        </div>
                    )}

                    <div className="grid gap-4 sm:grid-cols-2">
                        {visibleItems.map(item => {
                            const thumb = item.images?.[0]
                                ? resolveImageUrl(item.images[0], null)
                                : null;

                            return (
                                <div
                                    key={item.id}
                                    className={`flex gap-4 rounded-2xl border p-5 transition ${
                                        item.is_available
                                            ? 'border-slate-100 bg-slate-50/70 hover:border-emerald-200 hover:bg-white'
                                            : 'border-slate-100 bg-slate-50/40 opacity-60'
                                    }`}
                                >
                                    {thumb && (
                                        <img
                                            src={thumb}
                                            alt={item.item_name}
                                            className="h-20 w-20 shrink-0 rounded-xl object-cover"
                                        />
                                    )}

                                    <div className="flex min-w-0 flex-1 flex-col justify-between">
                                        <div>
                                            <div className="flex items-start justify-between gap-3">
                                                <h3 className="font-black text-slate-900">
                                                    {item.item_name}
                                                </h3>
                                                <span className="shrink-0 rounded-xl bg-emerald-50 px-3 py-1 text-sm font-black text-emerald-700">
                                                    LKR {Number(item.price).toLocaleString()}
                                                </span>
                                            </div>

                                            <div className="mt-1.5 flex flex-wrap items-center gap-2">
                                                <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 border border-slate-200">
                                                    {prettyValue(item.category)}
                                                </span>
                                                {item.is_vegetarian && (
                                                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-black text-emerald-700">
                                                        <Leaf size={10} /> Veg
                                                    </span>
                                                )}
                                                {!item.is_available && (
                                                    <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-[10px] font-black text-red-700">
                                                        Unavailable
                                                    </span>
                                                )}
                                            </div>

                                            {item.description && (
                                                <p className="mt-2 text-xs leading-5 text-slate-500">
                                                    {item.description}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </>
            )}
        </section>
    );
}