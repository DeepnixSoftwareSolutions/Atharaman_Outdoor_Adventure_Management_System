import {
    ArrowRight,
    PackageOpen,
    Store,
    Star
} from 'lucide-react';

import {
    motion
} from 'framer-motion';

import {
    getMainImage,
    prettyValue,
    ratingValue
} from './imageHelpers';


const fallback =
    'https://images.pexels.com/photos/1036857/pexels-photo-1036857.jpeg?auto=compress&cs=tinysrgb&w=800';


export default function ShopItemCard({
    item,
    onClick
}) {

    const rating =
        ratingValue(
            item.reviews_avg_rating
        );


    const image =
        getMainImage(
            item,
            fallback
        );

    const listingType = item.listing_type ?? 'rental';
    const hasRental = (listingType === 'rental' || listingType === 'both') && item.rental_price_per_day !== null && item.rental_price_per_day !== undefined && item.rental_price_per_day !== '';
    const hasRetail = (listingType === 'retail' || listingType === 'both') && item.retail_price !== null && item.retail_price !== undefined && item.retail_price !== '';

    const typeBadge =
        listingType === 'retail'
            ? { label: 'For Sale', className: 'bg-amber-500/90 text-white' }
            : listingType === 'both'
                ? { label: 'Rent & Buy', className: 'bg-violet-600/90 text-white' }
                : { label: 'For Rent', className: 'bg-blue-600/90 text-white' };


    return (

        <motion.div
            whileHover={{
                y: -12
            }}
            onClick={onClick}
            className="group flex h-full cursor-pointer flex-col overflow-hidden rounded-[2.5rem] border border-gray-100 bg-white shadow-xl shadow-gray-200/50 transition-all duration-500 hover:shadow-2xl hover:shadow-orange-500/10"
        >

            <div className="relative h-64 overflow-hidden">

                <motion.img
                    whileHover={{
                        scale: 1.1
                    }}
                    transition={{
                        duration: 0.8
                    }}
                    src={image}
                    alt={item.item_name}
                    className="h-full w-full object-cover"
                    onError={
                        event => {
                            event.currentTarget.src =
                                fallback;
                        }
                    }
                />


                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />


                <div className="absolute left-5 top-5 flex flex-wrap gap-2">

                    <span className="rounded-2xl bg-orange-500/90 px-4 py-2 text-[10px] font-black uppercase tracking-widest text-white shadow-lg">

                        {
                            prettyValue(
                                item.item_category
                            )
                        }

                    </span>

                    <span className={`rounded-2xl px-3 py-2 text-[10px] font-black uppercase tracking-widest shadow-lg ${typeBadge.className}`}>
                        {typeBadge.label}
                    </span>

                </div>


                {
                    rating > 0
                    && (

                        <div className="absolute right-5 top-5 flex items-center rounded-2xl bg-white/90 px-3 py-1.5 shadow-lg">

                            <Star
                                size={12}
                                className="mr-1 fill-current text-orange-500"
                            />

                            <span className="text-xs font-bold">
                                {rating.toFixed(1)}
                            </span>

                        </div>
                    )
                }


                <div className="absolute bottom-5 left-5">

                    <span
                        className={
                            item.stock_quantity > 0
                                ? 'rounded-xl bg-emerald-500/90 px-3 py-1.5 text-xs font-bold text-white'
                                : 'rounded-xl bg-red-500/90 px-3 py-1.5 text-xs font-bold text-white'
                        }
                    >

                        {
                            item.stock_quantity > 0
                                ? `${item.stock_quantity} Available`
                                : 'Out of Stock'
                        }

                    </span>

                </div>

            </div>


            <div className="flex flex-1 flex-col p-8">

                <div className="mb-2 flex items-center text-[10px] font-black uppercase tracking-widest text-orange-500">

                    <Store
                        size={13}
                        className="mr-1.5"
                    />

                    {
                        item.shop?.shop_name
                        ?? 'ATHARAMAN Partner'
                    }

                </div>


                <h3 className="mb-3 text-2xl font-bold text-gray-900 transition-colors group-hover:text-orange-500">

                    {item.item_name}

                </h3>


                <p className="mb-6 line-clamp-2 flex-1 text-sm leading-relaxed text-gray-500">

                    {
                        item.description
                        || 'Travel and adventure equipment available for rental.'
                    }

                </p>


                <div className="flex items-center justify-between border-t border-gray-50 pt-6">

                    <div className="space-y-1">
                        {hasRental && (
                            <div>
                                <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">
                                    Rent / Day
                                </p>
                                <p className="font-black text-gray-900">
                                    LKR {Number(item.rental_price_per_day).toLocaleString()}
                                </p>
                            </div>
                        )}
                        {hasRetail && (
                            <div>
                                <p className="text-[10px] font-bold uppercase tracking-widest text-amber-600">
                                    Buy (Retail)
                                </p>
                                <p className="font-black text-gray-900">
                                    LKR {Number(item.retail_price).toLocaleString()}
                                </p>
                            </div>
                        )}
                        {!hasRental && !hasRetail && (
                            <p className="font-black text-gray-900">
                                Contact for pricing
                            </p>
                        )}
                    </div>


                    <div className="flex items-center text-sm font-bold text-orange-500">

                        View Item

                        <ArrowRight
                            size={16}
                            className="ml-1.5"
                        />

                    </div>

                </div>

            </div>

        </motion.div>
    );
}