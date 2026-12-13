import {
    router,
} from '@inertiajs/react';

import {
    AnimatePresence,
    motion,
} from 'framer-motion';

import {
    ArrowLeft,
    ChevronLeft,
    ChevronRight,
    Images,
} from 'lucide-react';


export default function ScenicMultiImageHero({
    images = [],
    currentImage = 0,
    setCurrentImage,
    alt = 'Travel destination',
    backHref,
    children,
}) {

    const count =
        images.length;


    if (
        count === 0
    ) {

        return null;
    }


    const safeIndex =
        Math.min(
            currentImage,
            count - 1,
        );


    const previous =
        () => {

            setCurrentImage(
                safeIndex === 0
                    ? count - 1
                    : safeIndex - 1,
            );
        };


    const next =
        () => {

            setCurrentImage(
                safeIndex === count - 1
                    ? 0
                    : safeIndex + 1,
            );
        };


    const imageAtOffset =
        offset =>
            images[
                (
                    safeIndex
                    + offset
                ) % count
            ];


    return (

        <section className="relative h-[72vh] min-h-[580px] overflow-hidden bg-slate-950">

            {/* MOBILE / TABLET: ACTIVE IMAGE */}

            <div className="absolute inset-0 lg:hidden">

                <AnimatePresence mode="wait">

                    <motion.img
                        key={
                            imageAtOffset(
                                0,
                            )
                        }
                        src={
                            imageAtOffset(
                                0,
                            )
                        }
                        alt={alt}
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
                            duration: 0.5,
                        }}
                        className="h-full w-full object-cover"
                    />

                </AnimatePresence>

            </div>


            {/* DESKTOP: ADAPTIVE MULTI-IMAGE COLLAGE */}

            {
                count === 1
                    ? (

                        <div className="absolute inset-0 hidden lg:block">

                            <img
                                src={
                                    imageAtOffset(
                                        0,
                                    )
                                }
                                alt={alt}
                                className="h-full w-full object-cover"
                            />

                        </div>
                    )

                    : count === 2
                        ? (

                            <div className="absolute inset-0 hidden grid-cols-2 gap-1 bg-slate-950 lg:grid">

                                <HeroImage
                                    src={
                                        imageAtOffset(
                                            0,
                                        )
                                    }
                                    alt={alt}
                                    onClick={
                                        () =>
                                            setCurrentImage(
                                                safeIndex,
                                            )
                                    }
                                />


                                <HeroImage
                                    src={
                                        imageAtOffset(
                                            1,
                                        )
                                    }
                                    alt={alt}
                                    onClick={
                                        () =>
                                            setCurrentImage(
                                                (
                                                    safeIndex
                                                    + 1
                                                ) % count,
                                            )
                                    }
                                />

                            </div>
                        )

                        : (

                            <div className="absolute inset-0 hidden grid-cols-[2fr_1fr] gap-1 bg-slate-950 lg:grid">

                                <HeroImage
                                    src={
                                        imageAtOffset(
                                            0,
                                        )
                                    }
                                    alt={alt}
                                    onClick={
                                        () =>
                                            setCurrentImage(
                                                safeIndex,
                                            )
                                    }
                                />


                                <div className="grid min-h-0 grid-rows-2 gap-1">

                                    <HeroImage
                                        src={
                                            imageAtOffset(
                                                1,
                                            )
                                        }
                                        alt={alt}
                                        onClick={
                                            () =>
                                                setCurrentImage(
                                                    (
                                                        safeIndex
                                                        + 1
                                                    ) % count,
                                                )
                                        }
                                    />


                                    <HeroImage
                                        src={
                                            imageAtOffset(
                                                2,
                                            )
                                        }
                                        alt={alt}
                                        onClick={
                                            () =>
                                                setCurrentImage(
                                                    (
                                                        safeIndex
                                                        + 2
                                                    ) % count,
                                                )
                                        }
                                    />

                                </div>

                            </div>
                        )
            }


            {/* OVERLAYS */}

            <div className="absolute inset-0 bg-gradient-to-r from-black/55 via-black/15 to-black/20" />
            <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-transparent to-slate-50" />


            {/* BACK */}

            {
                backHref
                &&
                (

                    <button
                        type="button"
                        onClick={
                            () =>
                                router.visit(
                                    backHref,
                                )
                        }
                        className="absolute left-6 top-24 z-20 rounded-2xl border border-white/30 bg-black/25 p-3 text-white backdrop-blur-md transition hover:bg-black/45 md:left-12"
                    >

                        <ArrowLeft
                            size={22}
                        />

                    </button>
                )
            }


            {/* NAVIGATION */}

            {
                count > 1
                &&
                (

                    <>

                        <button
                            type="button"
                            onClick={previous}
                            className="absolute left-6 top-1/2 z-20 -translate-y-1/2 rounded-2xl border border-white/20 bg-black/25 p-3 text-white backdrop-blur-md transition hover:bg-black/45"
                        >

                            <ChevronLeft />

                        </button>


                        <button
                            type="button"
                            onClick={next}
                            className="absolute right-6 top-1/2 z-20 -translate-y-1/2 rounded-2xl border border-white/20 bg-black/25 p-3 text-white backdrop-blur-md transition hover:bg-black/45"
                        >

                            <ChevronRight />

                        </button>


                        <div className="absolute right-6 top-24 z-20 flex items-center gap-2 rounded-full border border-white/20 bg-black/30 px-4 py-2 text-xs font-black text-white backdrop-blur-md md:right-12">

                            <Images
                                size={15}
                            />

                            {safeIndex + 1} / {count}

                        </div>

                    </>
                )
            }


            {/* PAGE-SPECIFIC CONTENT */}

            <div className="absolute inset-x-0 bottom-20 z-10">

                <div className="mx-auto max-w-7xl px-6 lg:px-8">
                    {children}
                </div>

            </div>

        </section>
    );
}


function HeroImage({
    src,
    alt,
    onClick,
}) {

    return (

        <button
            type="button"
            onClick={onClick}
            className="group relative min-h-0 overflow-hidden text-left"
        >

            <img
                src={src}
                alt={alt}
                className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.025]"
            />

            <div className="absolute inset-0 bg-black/0 transition group-hover:bg-black/10" />

        </button>
    );
}
