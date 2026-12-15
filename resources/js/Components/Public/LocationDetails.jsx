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
    Compass,
    MapPin,
    Mountain,
    Route,
    ShieldCheck,
    Star
} from 'lucide-react';

import {
    useEffect,
    useMemo,
    useState
} from 'react';


import PublicLayout from '@/Layouts/PublicLayout';
import AccommodationCard from '@/Components/Public/Catalog/AccommodationCard';
import RestaurantCard from '@/Components/Public/Catalog/RestaurantCard';
import GuideCard from '@/Components/Public/Catalog/GuideCard';
import VehicleCard from '@/Components/Public/Catalog/VehicleCard';
import ShopCard from '@/Components/Public/Catalog/ShopCard';
import LocationCard from '@/Components/Public/Catalog/LocationCard';

import {
    resolveImageUrl,
    prettyValue
} from '@/Components/Public/Catalog/imageHelpers';

import LocationMap from '@/Components/Public/Locations/LocationMap';

import WeatherWidget from '@/Components/Public/Locations/WeatherWidget';

import NearbyServicesSection from '@/Components/Public/Locations/NearbyServicesSection';

import ReviewSection from '@/Components/Public/Reviews/ReviewSection';
import ListingInteractionPanel from '@/Components/Public/Interactions/ListingInteractionPanel';
import ScenicMultiImageHero from '@/Components/Public/Common/ScenicMultiImageHero';


const fallbackHero =
    'https://images.pexels.com/photos/1591373/pexels-photo-1591373.jpeg?auto=compress&cs=tinysrgb&w=1600';


