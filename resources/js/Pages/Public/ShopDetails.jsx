import { useEffect, useMemo, useState } from 'react';
import { Head, router } from '@inertiajs/react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { MapPin, Package, Star, Store } from 'lucide-react';
import PublicLayout from '@/Layouts/PublicLayout';
import ScenicMultiImageHero from '@/Components/Public/Common/ScenicMultiImageHero';
import LocationMap from '@/Components/Public/Locations/LocationMap';
import ListingInteractionPanel from '@/Components/Public/Interactions/ListingInteractionPanel';
import ShopItemCard from '@/Components/Public/Catalog/ShopItemCard';
import { ratingValue, resolveImageUrl } from '@/Components/Public/Catalog/imageHelpers';

const fallbackHero =
    'https://images.pexels.com/photos/1036857/pexels-photo-1036857.jpeg?auto=compress&cs=tinysrgb&w=1600';

export default function ShopDetails({ shopId }) {
    const [shop, setShop] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [currentImage, setCurrentImage] = useState(0);
    const [activeTab, setActiveTab] = useState('all');

    useEffect(() => {
        let cancelled = false;

        const loadShop = async () => {
            try {
                setLoading(true);
                setError(null);
                const { data } = await axios.get(`/api/catalog/shops/${shopId}`);
                if (!cancelled) {
                    setShop(data);
                }
            } catch (err) {
                if (!cancelled) {
                    setError(err.response?.data?.message ?? 'Unable to load shop details.');
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        loadShop();
        return () => {
            cancelled = true;
        };
    }, [shopId]);

    const images = useMemo(() => {
        if (!shop?.images?.length) {
            return [fallbackHero];
        }
        return shop.images.map(img => resolveImageUrl(img, fallbackHero));
    }, [shop]);

    const items = shop?.items ?? [];

    const filteredItems = useMemo(() => {
        if (activeTab === 'rental') {
            return items.filter(i => ['rental', 'both'].includes(i.listing_type ?? 'rental'));
        }
        if (activeTab === 'retail') {
            return items.filter(i => ['retail', 'both'].includes(i.listing_type ?? 'rental'));
        }
        return items;
    }, [items, activeTab]);

    if (loading) {
        return (
            <PublicLayout>
                <div className="flex min-h-[70vh] items-center justify-center">
                    <div className="h-12 w-12 animate-spin rounded-full border-4 border-violet-100 border-t-violet-600" />
                </div>
            </PublicLayout>
        );
    }

    if (error || !shop) {
        return (
            <PublicLayout>
                <div className="mx-auto max-w-2xl px-6 py-32 text-center">
                    <h1 className="text-3xl font-black text-slate-900">Shop unavailable</h1>
                    <p className="mt-3 text-slate-500">{error ?? 'This shop could not be found.'}</p>
                    <button
                        type="button"
                        onClick={() => router.visit('/shop-items')}
                        className="mt-8 rounded-2xl bg-slate-900 px-6 py-3 text-sm font-black text-white hover:bg-slate-800"
                    >
                        Browse All Equipment
                    </button>
                </div>
            </PublicLayout>
        );
    }

    const rating = ratingValue(shop.reviews_avg_rating);

    return (
        <PublicLayout>
            <Head title={shop.shop_name} />

            <div className="min-h-screen bg-slate-50">
                <ScenicMultiImageHero
                    images={images}
                    currentImage={currentImage}
                    setCurrentImage={setCurrentImage}
                    alt={shop.shop_name}
                    backHref="/shop-items"
                >
                    <motion.div initial={{ opacity: 0, y: 25 }} animate={{ opacity: 1, y: 0 }}>
                        <div className="mb-5 flex flex-wrap items-center gap-3">
                            <span className="rounded-full bg-violet-600 px-4 py-2 text-[10px] font-black uppercase tracking-[0.2em] text-white">
                                Gear &amp; Equipment Shop
                            </span>

                            {shop.rental_items_count > 0 && (
                                <span className="rounded-full bg-blue-600/90 px-4 py-2 text-xs font-bold text-white">
                                    {shop.rental_items_count} For Rent
                                </span>
                            )}

                            {shop.retail_items_count > 0 && (
                                <span className="rounded-full bg-amber-500/90 px-4 py-2 text-xs font-bold text-white">
                                    {shop.retail_items_count} For Sale
                                </span>
                            )}

                            <span className="flex items-center gap-2 rounded-full border border-white/20 bg-black/30 px-4 py-2 text-xs font-bold text-white backdrop-blur-md">
                                <Star size={14} className="fill-orange-400 text-orange-400" />
                                {rating > 0 ? rating.toFixed(1) : 'New'}
                                <span className="text-white/60">({shop.reviews_count ?? 0} reviews)</span>
                            </span>
                        </div>

                        <h1 className="max-w-5xl text-5xl font-black tracking-tight text-white drop-shadow-xl md:text-7xl">
                            {shop.shop_name}
                        </h1>

                        <div className="mt-5 flex max-w-3xl items-start gap-2 font-semibold text-white/90">
                            <MapPin size={18} className="mt-0.5 shrink-0 text-violet-300" />
                            <span>{shop.address}</span>
                        </div>
                    </motion.div>
                </ScenicMultiImageHero>

                <main className="relative z-10 mx-auto -mt-10 max-w-7xl space-y-14 px-6 pb-28 lg:px-8">
                    <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
                        <div className="space-y-10 lg:col-span-8">
                            {/* EQUIPMENT CATALOG (RENTAL & RETAIL TABS) */}
                            <section className="rounded-[2.5rem] border border-white bg-white p-8 shadow-xl md:p-10">
                                <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
                                    <div className="flex items-center gap-4">
                                        <div className="rounded-2xl bg-violet-100 p-4 text-violet-600">
                                            <Package size={26} />
                                        </div>
                                        <div>
                                            <p className="text-xs font-black uppercase tracking-[0.2em] text-violet-600">
                                                Shop Inventory
                                            </p>
                                            <h2 className="mt-1 text-3xl font-black text-slate-900">
                                                Equipment &amp; Gear
                                            </h2>
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap gap-2">
                                        {[
                                            { value: 'all', label: `All (${items.length})` },
                                            { value: 'rental', label: `For Rent (${shop.rental_items_count ?? 0})` },
                                            { value: 'retail', label: `For Sale (${shop.retail_items_count ?? 0})` },
                                        ].map(tab => (
                                            <button
                                                key={tab.value}
                                                type="button"
                                                onClick={() => setActiveTab(tab.value)}
                                                className={`rounded-full px-4 py-2 text-xs font-black transition ${
                                                    activeTab === tab.value
                                                        ? 'bg-violet-600 text-white shadow-md shadow-violet-600/20'
                                                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                                }`}
                                            >
                                                {tab.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {filteredItems.length === 0 ? (
                                    <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 py-12 text-center">
                                        <p className="font-bold text-slate-700">No equipment in this category yet.</p>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                                        {filteredItems.map(item => (
                                            <ShopItemCard
                                                key={item.id}
                                                item={{ ...item, shop: { id: shop.id, shop_name: shop.shop_name } }}
                                                onClick={() => router.visit(`/shop-items/${item.id}`)}
                                            />
                                        ))}
                                    </div>
                                )}
                            </section>

                            {/* MAP */}
                            <section className="rounded-[2.5rem] border border-white bg-white p-6 shadow-xl">
                                <div className="mb-6 px-2 pt-2">
                                    <p className="text-xs font-black uppercase tracking-[0.2em] text-violet-600">
                                        Location
                                    </p>
                                    <h2 className="mt-1 text-3xl font-black text-slate-900">
                                        Find This Shop
                                    </h2>
                                    <p className="mt-2 text-sm text-slate-500">{shop.address}</p>
                                </div>

                                <LocationMap
                                    latitude={shop.latitude}
                                    longitude={shop.longitude}
                                    name={shop.shop_name}
                                />
                            </section>
                        </div>

                        {/* RIGHT SIDEBAR */}
                        <aside className="lg:col-span-4">
                            <div className="sticky top-28 space-y-6">
                                <ListingInteractionPanel
                                    entityType="shop"
                                    entityId={shop.id}
                                    contactOptions={shop.contact_options}
                                />

                                {shop.business_profile && (
                                    <section className="rounded-[2rem] border border-slate-100 bg-white p-7 shadow-lg">
                                        <div className="flex items-center gap-3">
                                            <div className="rounded-xl bg-violet-50 p-3 text-violet-600">
                                                <Store size={20} />
                                            </div>
                                            <div>
                                                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                                                    Verified Partner
                                                </p>
                                                <p className="font-black text-slate-900">
                                                    {shop.business_profile.display_name}
                                                </p>
                                            </div>
                                        </div>
                                        {shop.business_profile.description && (
                                            <p className="mt-4 text-sm leading-6 text-slate-500">
                                                {shop.business_profile.description}
                                            </p>
                                        )}
                                    </section>
                                )}
                            </div>
                        </aside>
                    </div>
                </main>
            </div>
        </PublicLayout>
    );
}
