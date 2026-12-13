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
    CalendarDays,
    ChevronLeft,
    ChevronRight,
    CircleDollarSign,
    Languages,
    MapPin,
    Star,
    UserRound
} from 'lucide-react';

import {
    useEffect,
    useMemo,
    useState
} from 'react';


import PublicLayout from '@/Layouts/PublicLayout';

import LocationCard from '@/Components/Public/Catalog/LocationCard';

import ListingInteractionPanel from '@/Components/Public/Interactions/ListingInteractionPanel';

import ReviewSection from '@/Components/Public/Reviews/ReviewSection';

import {
    resolveImageUrl,
    prettyValue
} from '@/Components/Public/Catalog/imageHelpers';


const fallbackHero =
    'https://images.pexels.com/photos/3760259/pexels-photo-3760259.jpeg?auto=compress&cs=tinysrgb&w=1600';


export default function GuideDetails({
    guideId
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
        guide,
        setGuide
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
    | LOAD GUIDE
    |--------------------------------------------------------------------------
    */

    const loadGuide =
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
                        `/api/catalog/guides/${guideId}`
                    );


                setGuide(
                    data
                );

            } catch (requestError) {

                console.error(
                    'Failed to load guide:',
                    requestError
                );


                setError(
                    requestError.response?.data?.message
                    ??
                    'Unable to load this guide.'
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

            loadGuide(
                true
            );

        },
        [
            guideId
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
                    !guide?.images?.length
                ) {

                    return [
                        fallbackHero
                    ];
                }


                return guide.images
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
                guide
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

                        <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-blue-100 border-t-blue-500" />


                        <p className="mt-4 font-semibold text-slate-500">
                            Loading guide...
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
        !guide
    ) {

        return (

            <PublicLayout>

                <Head
                    title="Guide"
                />


                <div className="flex min-h-[70vh] items-center justify-center bg-slate-50 px-6">

                    <div className="max-w-xl text-center">

                        <h1 className="text-3xl font-black text-slate-900">
                            Guide unavailable
                        </h1>


                        <p className="mt-3 text-slate-500">
                            {
                                error
                                ??
                                'This guide could not be found.'
                            }
                        </p>


                        <button
                            type="button"
                            onClick={
                                () =>
                                    router.visit(
                                        '/guides'
                                    )
                            }
                            className="mt-6 rounded-xl bg-blue-600 px-5 py-3 text-sm font-black text-white transition hover:bg-blue-700"
                        >
                            Back to Guides
                        </button>

                    </div>

                </div>

            </PublicLayout>
        );
    }


    const profile =
        guide.business_profile
        ??
        null;


    const displayName =
        profile?.display_name
        ??
        'ATHARAMAN Guide';


    const rating =
        Number(
            guide.reviews_avg_rating
            ??
            0
        );


    const reviewCount =
        Number(
            guide.reviews_count
            ??
            guide.reviews?.length
            ??
            0
        );


    const languages =
        Array.isArray(
            guide.languages_spoken
        )
            ? guide.languages_spoken
            : [];


    return (

        <PublicLayout>

            <Head
                title={displayName}
            />


            <div className="min-h-screen bg-slate-50">


                {/* ============================================================
                    GUIDE HERO
                ============================================================ */}

                <section className="relative overflow-hidden bg-slate-950">

                    {/* SOFT BACKGROUND */}

                    <div className="absolute inset-0 overflow-hidden">

                        <AnimatePresence
                            mode="wait"
                        >

                            <motion.img
                                key={
                                    `background-${currentImage}`
                                }
                                src={
                                    images[
                                        currentImage
                                    ]
                                }
                                initial={{
                                    opacity:
                                        0
                                }}
                                animate={{
                                    opacity:
                                        0.28
                                }}
                                exit={{
                                    opacity:
                                        0
                                }}
                                transition={{
                                    duration:
                                        0.5
                                }}
                                className="h-full w-full scale-110 object-cover blur-2xl"
                                alt=""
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
                                    '/guides'
                                )
                        }
                        className="absolute left-6 top-24 z-30 rounded-2xl border border-white/20 bg-black/20 p-3 text-white backdrop-blur-md transition hover:bg-black/40 md:left-12"
                    >

                        <ArrowLeft
                            size={22}
                        />

                    </button>


                    <div className="relative z-10 mx-auto grid min-h-[650px] max-w-7xl items-center gap-12 px-6 pb-24 pt-32 lg:grid-cols-[380px_1fr] lg:px-8">


                        {/* PORTRAIT */}

                        <div className="relative mx-auto w-full max-w-[360px]">

                            <div className="relative aspect-[4/5] overflow-hidden rounded-[2.5rem] border border-white/15 bg-slate-800 shadow-2xl">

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
                                            displayName
                                        }
                                        initial={{
                                            opacity:
                                                0,

                                            scale:
                                                1.04
                                        }}
                                        animate={{
                                            opacity:
                                                1,

                                            scale:
                                                1
                                        }}
                                        exit={{
                                            opacity:
                                                0
                                        }}
                                        transition={{
                                            duration:
                                                0.45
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
                                                className="rounded-full border border-white/20 bg-black/40 p-2.5 text-white backdrop-blur-md transition hover:bg-black/60"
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
                                                className="rounded-full border border-white/20 bg-black/40 p-2.5 text-white backdrop-blur-md transition hover:bg-black/60"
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
                                        {currentImage + 1} / {images.length}
                                    </p>
                                )
                            }

                        </div>


                        {/* GUIDE INFO */}

                        <motion.div
                            initial={{
                                opacity:
                                    0,

                                y:
                                    25
                            }}
                            animate={{
                                opacity:
                                    1,

                                y:
                                    0
                            }}
                            className="pb-12 text-center lg:text-left"
                        >

                            <div className="flex flex-wrap justify-center gap-3 lg:justify-start">

                                <span className="rounded-full bg-blue-500 px-4 py-2 text-[10px] font-black uppercase tracking-[0.2em] text-white">
                                    Local Expert
                                </span>


                                <span className="rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-bold text-white backdrop-blur-md">

                                    {
                                        prettyValue(
                                            guide.specialty
                                        )
                                        ??
                                        'Travel Guide'
                                    }

                                </span>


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
                                    displayName
                                }

                            </h1>


                            {
                                guide.location_label
                                &&
                                (

                                    <div className="mt-6 flex items-center justify-center gap-2 font-semibold text-white/75 lg:justify-start">

                                        <MapPin
                                            size={18}
                                            className="text-blue-400"
                                        />

                                        {
                                            guide.location_label
                                        }

                                    </div>
                                )
                            }


                            <p className="mt-7 max-w-2xl text-lg leading-8 text-white/65">

                                {
                                    guide.bio
                                    ??
                                    profile?.description
                                    ??
                                    'Experienced local guide available to help travellers explore Sri Lanka.'
                                }

                            </p>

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

                                    <div className="rounded-2xl bg-blue-100 p-4 text-blue-600">

                                        <UserRound
                                            size={27}
                                        />

                                    </div>


                                    <div>

                                        <p className="text-xs font-black uppercase tracking-[0.2em] text-blue-500">
                                            About the Guide
                                        </p>


                                        <h2 className="mt-1 text-3xl font-black text-slate-900">
                                            Local Knowledge & Experience
                                        </h2>

                                    </div>

                                </div>


                                <p className="text-lg leading-9 text-slate-600">

                                    {
                                        guide.bio
                                        ??
                                        profile?.description
                                        ??
                                        'Experienced local guide available to help travellers explore Sri Lanka.'
                                    }

                                </p>


                                <div className="mt-9 grid gap-4 sm:grid-cols-2">

                                    <InfoCard
                                        icon={
                                            UserRound
                                        }
                                        label="Specialty"
                                        value={
                                            prettyValue(
                                                guide.specialty
                                            )
                                            ??
                                            'General Guiding'
                                        }
                                    />


                                    <InfoCard
                                        icon={
                                            CalendarDays
                                        }
                                        label="Experience"
                                        value={
                                            guide.experience_years
                                                ? `${guide.experience_years} years`
                                                : 'Not specified'
                                        }
                                    />


                                    <InfoCard
                                        icon={
                                            CircleDollarSign
                                        }
                                        label="Daily Rate"
                                        value={
                                            guide.daily_rate !== null
                                            &&
                                            guide.daily_rate !== undefined
                                            &&
                                            guide.daily_rate !== ''
                                                ? `LKR ${Number(
                                                    guide.daily_rate
                                                ).toLocaleString()}`
                                                : 'Contact for pricing'
                                        }
                                    />


                                    <InfoCard
                                        icon={
                                            Languages
                                        }
                                        label="Languages"
                                        value={
                                            languages.length > 0
                                                ? languages.join(
                                                    ', '
                                                )
                                                : 'Not specified'
                                        }
                                    />

                                </div>

                            </section>


                            {/* LANGUAGES */}

                            {
                                languages.length > 0
                                &&
                                (

                                    <section className="rounded-[2.5rem] border border-white bg-white p-8 shadow-xl">

                                        <p className="text-xs font-black uppercase tracking-[0.2em] text-blue-500">
                                            Communication
                                        </p>


                                        <h2 className="mt-2 text-3xl font-black text-slate-900">
                                            Languages Spoken
                                        </h2>


                                        <div className="mt-6 flex flex-wrap gap-3">

                                            {
                                                languages.map(
                                                    language => (

                                                        <span
                                                            key={
                                                                language
                                                            }
                                                            className="rounded-full border border-blue-100 bg-blue-50 px-4 py-2 text-sm font-bold text-blue-700"
                                                        >
                                                            {
                                                                language
                                                            }
                                                        </span>

                                                    )
                                                )
                                            }

                                        </div>

                                    </section>
                                )
                            }

                        </div>


                        {/* RIGHT / CONTACT */}

                        <aside className="lg:col-span-4">

                            <div className="sticky top-24 space-y-6">


                                <ListingInteractionPanel
                                    entityType="guide"
                                    entityId={
                                        guide.id
                                    }
                                    title="Contact Guide"
                                    contactOptions={
                                        guide.contact_options
                                        ??
                                        {}
                                    }
                                />


                                {
                                    profile?.qualifications
                                    &&
                                    (

                                        <section className="rounded-[2rem] bg-white p-7 shadow-xl">

                                            <p className="text-xs font-black uppercase tracking-[0.15em] text-slate-400">
                                                Qualifications
                                            </p>


                                            <p className="mt-3 whitespace-pre-line text-sm leading-7 text-slate-600">
                                                {
                                                    profile.qualifications
                                                }
                                            </p>

                                        </section>
                                    )
                                }

                            </div>

                        </aside>

                    </div>


                    {/* ========================================================
                        SERVED DESTINATIONS
                    ======================================================== */}

                    {
                        guide.locations?.length > 0
                        &&
                        (

                            <section>

                                <div className="mb-7">

                                    <p className="text-xs font-black uppercase tracking-[0.2em] text-blue-500">
                                        Areas of Expertise
                                    </p>


                                    <h2 className="mt-2 text-4xl font-black tracking-tight text-slate-900">
                                        Destinations This Guide Serves
                                    </h2>


                                    <p className="mt-3 max-w-3xl text-slate-500">
                                        Explore ATHARAMAN destinations where this guide offers local expertise.
                                    </p>

                                </div>


                                <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">

                                    {
                                        guide.locations.map(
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

                            </section>
                        )
                    }


                    {/* ========================================================
                        REVIEWS
                    ======================================================== */}

                    <ReviewSection
                        entityType="guide"
                        entityId={
                            guide.id
                        }
                        reviews={
                            guide.reviews
                            ??
                            []
                        }
                        averageRating={
                            guide.reviews_avg_rating
                            ??
                            0
                        }
                        reviewCount={
                            guide.reviews_count
                            ??
                            0
                        }
                        user={
                            user
                        }
                        onSaved={
                            () =>
                                loadGuide(
                                    false
                                )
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

            <div className="rounded-xl bg-white p-3 text-blue-500 shadow-sm">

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