import { useEffect, useState } from 'react';
import {
    Leaf,
    Loader2,
    Pencil,
    Plus,
    Trash2,
    UtensilsCrossed,
    X,
} from 'lucide-react';
import { providerApi } from '@/Services/providerApi';
import { adminApi } from '@/Services/adminApi';
import { resolveImageUrl } from '@/Components/Public/Catalog/imageHelpers';

const CATEGORIES = [
    ['breakfast', 'Breakfast'],
    ['rice_and_curry', 'Rice & Curry'],
    ['kottu_and_roti', 'Kottu & Roti'],
    ['main_course', 'Main Course'],
    ['seafood', 'Seafood'],
    ['snacks_short_eats', 'Snacks & Short Eats'],
    ['desserts', 'Desserts'],
    ['beverages', 'Beverages'],
    ['other', 'Other'],
];

const emptyItemForm = {
    item_name: '',
    category: 'main_course',
    price: '',
    description: '',
    is_vegetarian: false,
    is_available: true,
    image: null,
};

export default function RestaurantMenuManager({
    restaurantId,
    mode = 'vendor', // 'vendor' | 'admin'
    initialItems = null,
}) {
    const [items, setItems] = useState(Array.isArray(initialItems) ? initialItems : []);
    const [loading, setLoading] = useState(!Array.isArray(initialItems));
    const [showForm, setShowForm] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [form, setForm] = useState(emptyItemForm);
    const [saving, setSaving] = useState(false);
    const [deletingId, setDeletingId] = useState(null);
    const [error, setError] = useState(null);

    const loadItems = async () => {
        try {
            setLoading(true);
            setError(null);
            const { data } =
                mode === 'admin'
                    ? await adminApi.restaurantMenuItems(restaurantId)
                    : await providerApi.getMenuItems(restaurantId);
            setItems(Array.isArray(data) ? data : []);
        } catch (err) {
            setError(err.response?.data?.message ?? 'Failed to load menu items.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!Array.isArray(initialItems)) {
            loadItems();
        }
    }, [restaurantId, mode]);

    const openCreate = () => {
        setEditingItem(null);
        setForm(emptyItemForm);
        setError(null);
        setShowForm(true);
    };

    const openEdit = (item) => {
        setEditingItem(item);
        setForm({
            item_name: item.item_name ?? '',
            category: item.category ?? 'main_course',
            price: item.price ?? '',
            description: item.description ?? '',
            is_vegetarian: Boolean(item.is_vegetarian),
            is_available: Boolean(item.is_available),
            image: null,
        });
        setError(null);
        setShowForm(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            setSaving(true);
            setError(null);

            const formData = new FormData();
            formData.append('item_name', form.item_name.trim());
            formData.append('category', form.category);
            formData.append('price', form.price);
            if (form.description.trim()) {
                formData.append('description', form.description.trim());
            }
            formData.append('is_vegetarian', form.is_vegetarian ? '1' : '0');
            formData.append('is_available', form.is_available ? '1' : '0');
            if (form.image) {
                formData.append('image', form.image);
            }

            if (editingItem) {
                if (mode === 'admin') {
                    await adminApi.updateRestaurantMenuItem(restaurantId, editingItem.id, formData);
                } else {
                    await providerApi.updateMenuItem(restaurantId, editingItem.id, formData);
                }
            } else {
                if (mode === 'admin') {
                    await adminApi.createRestaurantMenuItem(restaurantId, formData);
                } else {
                    await providerApi.createMenuItem(restaurantId, formData);
                }
            }

            setShowForm(false);
            setEditingItem(null);
            setForm(emptyItemForm);
            await loadItems();
        } catch (err) {
            const firstErr = err.response?.data?.errors
                ? Object.values(err.response.data.errors).flat()[0]
                : null;
            setError(firstErr ?? err.response?.data?.message ?? 'Failed to save menu item.');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (item) => {
        try {
            setDeletingId(item.id);
            setError(null);
            if (mode === 'admin') {
                await adminApi.deleteRestaurantMenuItem(restaurantId, item.id);
            } else {
                await providerApi.deleteMenuItem(restaurantId, item.id);
            }
            await loadItems();
        } catch (err) {
            setError(err.response?.data?.message ?? 'Failed to delete menu item.');
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50/80 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                    <UtensilsCrossed size={18} className="text-amber-600" />
                    <h3 className="text-sm font-black uppercase tracking-wider text-slate-800">
                        Menu Items ({items.length})
                    </h3>
                </div>

                {!showForm && (
                    <button
                        type="button"
                        onClick={openCreate}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-black text-white transition hover:bg-emerald-700"
                    >
                        <Plus size={14} />
                        Add Food Item
                    </button>
                )}
            </div>

            {error && (
                <div className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
                    {error}
                </div>
            )}

            {showForm && (
                <form
                    onSubmit={handleSubmit}
                    className="mt-4 space-y-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
                >
                    <div className="flex items-center justify-between">
                        <p className="text-xs font-black uppercase tracking-wider text-slate-700">
                            {editingItem ? 'Edit Menu Item' : 'Add New Menu Item'}
                        </p>
                        <button
                            type="button"
                            onClick={() => {
                                setShowForm(false);
                                setEditingItem(null);
                            }}
                            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                        >
                            <X size={16} />
                        </button>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <label className="block">
                            <span className="text-xs font-bold text-slate-600">Item Name *</span>
                            <input
                                type="text"
                                required
                                value={form.item_name}
                                onChange={e => setForm(prev => ({ ...prev, item_name: e.target.value }))}
                                placeholder="e.g. Chicken Kottu"
                                className="mt-1 block w-full rounded-lg border-slate-300 text-sm focus:border-emerald-500 focus:ring-emerald-500"
                            />
                        </label>

                        <label className="block">
                            <span className="text-xs font-bold text-slate-600">Category *</span>
                            <select
                                value={form.category}
                                onChange={e => setForm(prev => ({ ...prev, category: e.target.value }))}
                                className="mt-1 block w-full rounded-lg border-slate-300 text-sm focus:border-emerald-500 focus:ring-emerald-500"
                            >
                                {CATEGORIES.map(([value, label]) => (
                                    <option key={value} value={value}>{label}</option>
                                ))}
                            </select>
                        </label>

                        <label className="block">
                            <span className="text-xs font-bold text-slate-600">Price (LKR) *</span>
                            <input
                                type="number"
                                min="0"
                                step="0.01"
                                required
                                value={form.price}
                                onChange={e => setForm(prev => ({ ...prev, price: e.target.value }))}
                                placeholder="1250"
                                className="mt-1 block w-full rounded-lg border-slate-300 text-sm focus:border-emerald-500 focus:ring-emerald-500"
                            />
                        </label>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <label className="block">
                            <span className="text-xs font-bold text-slate-600">Short Description</span>
                            <input
                                type="text"
                                value={form.description}
                                onChange={e => setForm(prev => ({ ...prev, description: e.target.value }))}
                                placeholder="Ingredients or serving note..."
                                className="mt-1 block w-full rounded-lg border-slate-300 text-sm focus:border-emerald-500 focus:ring-emerald-500"
                            />
                        </label>

                        <label className="block">
                            <span className="text-xs font-bold text-slate-600">Dish Photo (Optional)</span>
                            <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                onChange={e => setForm(prev => ({ ...prev, image: e.target.files?.[0] ?? null }))}
                                className="mt-1 block w-full text-xs text-slate-500 file:mr-3 file:rounded-lg file:border-0 file:bg-slate-100 file:px-3 file:py-1.5 file:font-bold file:text-slate-700 hover:file:bg-slate-200"
                            />
                        </label>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                        <div className="flex flex-wrap items-center gap-4">
                            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-bold text-slate-700">
                                <input
                                    type="checkbox"
                                    checked={form.is_vegetarian}
                                    onChange={e => setForm(prev => ({ ...prev, is_vegetarian: e.target.checked }))}
                                    className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                                />
                                Vegetarian
                            </label>

                            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-bold text-slate-700">
                                <input
                                    type="checkbox"
                                    checked={form.is_available}
                                    onChange={e => setForm(prev => ({ ...prev, is_available: e.target.checked }))}
                                    className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                                />
                                Available Now
                            </label>
                        </div>

                        <button
                            type="submit"
                            disabled={saving}
                            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-xs font-black text-white hover:bg-slate-800 disabled:opacity-50"
                        >
                            {saving && <Loader2 size={14} className="animate-spin" />}
                            {editingItem ? 'Save Changes' : 'Add to Menu'}
                        </button>
                    </div>
                </form>
            )}

            {loading ? (
                <div className="flex items-center gap-2 py-6 text-xs font-semibold text-slate-500">
                    <Loader2 size={15} className="animate-spin" />
                    Loading menu...
                </div>
            ) : items.length === 0 ? (
                <p className="mt-3 text-xs font-medium text-slate-500">
                    No food items added yet. Click &ldquo;Add Food Item&rdquo; to list dishes and prices for travellers.
                </p>
            ) : (
                <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {items.map(item => {
                        const thumb = item.images?.[0]
                            ? resolveImageUrl(item.images[0], null)
                            : null;

                        return (
                            <div
                                key={item.id}
                                className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3"
                            >
                                <div className="flex min-w-0 items-center gap-3">
                                    {thumb && (
                                        <img
                                            src={thumb}
                                            alt={item.item_name}
                                            className="h-11 w-11 shrink-0 rounded-lg object-cover"
                                        />
                                    )}
                                    <div className="min-w-0">
                                        <div className="flex items-center gap-1.5">
                                            <p className="truncate text-sm font-black text-slate-900">
                                                {item.item_name}
                                            </p>
                                            {item.is_vegetarian && (
                                                <Leaf size={12} className="shrink-0 text-emerald-600" />
                                            )}
                                            {!item.is_available && (
                                                <span className="rounded bg-red-100 px-1.5 py-0.5 text-[10px] font-bold text-red-700">
                                                    Off
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-xs font-bold text-emerald-700">
                                            LKR {Number(item.price).toLocaleString()}
                                            <span className="ml-2 font-medium capitalize text-slate-400">
                                                {item.category?.replaceAll('_', ' ')}
                                            </span>
                                        </p>
                                    </div>
                                </div>

                                <div className="flex shrink-0 items-center gap-1">
                                    <button
                                        type="button"
                                        onClick={() => openEdit(item)}
                                        className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-blue-600"
                                        title="Edit"
                                    >
                                        <Pencil size={14} />
                                    </button>
                                    <button
                                        type="button"
                                        disabled={deletingId === item.id}
                                        onClick={() => handleDelete(item)}
                                        className="rounded-lg p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                                        title="Delete"
                                    >
                                        {deletingId === item.id ? (
                                            <Loader2 size={14} className="animate-spin" />
                                        ) : (
                                            <Trash2 size={14} />
                                        )}
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