export default function LocationDetails({
    locationId
}) {

    const {
        auth
    } = usePage().props;


    const user =
        auth?.user
        ??
        null;


    const [
        location,
        setLocation
    ] = useState(null);


    const [
        bundle,
        setBundle
    ] = useState({
        accommodations: [],
        restaurants: [],
        guides: [],
        vehicles: [],
        shops: [],
        shop_items: [],
    });


    const [
        loading,
        setLoading
    ] = useState(true);


    const [
        nearbyServicesLoading,
        setNearbyServicesLoading
    ] = useState(true);

    const [
        shopRadiusKm,
        setShopRadiusKm
    ] = useState(30);


    const [
        nearbyLocations,
        setNearbyLocations
    ] = useState([]);


    const [
        nearbyLocationsLoading,
        setNearbyLocationsLoading
    ] = useState(true);


    const [
        currentImage,
        setCurrentImage
    ] = useState(0);


    // ========================================================================
    // LOAD LOCATION
    // ========================================================================

    const loadLocation =
        async () => {

            const {
                data
            } = await axios.get(
                `/api/catalog/locations/${locationId}`
            );


            setLocation(
                data
            );
        };

    
    // ========================================================================
    // LOAD NEARBY LOCATIONS
    // ========================================================================

    const loadNearbyLocations =
        async () => {

            try {

                setNearbyLocationsLoading(
                    true
                );


                const {
                    data
                } = await axios.get(
                    `/api/catalog/locations/${locationId}/nearby-locations`,
                    {
                        params: {
                            limit:
                                6
                        }
                    }
                );


                setNearbyLocations(
                    data.locations
                    ??
                    []
                );

            } catch (exception) {

                console.error(
                    'Nearby locations load failed:',
                    exception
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


    // ========================================================================
    // LOAD NEARBY SERVICES (POSTGIS + CUSTOMER RATING ORDER)
    // ========================================================================

    const loadNearbyServices =
        async () => {

            try {

                setNearbyServicesLoading(true);

                const { data } = await axios.get(
                    `/api/catalog/locations/${locationId}/nearby`
                );

                setBundle(
                    data.bundle
                    ??
                    {
                        accommodations: [],
                        restaurants: [],
                        guides: [],
                        vehicles: [],
                        shops: [],
                        shop_items: [],
                    }
                );

            } catch (exception) {

                console.error(
                    'Nearby services load failed:',
                    exception
                );

                setBundle({
                    accommodations: [],
                    restaurants: [],
                    guides: [],
                    vehicles: [],
                    shops: [],
                    shop_items: [],
                });

            } finally {

                setNearbyServicesLoading(false);
            }
        };


    // ========================================================================
    // INITIAL LOAD
    // ========================================================================

    useEffect(
        () => {

            const load =
                async () => {

                    try {

                        setLoading(
                            true
                        );


                        await Promise.all([
                            loadLocation(),
                            loadNearbyServices(),
                            loadNearbyLocations()
                        ]);

                    } catch (exception) {

                        console.error(
                            'Location details failed:',
                            exception
                        );


                        router.visit(
                            '/locations'
                        );

                    } finally {

                        setLoading(
                            false
                        );
                    }
                };


            load();

        },
        [
            locationId
        ]
    );


    // ========================================================================
    // IMAGES
    // ========================================================================

    const images =
        useMemo(
            () => {

                if (
                    !location?.images?.length
                ) {

                    return [
                        fallbackHero
                    ];
                }


                return location.images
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
                location
            ]
        );



    // ========================================================================
    // LOADING
    // ========================================================================

    if (loading) {

        return (

            <PublicLayout>

                <div className="flex min-h-screen items-center justify-center bg-white">

                    <div className="text-center">

                        <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-orange-100 border-t-orange-500" />

                        <p className="mt-4 font-semibold text-slate-500">
                            Loading destination...
                        </p>

                    </div>

                </div>

            </PublicLayout>
        );
    }


    if (!location) {
        return null;
    }


    const rating =
        Number(
            location.reviews_avg_rating
            ??
            0
        );


    const reviewCount =
        location.reviews_count
        ??
        location.reviews?.length
        ??
        0;


    return (

        <PublicLayout>

            <Head
                title={location.name}
            />


            <div className="relative min-h-screen overflow-hidden bg-slate-50">


                {/* ============================================================
                    HERO
                ============================================================ */}

                <ScenicMultiImageHero
                    images={images}
                    currentImage={currentImage}
                    setCurrentImage={setCurrentImage}
                    alt={location.name}
                    backHref="/locations"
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

                            <span className="rounded-full bg-orange-500 px-4 py-2 text-[10px] font-black uppercase tracking-[0.2em] text-white">
                                {prettyValue(location.location_type)}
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
                            {location.name}
                        </h1>


                        <div className="mt-5 flex items-center gap-2 font-semibold text-white/90">

                            <MapPin
                                size={17}
                                className="text-orange-400"
                            />

                            {location.district}, {location.province}

                        </div>

                    </motion.div>

                </ScenicMultiImageHero>


                {/* ============================================================
                    MAIN LOCATION CONTENT
                ============================================================ */}

                <main className="relative z-10 mx-auto -mt-10 max-w-7xl space-y-16 px-6 pb-28 lg:px-8">


                    <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">


                        {/* LEFT */}

                        <div className="space-y-10 lg:col-span-8">


                            {/* ABOUT */}

                            <section className="rounded-[2.5rem] border border-white bg-white p-8 shadow-xl md:p-10">

                                <div className="mb-7 flex items-center gap-4">

                                    <div className="rounded-2xl bg-orange-100 p-4 text-orange-600">

                                        <Compass
                                            size={27}
                                        />

                                    </div>


                                    <div>

                                        <p className="text-xs font-black uppercase tracking-[0.2em] text-orange-500">
                                            About the Destination
                                        </p>

                                        <h2 className="mt-1 text-3xl font-black text-slate-900">
                                            Experience the Magic
                                        </h2>

                                    </div>

                                </div>


                                <p className="text-lg leading-9 text-slate-600">

                                    {
                                        location.description
                                    }

                                </p>


                                {/* CHARACTERISTICS */}

                                <div className="mt-9 grid gap-4 sm:grid-cols-2">

                                    <InfoCard
                                        icon={Mountain}
                                        label="Terrain"
                                        value={
                                            prettyValue(
                                                location.terrain_difficulty
                                            )
                                        }
                                    />


                                    <InfoCard
                                        icon={Mountain}
                                        label="Elevation"
                                        value={
                                            location.elevation_meters
                                                ? `${location.elevation_meters} m`
                                                : 'Not specified'
                                        }
                                    />


                                    <InfoCard
                                        icon={Route}
                                        label="4x4 Requirement"
                                        value={
                                            location.requires_4x4
                                                ? 'Recommended / Required'
                                                : 'Not Required'
                                        }
                                    />


                                    <InfoCard
                                        icon={ShieldCheck}
                                        label="Guide"
                                        value={
                                            location.requires_guide
                                                ? 'Guide Recommended'
                                                : 'Optional'
                                        }
                                    />

                                </div>

                            </section>


                            {/* MAP */}

                            <section className="rounded-[2.5rem] border border-white bg-white p-6 shadow-xl">

                                <div className="mb-6 px-2 pt-2">

                                    <p className="text-xs font-black uppercase tracking-[0.2em] text-blue-500">
                                        Find Your Way
                                    </p>

                                    <h2 className="mt-1 text-3xl font-black text-slate-900">
                                        Location &amp; Nearby Services Map
                                    </h2>

                                    <p className="mt-2 text-sm text-slate-500">
                                        Nearest accommodations, restaurants &amp; cafes, transport, and gear &amp; equipment shops within 30 km (click any pin for rating &amp; distance).
                                    </p>

                                </div>


                                <LocationMap
                                    latitude={
                                        location.latitude
                                    }
                                    longitude={
                                        location.longitude
                                    }
                                    name={
                                        location.name
                                    }
                                    nearbyMarkers={[
                                        ...(bundle.accommodations ?? []).map(item => ({
                                            id: item.id,
                                            type: 'accommodation',
                                            name: item.accommodation_name,
                                            latitude: item.latitude,
                                            longitude: item.longitude,
                                            distance_meters: item.distance_meters,
                                            rating: item.reviews_avg_rating,
                                            reviews_count: item.reviews_count,
                                            href: `/accommodations/${item.id}`,
                                        })),
                                        ...(bundle.restaurants ?? []).map(item => ({
                                            id: item.id,
                                            type: 'restaurant',
                                            name: item.restaurant_name,
                                            latitude: item.latitude,
                                            longitude: item.longitude,
                                            distance_meters: item.distance_meters,
                                            rating: item.reviews_avg_rating,
                                            reviews_count: item.reviews_count,
                                            href: `/restaurants/${item.id}`,
                                        })),
                                        ...(bundle.vehicles ?? []).map(item => ({
                                            id: item.id,
                                            type: 'vehicle',
                                            name: item.vehicle_make_model,
                                            latitude: item.latitude,
                                            longitude: item.longitude,
                                            distance_meters: item.distance_meters,
                                            rating: item.reviews_avg_rating,
                                            reviews_count: item.reviews_count,
                                            href: `/vehicles/${item.id}`,
                                        })),
                                        ...(bundle.shops ?? []).map(shop => ({
                                            id: shop.id,
                                            type: 'shop',
                                            name: shop.shop_name,
                                            latitude: shop.latitude,
                                            longitude: shop.longitude,
                                            distance_meters: shop.distance_meters,
                                            rating: shop.reviews_avg_rating ?? 0,
                                            reviews_count: shop.reviews_count ?? 0,
                                            href: `/shops/${shop.id}`,
                                        })),
                                    ]}
                                />

                            </section>

                        </div>


                        {/* SAVE + WEATHER */}

                        <aside className="lg:col-span-4">

                            <div className="sticky top-24 space-y-6">

                                <ListingInteractionPanel
                                    entityType="location"
                                    entityId={location.id}
                                    title="Save Destination"
                                    contactOptions={{}}
                                />


                                <WeatherWidget
                                    latitude={
                                        location.latitude
                                    }
                                    longitude={
                                        location.longitude
                                    }
                                />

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

                                    <p className="text-xs font-black uppercase tracking-[0.2em] text-orange-500">
                                        Gallery
                                    </p>

                                    <h2 className="mt-2 text-4xl font-black tracking-tight text-slate-900">
                                        See More of {location.name}
                                    </h2>

                                    <p className="mt-3 max-w-2xl text-slate-500">
                                        Browse more views of this destination and select any image to feature it in the hero.
                                    </p>

                                </div>


                                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

                                    {
                                        images.map(
                                            (
                                                image,
                                                index
                                            ) => (

                                                <button
                                                    key={`${image}-${index}`}
                                                    type="button"
                                                    onClick={
                                                        () => {

                                                            setCurrentImage(
                                                                index
                                                            );

                                                            window.scrollTo({
                                                                top: 0,
                                                                behavior: 'smooth'
                                                            });
                                                        }
                                                    }
                                                    className={
                                                        `group relative aspect-[4/3] overflow-hidden rounded-[2rem] border bg-slate-100 transition ${
                                                            currentImage === index
                                                                ? 'border-orange-400 ring-2 ring-orange-100'
                                                                : 'border-transparent hover:border-orange-200'
                                                        }`
                                                    }
                                                >

                                                    <img
                                                        src={image}
                                                        alt={`${location.name} ${index + 1}`}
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
                        NEARBY DESTINATIONS
                    ======================================================== */}

                    <section>

                        <div className="mb-7">

                            <span className="text-xs font-black uppercase tracking-[0.25em] text-orange-500">
                                Nearby Destinations
                            </span>


                            <h2 className="mt-2 text-4xl font-black tracking-tight text-slate-900">
                                Explore More Around {location.name}
                            </h2>


                            <p className="mt-3 max-w-3xl text-slate-500">
                                Discover other destinations located near this place.
                            </p>

                        </div>


                        {
                            nearbyLocationsLoading
                                ? (

                                    <div className="py-12 text-center">

                                        <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-orange-100 border-t-orange-500" />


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
                                                    nearbyLocation => (

                                                        <LocationCard
                                                            key={
                                                                nearbyLocation.id
                                                            }
                                                            location={
                                                                nearbyLocation
                                                            }
                                                            onClick={
                                                                () =>
                                                                    router.visit(
                                                                        `/locations/${nearbyLocation.id}`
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
                                                There are no other destinations within the current search radius.
                                            </p>

                                        </div>
                                    )
                        }

                    </section>


                    {/* ========================================================
                        NEARBY SERVICES
                    ======================================================== */}

                    <section className="space-y-16">

                        <div>

                            <span className="text-xs font-black uppercase tracking-[0.25em] text-violet-600">
                                Nearby Services
                            </span>

                            <h2 className="mt-2 text-4xl font-black tracking-tight text-slate-900">
                                Explore Around {location.name}
                            </h2>

                            <p className="mt-3 max-w-3xl text-slate-500">
                                Nearest accommodations, restaurants &amp; cafes, transport, and gear &amp; equipment shops within 30 km — ranked by customer reviews &amp; distance. Local guides are matched by destinations they serve.
                            </p>

                        </div>


                        {
                            nearbyServicesLoading
                                ? (

                                    <div className="py-20 text-center">

                                        <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-violet-100 border-t-violet-500" />

                                        <p className="mt-4 text-sm font-semibold text-slate-500">
                                            Finding the best nearby services...
                                        </p>

                                    </div>

                                )

                                : (

                                    <div className="space-y-20">


                                        <NearbyServicesSection
                                            title="Places to Stay"
                                            subtitle={`Nearest accommodations around ${location.name}, ranked by reviews.`}
                                            showDistance
                                            items={
                                                bundle.accommodations
                                                ??
                                                []
                                            }
                                            renderItem={
                                                accommodation => (

                                                    <AccommodationCard
                                                        accommodation={accommodation}
                                                        onClick={
                                                            () =>
                                                                router.visit(
                                                                    `/accommodations/${accommodation.id}`
                                                                )
                                                        }
                                                    />

                                                )
                                            }
                                        />


                                        <NearbyServicesSection
                                            title="Restaurants & Cafes"
                                            subtitle={`Nearest places to eat and grab coffee around ${location.name}, ranked by reviews.`}
                                            showDistance
                                            items={
                                                bundle.restaurants
                                                ??
                                                []
                                            }
                                            renderItem={
                                                restaurant => (

                                                    <RestaurantCard
                                                        restaurant={restaurant}
                                                        onClick={
                                                            () =>
                                                                router.visit(
                                                                    `/restaurants/${restaurant.id}`
                                                                )
                                                        }
                                                    />

                                                )
                                            }
                                        />


                                        <NearbyServicesSection
                                            title="Guides for This Destination"
                                            subtitle={`Experienced guides who cover ${location.name}, ranked by reviews.`}
                                            items={
                                                bundle.guides
                                                ??
                                                []
                                            }
                                            renderItem={
                                                guide => (

                                                    <GuideCard
                                                        guide={guide}
                                                        onClick={
                                                            () =>
                                                                router.visit(
                                                                    `/guides/${guide.id}`
                                                                )
                                                        }
                                                    />

                                                )
                                            }
                                        />


                                        <NearbyServicesSection
                                            title="Transport"
                                            subtitle="Nearest vehicles suited to the destination and terrain, ranked by reviews."
                                            showDistance
                                            items={
                                                bundle.vehicles
                                                ??
                                                []
                                            }
                                            renderItem={
                                                vehicle => (

                                                    <VehicleCard
                                                        vehicle={vehicle}
                                                        onClick={
                                                            () =>
                                                                router.visit(
                                                                    `/vehicles/${vehicle.id}`
                                                                )
                                                        }
                                                    />

                                                )
                                            }
                                        />


                                        {
                                            (bundle.shops?.length ?? 0) > 0 && (
                                                <NearbyServicesSection
                                                    title="Gear & Equipment Shops"
                                                    subtitle={`Nearest rental & retail outdoor gear shops within ${shopRadiusKm} km, ranked by reviews.`}
                                                    showDistance
                                                    headerAction={
                                                        <div className="inline-flex items-center rounded-full border border-slate-200 bg-white p-1 shadow-sm">
                                                            {[3, 10, 30].map(km => (
                                                                <button
                                                                    key={km}
                                                                    type="button"
                                                                    onClick={() => setShopRadiusKm(km)}
                                                                    className={`rounded-full px-3.5 py-1.5 text-xs font-black transition ${
                                                                        shopRadiusKm === km
                                                                            ? 'bg-violet-600 text-white shadow-sm'
                                                                            : 'text-slate-600 hover:text-violet-600'
                                                                    }`}
                                                                >
                                                                    {km} km
                                                                </button>
                                                            ))}
                                                        </div>
                                                    }
                                                    emptyMessage={`No gear & equipment shops found within ${shopRadiusKm} km. Try switching to 10 km or 30 km.`}
                                                    items={
                                                        (bundle.shops ?? []).filter(
                                                            shop =>
                                                                shop.distance_meters === null
                                                                || shop.distance_meters === undefined
                                                                || Number(shop.distance_meters) <= shopRadiusKm * 1000
                                                        )
                                                    }
                                                    renderItem={
                                                        shop => (
                                                            <ShopCard
                                                                shop={shop}
                                                                onClick={
                                                                    () =>
                                                                        router.visit(
                                                                            `/shops/${shop.id}`
                                                                        )
                                                                }
                                                            />
                                                        )
                                                    }
                                                />
                                            )
                                        }


                                        {
                                            (
                                                bundle.accommodations?.length
                                                ??
                                                0
                                            ) === 0
                                            &&
                                            (
                                                bundle.restaurants?.length
                                                ??
                                                0
                                            ) === 0
                                            &&
                                            (
                                                bundle.guides?.length
                                                ??
                                                0
                                            ) === 0
                                            &&
                                            (
                                                bundle.vehicles?.length
                                                ??
                                                0
                                            ) === 0
                                            &&
                                            (
                                                bundle.shop_items?.length
                                                ??
                                                0
                                            ) === 0
                                            && (

                                                <div className="rounded-[2rem] border border-dashed border-slate-200 bg-white py-16 text-center">

                                                    <p className="font-bold text-slate-700">
                                                        No nearby services found.
                                                    </p>

                                                    <p className="mt-2 text-sm text-slate-400">
                                                        No matching services are currently available near this destination.
                                                    </p>

                                                </div>
                                            )
                                        }

                                    </div>
                                )
                        }

                    </section>


                    {/* ========================================================
                        REVIEWS
                    ======================================================== */}

                    <ReviewSection
                        entityType="location"
                        entityId={
                            location.id
                        }
                        reviews={
                            location.reviews
                            ??
                            []
                        }
                        averageRating={
                            location.reviews_avg_rating
                            ??
                            0
                        }
                        reviewCount={
                            location.reviews_count
                            ??
                            0
                        }
                        user={user}
                        onSaved={
                            loadLocation
                        }
                    />

                </main>

            </div>

        </PublicLayout>
    );
}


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
                    {label}
                </p>

                <p className="mt-1 font-bold text-slate-800">
                    {value}
                </p>

            </div>

        </div>
    );
}