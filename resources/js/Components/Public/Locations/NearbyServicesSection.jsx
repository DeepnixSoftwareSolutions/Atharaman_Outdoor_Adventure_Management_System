import {
    ChevronLeft,
    ChevronRight,
    MapPin
} from 'lucide-react';

import {
    motion
} from 'framer-motion';

import {
    useRef
} from 'react';


export default function NearbyServicesSection({
    title,
    subtitle,
    items = [],
    renderItem,
    showDistance = false,
    headerAction = null,
    emptyMessage = null,
}) {

    const scrollRef =
        useRef(null);


    if (
        items.length === 0
        && !emptyMessage
    ) {
        return null;
    }


    const scroll =
        direction => {

            const container =
                scrollRef.current;


            if (
                !container
            ) {
                return;
            }


            const amount =
                Math.max(
                    container.clientWidth * 0.8,
                    300
                );


            container.scrollBy({
                left:
                    direction === 'left'
                        ? -amount
                        : amount,

                behavior:
                    'smooth'
            });
        };


    return (

        <section>

            <div className="mb-7 flex items-end justify-between gap-5">

                <div>

                    <h2 className="text-3xl font-black tracking-tight text-slate-900">
                        {title}
                    </h2>


                    <p className="mt-1 text-sm font-medium text-slate-500">
                        {subtitle}
                    </p>

                </div>


                <div className="flex flex-wrap items-center gap-3">
                    {headerAction}

                    {
                        items.length > 4
                        && (

                        <div className="hidden items-center gap-2 sm:flex">

                            <button
                                type="button"
                                onClick={
                                    () =>
                                        scroll(
                                            'left'
                                        )
                                }
                                className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:border-slate-300 hover:bg-slate-50"
                                aria-label={`Scroll ${title} left`}
                            >

                                <ChevronLeft
                                    size={19}
                                />

                            </button>


                            <button
                                type="button"
                                onClick={
                                    () =>
                                        scroll(
                                            'right'
                                        )
                                }
                                className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:border-slate-300 hover:bg-slate-50"
                                aria-label={`Scroll ${title} right`}
                            >

                                <ChevronRight
                                    size={19}
                                />

                            </button>

                        </div>
                    )
                }
                </div>

            </div>


            {
                items.length === 0
                    ? (
                        <div className="rounded-[2rem] border border-dashed border-slate-200 bg-white px-6 py-10 text-center">
                            <p className="text-sm font-bold text-slate-600">{emptyMessage}</p>
                        </div>
                    )
                    : (
                        <div
                            ref={
                                scrollRef
                            }
                            className="flex snap-x snap-mandatory gap-7 overflow-x-auto pb-4 scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                        >

                {
                    items.map(
                        (
                            item,
                            index
                        ) => (

                            <motion.div
                                key={
                                    item.id
                                }
                                initial={{
                                    opacity: 0,
                                    y: 20
                                }}
                                whileInView={{
                                    opacity: 1,
                                    y: 0
                                }}
                                viewport={{
                                    once: true,
                                    amount: 0.2
                                }}
                                transition={{
                                    delay:
                                        Math.min(
                                            index,
                                            4
                                        )
                                        *
                                        0.05
                                }}
                                className="relative w-[85%] shrink-0 snap-start sm:w-[48%] lg:w-[31%] xl:w-[23.5%]"
                            >

                                {
                                    showDistance
                                    && item.distance_meters !== null
                                    && item.distance_meters !== undefined
                                    && Number.isFinite(Number(item.distance_meters))
                                    && (
                                        <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-slate-900/90 px-3 py-1 text-[11px] font-black text-white shadow-sm">
                                            <MapPin size={11} className="text-emerald-400" />
                                            {(Number(item.distance_meters) / 1000).toFixed(1)} km away
                                        </div>
                                    )
                                }

                                {
                                    renderItem(
                                        item
                                    )
                                }

                            </motion.div>

                        )
                    )
                }

                        </div>
                    )
            }

        </section>
    );
}