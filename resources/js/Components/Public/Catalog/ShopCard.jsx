import {
    ArrowRight,
    MapPin,
    Package,
    Star,
    Store,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { getMainImage, ratingValue } from './imageHelpers';

const fallback =
    'https://images.pexels.com/photos/1036857/pexels-photo-1036857.jpeg?auto=compress&cs=tinysrgb&w=800';

export default function ShopCard({ shop, onClick }) {
    const rating = ratingValue(shop.reviews_avg_rating);
    const image = getMainImage(shop, fallback);
    const rentalCount = Number(shop.rental_items_count ?? 0);
    const retailCount = Number(shop.retail_items_count ?? 0);
    const totalItems = Number(shop.items_count ?? shop.items?.length ?? 0);

    return (
        <motion.div
            whileHover={{ y: -12 }}
            onClick={onClick}
            className="group flex h-full cursor-pointer flex-col overflow-hidden rounded-[2.5rem] border border-gray-100 bg-white shadow-xl shadow-gray-200/50 transition-all duration-500 hover:shadow-2xl hover:shadow-violet-500/10"
        >
            <div className="relative h-64 overflow-hidden">
                <motion.img
                    whileHover={{ scale: 1.1 }}
                    transition={{ duration: 0.8 }}
                    src={image}
                    alt={shop.shop_name}
                    className="h-full w-full object-cover"
                    onError={event => {
                        event.currentTarget.src = fallback;
                    }}
                />

                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />

                <div className="absolute left-5 top-5 flex flex-wrap gap-2">
                    {rentalCount > 0 && (
                        <span className="rounded-2xl bg-blue-600/90 px-3.5 py-1.5 text-[10px] font-black uppercase tracking-widest text-white shadow-lg">
                            Rent ({rentalCount})
                        </span>
                    )}
                    {retailCount > 0 && (
                        <span className="rounded-2xl bg-amber-500/90 px-3.5 py-1.5 text-[10px] font-black uppercase tracking-widest text-white shadow-lg">
                            Retail ({retailCount})
                        </span>
                    )}
                </div>

                {rating > 0 && (
                    <div className="absolute right-5 top-5 flex items-center rounded-2xl bg-white/90 px-3 py-1.5 shadow-lg">
                        <Star size={12} className="mr-1 fill-current text-orange-500" />
                        <span className="text-xs font-bold">{rating.toFixed(1)}</span>
                    </div>
                )}

                <div className="absolute bottom-5 left-5 right-5">
                    <div className="flex items-center text-[10px] font-bold uppercase tracking-widest text-white/90">
                        <MapPin size={11} className="mr-1.5 shrink-0 text-violet-300" />
                        <span className="truncate">{shop.address}</span>
                    </div>
                </div>
            </div>

            <div className="flex flex-1 flex-col p-8">
                <div className="mb-2 flex items-center text-[10px] font-black uppercase tracking-widest text-violet-600">
                    <Store size={13} className="mr-1.5" />
                    Gear &amp; Equipment Shop
                </div>

                <h3 className="mb-3 text-2xl font-bold text-gray-900 transition-colors group-hover:text-violet-600">
                    {shop.shop_name}
                </h3>

                <p className="mb-6 flex-1 text-sm leading-relaxed text-gray-500">
                    {shop.business_profile?.display_name
                        ? `Operated by ${shop.business_profile.display_name}.`
                        : 'Outdoor adventure gear available for rent and purchase.'}
                </p>

                <div className="flex items-center justify-between border-t border-gray-50 pt-6">
                    <div className="flex items-center gap-2 text-xs font-black text-slate-700">
                        <Package size={15} className="text-violet-600" />
                        {totalItems} {totalItems === 1 ? 'item' : 'items'}
                    </div>

                    <div className="flex items-center text-sm font-bold text-violet-600">
                        Visit Shop
                        <ArrowRight size={16} className="ml-1.5" />
                    </div>
                </div>
            </div>
        </motion.div>
    );
}
