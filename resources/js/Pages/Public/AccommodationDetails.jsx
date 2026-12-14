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
    BedDouble,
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
    'https://images.pexels.com/photos/1838554/pexels-photo-1838554.jpeg?auto=compress&cs=tinysrgb&w=1600';


export default function AccommodationDetails({
    accommodationId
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
        accommodation,
        setAccommodation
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
    | LOAD ACCOMMODATION
    |--------------------------------------------------------------------------
    */

    const loadAccommodation =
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
                        `/api/catalog/accommodations/${accommodationId}`
                    );


                setAccommodation(
                    data
                );

            } catch (requestError) {

                console.error(
                    'Failed to load accommodation:',
                    requestError
                );


                setError(
                    requestError.response?.data?.message
                    ??
                    'Unable to load this accommodation.'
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
                        `/api/catalog/accommodations/${accommodationId}/nearby-locations`
                    );


                setNearbyLocations(
                    data.locations
                    ??
                    []
                );

            } catch (requestError) {

                console.error(
                    'Failed to load nearby accommodation locations:',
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

            loadAccommodation(
                true
            );


            loadNearbyLocations();

        },
        [
            accommodationId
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
                    !accommodation?.images?.length
                ) {

                    return [
                        fallbackHero
                    ];
                }


                return accommodation.images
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
                accommodation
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
                            Loading accommodation...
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
        !accommodation
    ) {

        return (

            <PublicLayout>

                <Head
                    title="Accommodation"
                />


                <div className="flex min-h-[70vh] items-center justify-center bg-slate-50 px-6">

                    <div className="max-w-xl text-center">

                        <h1 className="text-3xl font-black text-slate-900">
                            Accommodation unavailable
                        </h1>


                        <p className="mt-3 text-slate-500">

                            {
                                error
                                ??
                                'This accommodation could not be found.'
                            }

                        </p>


                        <button
                            type="button"
                            onClick={
                                () =>
                                    router.visit(
                                        '/accommodations'
                                    )
                            }
                            className="mt-6 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-black text-white transition hover:bg-emerald-700"
                        >
                            Back to Accommodations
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
        accommodation.business_profile
        ??
        null;


    const rating =
        Number(
            accommodation.reviews_avg_rating
            ??
            0
        );


    const reviewCount =
        Number(
            accommodation.reviews_count
            ??
            accommodation.reviews?.length
            ??
            0
        );


    const pricingUnit =
        accommodation.pricing_model ===
        'per_person'
            ? 'per person'
            : 'per room';


    return (

        <PublicLayout>

            <Head
                title={
                    accommodation.accommodation_name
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
                    alt={accommodation.accommodation_name}
                    backHref="/accommodations"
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
                                {prettyValue(accommodation.budget_tier)}
                            </span>


                            <span className="rounded-full border border-white/20 bg-black/30 px-4 py-2 text-xs font-bold text-white backdrop-blur-md">
                                {prettyValue(accommodation.pricing_model)}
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
                            {accommodation.accommodation_name}
                        </h1>


                        <div className="mt-5 flex max-w-3xl items-start gap-2 font-semibold text-white/90">

                            <MapPin
                                size={18}
                                className="mt-0.5 shrink-0 text-emerald-400"
                            />

                            <span>
                                {accommodation.address}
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
                                            About the Stay
                                        </p>


                                        <h2 className="mt-1 text-3xl font-black text-slate-900">
                                            Your Base for the Journey
                                        </h2>

                                    </div>

                                </div>


                                <p className="text-lg leading-9 text-slate-600">

                                    {
                                        accommodation.description
                                        ??
                                        'Accommodation details are not currently available.'
                                    }

                                </p>


                                {/* ACCOMMODATION DETAILS */}

                                <div className="mt-9 grid gap-4 sm:grid-cols-2">

                                    <InfoCard
                                        icon={
                                            CircleDollarSign
                                        }
                                        label="Starting Price"
                                        value={
                                            accommodation.base_price !== null
                                            &&
                                            accommodation.base_price !== undefined
                                            &&
                                            accommodation.base_price !== ''
                                                ? `LKR ${Number(
                                                    accommodation.base_price
                                                ).toLocaleString()} ${pricingUnit}`
                                                : 'Contact for pricing'
                                        }
                                    />


                                    <InfoCard
                                        icon={
                                            BedDouble
                                        }
                                        label="Pricing Model"
                                        value={
                                            prettyValue(
                                                accommodation.pricing_model
                                            )
                                        }
                                    />


                                    <InfoCard
                                        icon={
                                            UsersRound
                                        }
                                        label="Maximum Capacity"
                                        value={
                                            accommodation.max_total_capacity
                                                ? `${accommodation.max_total_capacity} guests`
                                                : 'Not specified'
                                        }
                                    />


                                    <InfoCard
                                        icon={
                                            Accessibility
                                        }
                                        label="Accessibility"
                                        value={
                                            accommodation.is_wheelchair_accessible
                                                ? 'Wheelchair Accessible'
                                                : 'Not marked accessible'
                                        }
                                    />

                                </div>

                            </section>


                            {/* MAP */}

                            <section className="rounded-[2.5rem] border border-white bg-white p-6 shadow-xl">

                                <div className="mb-6 px-2 pt-2">

                                    <p className="text-xs font-black uppercase tracking-[0.2em] text-emerald-500">
                                        Location
                                    </p>


                                    <h2 className="mt-1 text-3xl font-black text-slate-900">
                                        Find This Stay
                                    </h2>


                                    <p className="mt-2 text-sm leading-6 text-slate-500">
                                        {
                                            accommodation.address
                                        }
                                    </p>

                                </div>


                                <LocationMap
                                    latitude={
                                        accommodation.latitude
                                    }
                                    longitude={
                                        accommodation.longitude
                                    }
                                    name={
                                        accommodation.accommodation_name
                                    }
                                />

                            </section>

                        </div>


                        {/* RIGHT */}

                        <aside className="lg:col-span-4">

                            <div className="sticky top-24 space-y-6">


                                {/* CONTACT + BOOKMARK */}

                                <ListingInteractionPanel
                                    entityType="accommodation"
                                    entityId={
                                        accommodation.id
                                    }
                                    title="Contact Accommodation"
                                    contactOptions={
                                        accommodation.contact_options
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
                                        Starting From
                                    </p>


                                    {
                                        accommodation.base_price !== null
                                        &&
                                        accommodation.base_price !== undefined
                                        &&
                                        accommodation.base_price !== ''
                                            ? (

                                                <>

                                                    <p className="mt-2 text-3xl font-black text-slate-900">

                                                        LKR {
                                                            Number(
                                                                accommodation.base_price
                                                            ).toLocaleString()
                                                        }

                                                    </p>


                                                    <p className="mt-1 text-sm font-semibold text-slate-500">
                                                        {
                                                            pricingUnit
                                                        }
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
                                                            `${accommodation.accommodation_name} ${index + 1}`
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
                                Explore Around {accommodation.accommodation_name}
                            </h2>


                            <p className="mt-3 max-w-3xl text-slate-500">
                                Discover destinations located around this accommodation.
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
                                                There are no registered destinations closely around this accommodation.
                                            </p>

                                        </div>
                                    )
                        }

                    </section>


                    {/* ========================================================
                        REVIEWS
                    ======================================================== */}

                    <ReviewSection
                        entityType="accommodation"
                        entityId={
                            accommodation.id
                        }
                        reviews={
                            accommodation.reviews
                            ??
                            []
                        }
                        averageRating={
                            accommodation.reviews_avg_rating
                            ??
                            0
                        }
                        reviewCount={
                            accommodation.reviews_count
                            ??
                            0
                        }
                        user={
                            user
                        }
                        onSaved={
                            () =>
                                loadAccommodation(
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