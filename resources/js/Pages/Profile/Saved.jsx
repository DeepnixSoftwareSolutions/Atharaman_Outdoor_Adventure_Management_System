import { Head, router } from '@inertiajs/react';
import axios from 'axios';
import { Heart, MapPin, Star, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import PublicLayout from '@/Layouts/PublicLayout';
import { prettyValue, resolveImageUrl } from '@/Components/Public/Catalog/imageHelpers';

const typeMeta = {
    location: { label: 'Location', href: id => `/locations/${id}`, accent: 'text-orange-600 bg-orange-50' },
    guide: { label: 'Guide', href: id => `/guides/${id}`, accent: 'text-blue-600 bg-blue-50' },
    accommodation: { label: 'Accommodation', href: id => `/accommodations/${id}`, accent: 'text-emerald-600 bg-emerald-50' },
    restaurant: { label: 'Restaurant & Cafe', href: id => `/restaurants/${id}`, accent: 'text-amber-600 bg-amber-50' },
    shop: { label: 'Gear Shop', href: id => `/shops/${id}`, accent: 'text-violet-600 bg-violet-50' },
    shop_item: { label: 'Equipment', href: id => `/shop-items/${id}`, accent: 'text-orange-600 bg-orange-50' },
    vehicle: { label: 'Vehicle', href: id => `/vehicles/${id}`, accent: 'text-cyan-600 bg-cyan-50' },
};

const fallbacks = {
    location: 'https://images.pexels.com/photos/1591373/pexels-photo-1591373.jpeg?auto=compress&cs=tinysrgb&w=900',
    guide: 'https://images.pexels.com/photos/3760259/pexels-photo-3760259.jpeg?auto=compress&cs=tinysrgb&w=900',
    accommodation: 'https://images.pexels.com/photos/1838554/pexels-photo-1838554.jpeg?auto=compress&cs=tinysrgb&w=900',
    restaurant: 'https://images.pexels.com/photos/262978/pexels-photo-262978.jpeg?auto=compress&cs=tinysrgb&w=900',
    shop: 'https://images.pexels.com/photos/1036857/pexels-photo-1036857.jpeg?auto=compress&cs=tinysrgb&w=900',
    shop_item: 'https://images.pexels.com/photos/1687845/pexels-photo-1687845.jpeg?auto=compress&cs=tinysrgb&w=900',
    vehicle: 'https://images.pexels.com/photos/1119487/pexels-photo-1119487.jpeg?auto=compress&cs=tinysrgb&w=900',
};

export default function Saved() {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [removing, setRemoving] = useState(null);

    const loadSaved = async () => {
        try {
            setLoading(true);
            setError(null);
            const { data } = await axios.get('/api/interactions/bookmarks');
            setItems(data.items ?? []);
        } catch (requestError) {
            setError(requestError.response?.data?.message ?? 'Unable to load your saved places and services.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { loadSaved(); }, []);

    const remove = async item => {
        try {
            setRemoving(`${item.entity_type}-${item.entity.id}`);
            await axios.delete(`/api/interactions/${item.entity_type}/${item.entity.id}/bookmark`);
            setItems(current => current.filter(saved => saved.bookmark_id !== item.bookmark_id));
        } finally {
            setRemoving(null);
        }
    };

    return (
        <PublicLayout>
            <Head title="Saved & Wishlist" />
            <div className="min-h-screen bg-slate-50 pb-24">
                <section className="bg-slate-950 px-6 pb-20 pt-20 text-white">
                    <div className="mx-auto max-w-7xl lg:px-2">
                        <p className="text-xs font-black uppercase tracking-[0.3em] text-orange-400">Your Collection</p>
                        <div className="mt-4 flex items-end justify-between gap-8">
                            <div>
                                <h1 className="text-4xl font-black tracking-tight md:text-6xl">Saved & Wishlist</h1>
                                <p className="mt-4 max-w-2xl text-base leading-7 text-white/60">Keep the destinations and travel services that caught your eye in one place, then return when you are ready to plan.</p>
                            </div>
                            <Heart className="hidden text-orange-400 md:block" size={54} />
                        </div>
                    </div>
                </section>

                <main className="mx-auto max-w-7xl px-6 py-12 lg:px-8">
                    {loading ? (
                        <div className="py-24 text-center"><div className="mx-auto h-11 w-11 animate-spin rounded-full border-4 border-orange-100 border-t-orange-500" /><p className="mt-4 text-sm font-semibold text-slate-500">Loading your saved collection...</p></div>
                    ) : error ? (
                        <div className="rounded-3xl border border-red-100 bg-red-50 p-8 text-center text-red-700">{error}</div>
                    ) : items.length === 0 ? (
                        <div className="rounded-[2.5rem] border border-dashed border-slate-200 bg-white px-6 py-20 text-center">
                            <Heart size={42} className="mx-auto text-slate-300" />
                            <h2 className="mt-5 text-2xl font-black text-slate-900">Nothing saved yet</h2>
                            <p className="mx-auto mt-2 max-w-xl text-slate-500">Use the bookmark action on Locations, Guides, Accommodations, Restaurants &amp; Cafes, Equipment or Vehicles and they will appear here.</p>
                            <button onClick={() => router.visit('/locations')} className="mt-7 rounded-xl bg-orange-500 px-5 py-3 text-sm font-black text-white hover:bg-orange-600">Explore Locations</button>
                        </div>
                    ) : (
                        <>
                            <div className="mb-7 flex items-center justify-between">
                                <p className="text-sm font-semibold text-slate-500"><span className="font-black text-slate-900">{items.length}</span> saved {items.length === 1 ? 'item' : 'items'}</p>
                            </div>
                            <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                                {items.map(item => <SavedCard key={item.bookmark_id} item={item} removing={removing} onRemove={() => remove(item)} />)}
                            </div>
                        </>
                    )}
                </main>
            </div>
        </PublicLayout>
    );
}

function SavedCard({ item, removing, onRemove }) {
    const entity = item.entity;
    const meta = typeMeta[item.entity_type];
    const primary = entity.images?.find(image => image.is_primary) ?? entity.images?.[0] ?? null;
    const image = primary ? resolveImageUrl(primary, fallbacks[item.entity_type]) : fallbacks[item.entity_type];
    const title = entity.name ?? entity.accommodation_name ?? entity.restaurant_name ?? entity.shop_name ?? entity.vehicle_make_model ?? entity.item_name ?? entity.business_profile?.display_name ?? 'Saved listing';
    const subtitle = entity.location_label ?? entity.district ?? entity.address ?? entity.shop?.shop_name ?? entity.specialty ?? null;
    const rating = Number(entity.reviews_avg_rating ?? 0);
    const key = `${item.entity_type}-${entity.id}`;

    return (
        <article className="group overflow-hidden rounded-[2rem] border border-slate-100 bg-white shadow-lg shadow-slate-200/50 transition hover:-translate-y-1 hover:shadow-xl">
            <button type="button" onClick={() => router.visit(meta.href(entity.id))} className="block w-full text-left">
                <div className="relative h-56 overflow-hidden bg-slate-100">
                    <img src={image} alt={title} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                    <span className={`absolute left-4 top-4 rounded-full px-3 py-1.5 text-[10px] font-black uppercase tracking-widest ${meta.accent}`}>{meta.label}</span>
                    {rating > 0 && <span className="absolute right-4 top-4 flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1.5 text-xs font-black text-slate-800"><Star size={11} className="fill-orange-400 text-orange-400" />{rating.toFixed(1)}</span>}
                </div>
                <div className="p-6">
                    <h2 className="line-clamp-2 text-xl font-black text-slate-900">{title}</h2>
                    {subtitle && <p className="mt-3 flex items-start gap-2 text-sm text-slate-500"><MapPin size={15} className="mt-0.5 shrink-0 text-orange-500" />{prettyValue(subtitle)}</p>}
                </div>
            </button>
            <div className="border-t border-slate-100 px-6 py-4">
                <button type="button" disabled={removing === key} onClick={onRemove} className="inline-flex items-center gap-2 text-xs font-black text-slate-400 transition hover:text-red-600 disabled:opacity-50"><Trash2 size={15} />{removing === key ? 'Removing...' : 'Remove from saved'}</button>
            </div>
        </article>
    );
}
