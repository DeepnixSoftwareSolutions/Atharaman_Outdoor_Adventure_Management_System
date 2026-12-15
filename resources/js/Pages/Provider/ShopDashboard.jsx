import {
    useEffect,
    useMemo,
    useState,
} from 'react';

import {
    Head,
    Link,
    usePage,
} from '@inertiajs/react';

import {
    ArrowLeft,
    BadgeCheck,
    Boxes,
    Camera,
    CircleAlert,
    Edit3,
    Loader2,
    MapPin,
    Package,
    Plus,
    Save,
    ShoppingBag,
    Store,
    Trash2,
    X,
} from 'lucide-react';

import PublicLayout from '@/Layouts/PublicLayout';
import LocationMapPicker from '@/Components/Common/LocationMapPicker';

import {
    providerApi,
} from '@/Services/providerApi';

import {
    useConfirm,
} from '@/Contexts/ConfirmContext';


const emptyShopForm = {

    shop_name: '',

    address: '',

    contact_number: '',

    whatsapp_number: '',

    latitude: '',

    longitude: '',

    store_image: null,
};


const emptyItemForm = {

    item_name: '',

    item_category: 'camping_gear',

    listing_type: 'rental',

    description: '',

    rental_price_per_day: '',

    retail_price: '',

    stock_quantity: '',

    images: [],
};


const ITEM_CATEGORIES = [

    {
        value: 'camping_gear',
        label: 'Camping Gear',
    },

    {
        value: 'hiking_trekking',
        label: 'Hiking & Trekking',
    },

    {
        value: 'water_sports',
        label: 'Water Sports',
    },

    {
        value: 'photography',
        label: 'Photography',
    },

    {
        value: 'entertainment',
        label: 'Entertainment',
    },

    {
        value: 'general_travel',
        label: 'General Travel',
    },
];


const inputClass =
    'block w-full rounded-xl border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500';


export default function ShopDashboard() {

    const confirm =
        useConfirm();

    const {
        auth,
    } =
        usePage().props;


    const businessProfile =
        auth?.business_profiles?.find(
            profile =>
                profile.role?.name
                ===
                'shop_owner',
        );


    const [
        shops,
        setShops,
    ] =
        useState([]);


    const [
        loading,
        setLoading,
    ] =
        useState(true);


    const [
        success,
        setSuccess,
    ] =
        useState(null);


    const [
        error,
        setError,
    ] =
        useState(null);


    /*
    |--------------------------------------------------------------------------
    | SHOP FORM STATE
    |--------------------------------------------------------------------------
    */

    const [
        shopForm,
        setShopForm,
    ] =
        useState(
            emptyShopForm,
        );


    const [
        showingShopForm,
        setShowingShopForm,
    ] =
        useState(false);


    const [
        editingShop,
        setEditingShop,
    ] =
        useState(null);


    const [
        shopSaving,
        setShopSaving,
    ] =
        useState(false);


    const [
        deletingShopId,
        setDeletingShopId,
    ] =
        useState(null);


    const [
        shopImagePreview,
        setShopImagePreview,
    ] =
        useState(null);


    /*
    |--------------------------------------------------------------------------
    | ITEM MANAGEMENT STATE
    |--------------------------------------------------------------------------
    */

    const [
        selectedShop,
        setSelectedShop,
    ] =
        useState(null);


    const [
        items,
        setItems,
    ] =
        useState([]);


    const [
        itemsLoading,
        setItemsLoading,
    ] =
        useState(false);


    const [
        itemForm,
        setItemForm,
    ] =
        useState(
            emptyItemForm,
        );


    const [
        showingItemForm,
        setShowingItemForm,
    ] =
        useState(false);


    const [
        editingItem,
        setEditingItem,
    ] =
        useState(null);


    const [
        itemSaving,
        setItemSaving,
    ] =
        useState(false);


    const [
        deletingItemId,
        setDeletingItemId,
    ] =
        useState(null);


    const [
        itemImagePreviews,
        setItemImagePreviews,
    ] =
        useState([]);


    const isEditingShop =
        editingShop !== null;


    const isEditingItem =
        editingItem !== null;


    /*
    |--------------------------------------------------------------------------
    | LOAD SHOPS
    |--------------------------------------------------------------------------
    */

    const loadShops =
        async () => {

            try {

                setLoading(
                    true,
                );

                setError(
                    null,
                );


                const response =
                    await providerApi
                        .getShops();


                setShops(
                    Array.isArray(
                        response.data,
                    )
                        ? response.data
                        : [],
                );

            }
            catch (
                requestError
            ) {

                setError(
                    requestError.response?.data?.message
                    ??
                    'Unable to load your Shops.',
                );

            }
            finally {

                setLoading(
                    false,
                );
            }
        };


    useEffect(
        () => {

            loadShops();

        },
        [],
    );


    /*
    |--------------------------------------------------------------------------
    | SHOP FORM HELPERS
    |--------------------------------------------------------------------------
    */

    const updateShopField =
        (
            field,
            value,
        ) => {

            setShopForm(
                previous => ({
                    ...previous,
                    [field]: value,
                }),
            );
        };


    const resetShopForm =
        () => {

            if (
                shopImagePreview?.startsWith(
                    'blob:',
                )
            ) {

                URL.revokeObjectURL(
                    shopImagePreview,
                );
            }


            setShopForm({
                ...emptyShopForm,

                contact_number:
                    businessProfile?.contact_number
                    ??
                    '',

                whatsapp_number:
                    businessProfile?.whatsapp_number
                    ??
                    '',
            });


            setEditingShop(
                null,
            );

            setShopImagePreview(
                null,
            );
        };


    const openCreateShop =
        () => {

            resetShopForm();

            setSuccess(
                null,
            );

            setError(
                null,
            );

            setShowingShopForm(
                true,
            );

            setSelectedShop(
                null,
            );
        };


    const openEditShop =
        shop => {

            setEditingShop(
                shop,
            );


            setShopForm({

                shop_name:
                    shop.shop_name
                    ??
                    '',

                address:
                    shop.address
                    ??
                    '',

                contact_number:
                    shop.contact_number
                    ??
                    '',

                whatsapp_number:
                    shop.whatsapp_number
                    ??
                    '',

                latitude:
                    shop.latitude
                    ??
                    '',

                longitude:
                    shop.longitude
                    ??
                    '',

                store_image:
                    null,
            });


            setShopImagePreview(
                null,
            );

            setSuccess(
                null,
            );

            setError(
                null,
            );

            setShowingShopForm(
                true,
            );

            setSelectedShop(
                null,
            );


            window.scrollTo({
                top: 0,
                behavior: 'smooth',
            });
        };


    const closeShopForm =
        () => {

            resetShopForm();

            setShowingShopForm(
                false,
            );

            setError(
                null,
            );
        };


    const selectShopImage =
        event => {

            const file =
                event.target.files?.[0]
                ??
                null;


            updateShopField(
                'store_image',
                file,
            );


            if (
                shopImagePreview?.startsWith(
                    'blob:',
                )
            ) {

                URL.revokeObjectURL(
                    shopImagePreview,
                );
            }


            setShopImagePreview(
                file
                    ? URL.createObjectURL(
                        file,
                    )
                    : null,
            );
        };


    /*
    |--------------------------------------------------------------------------
    | SAVE SHOP
    |--------------------------------------------------------------------------
    */

    const buildShopFormData =
        () => {

            const formData =
                new FormData();


            formData.append(
                'shop_name',
                shopForm.shop_name,
            );


            formData.append(
                'address',
                shopForm.address,
            );


            formData.append(
                'contact_number',
                shopForm.contact_number,
            );


            if (
                shopForm.whatsapp_number
            ) {

                formData.append(
                    'whatsapp_number',
                    shopForm.whatsapp_number,
                );
            }


            formData.append(
                'latitude',
                shopForm.latitude,
            );


            formData.append(
                'longitude',
                shopForm.longitude,
            );


            if (
                shopForm.store_image
            ) {

                formData.append(
                    'store_image',
                    shopForm.store_image,
                );
            }


            return formData;
        };


    const submitShop =
        async event => {

            event.preventDefault();


            setError(
                null,
            );

            setSuccess(
                null,
            );


            if (
                !shopForm.latitude
                ||
                !shopForm.longitude
            ) {

                setError(
                    'Select the Shop location on the map.',
                );

                return;
            }


            if (
                !isEditingShop
                &&
                !shopForm.store_image
            ) {

                setError(
                    'A Shop image is required.',
                );

                return;
            }


            try {

                setShopSaving(
                    true,
                );


                const payload =
                    buildShopFormData();


                const response =
                    isEditingShop
                        ? await providerApi
                            .updateShop(
                                editingShop.id,
                                payload,
                            )

                        : await providerApi
                            .createShop(
                                payload,
                            );


                setSuccess(
                    response.data.message,
                );


                closeShopForm();

                await loadShops();

            }
            catch (
                requestError
            ) {

                const response =
                    requestError.response?.data;


                if (
                    response?.errors
                ) {

                    setError(
                        Object.values(
                            response.errors,
                        )
                            .flat()
                            .join(' '),
                    );

                    return;
                }


                setError(
                    response?.message
                    ??
                    'Unable to save Shop.',
                );

            }
            finally {

                setShopSaving(
                    false,
                );
            }
        };


    /*
    |--------------------------------------------------------------------------
    | DELETE SHOP
    |--------------------------------------------------------------------------
    */

    const deleteShop =
        async shop => {

            const confirmed =
                await confirm({

                    title:
                        'Delete Shop?',

                    message:
                        `Delete "${shop.shop_name}"?\n\nEvery Shop Item belonging to this Shop will also be permanently deleted. Your Shop Owner role and BusinessProfile will remain active.`,

                    confirmText:
                        'Delete Shop',

                    variant:
                        'danger',
                });


            if (
                !confirmed
            ) {
                return;
            }


            try {

                setDeletingShopId(
                    shop.id,
                );

                setError(
                    null,
                );

                setSuccess(
                    null,
                );


                const response =
                    await providerApi
                        .deleteShop(
                            shop.id,
                        );


                if (
                    selectedShop?.id
                    ===
                    shop.id
                ) {

                    setSelectedShop(
                        null,
                    );

                    setItems(
                        [],
                    );
                }


                setSuccess(
                    response.data.message,
                );


                await loadShops();

            }
            catch (
                requestError
            ) {

                setError(
                    requestError.response?.data?.message
                    ??
                    'Unable to delete Shop.',
                );

            }
            finally {

                setDeletingShopId(
                    null,
                );
            }
        };


    /*
    |--------------------------------------------------------------------------
    | LOAD SHOP ITEMS
    |--------------------------------------------------------------------------
    */

    const manageItems =
        async shop => {

            try {

                setSelectedShop(
                    shop,
                );

                setShowingShopForm(
                    false,
                );

                setShowingItemForm(
                    false,
                );

                setItemsLoading(
                    true,
                );

                setError(
                    null,
                );

                setSuccess(
                    null,
                );


                const response =
                    await providerApi
                        .getShopItems(
                            shop.id,
                        );


                setItems(
                    Array.isArray(
                        response.data,
                    )
                        ? response.data
                        : [],
                );


                setTimeout(
                    () => {

                        document
                            .getElementById(
                                'shop-items-section',
                            )
                            ?.scrollIntoView({
                                behavior:
                                    'smooth',
                            });

                    },
                    50,
                );

            }
            catch (
                requestError
            ) {

                setError(
                    requestError.response?.data?.message
                    ??
                    'Unable to load Shop Items.',
                );

            }
            finally {

                setItemsLoading(
                    false,
                );
            }
        };


    const refreshItems =
        async () => {

            if (
                !selectedShop
            ) {
                return;
            }


            const response =
                await providerApi
                    .getShopItems(
                        selectedShop.id,
                    );


            setItems(
                Array.isArray(
                    response.data,
                )
                    ? response.data
                    : [],
            );
        };


    /*
    |--------------------------------------------------------------------------
    | ITEM FORM HELPERS
    |--------------------------------------------------------------------------
    */

    const updateItemField =
        (
            field,
            value,
        ) => {

            setItemForm(
                previous => ({
                    ...previous,
                    [field]: value,
                }),
            );
        };


    const resetItemForm =
        () => {

            itemImagePreviews.forEach(
                preview => {

                    if (
                        preview?.startsWith(
                            'blob:',
                        )
                    ) {

                        URL.revokeObjectURL(
                            preview,
                        );
                    }
                }
            );


            setItemForm(
                emptyItemForm,
            );


            setEditingItem(
                null,
            );


            setItemImagePreviews(
                []
            );
        };


    const openCreateItem =
        () => {

            resetItemForm();

            setError(
                null,
            );

            setSuccess(
                null,
            );

            setShowingItemForm(
                true,
            );
        };


    const openEditItem =
        item => {

            setEditingItem(
                item,
            );


            setItemForm({

                item_name:
                    item.item_name
                    ??
                    '',

                item_category:
                    item.item_category
                    ??
                    'camping_gear',

                listing_type:
                    item.listing_type
                    ??
                    'rental',

                description:
                    item.description
                    ??
                    '',

                rental_price_per_day:
                    item.rental_price_per_day
                    ??
                    '',

                retail_price:
                    item.retail_price
                    ??
                    '',

                stock_quantity:
                    item.stock_quantity
                    ??
                    '',

                images:
                    [],
            });


            setItemImagePreviews(
                []
            );

            setError(
                null,
            );

            setSuccess(
                null,
            );

            setShowingItemForm(
                true,
            );
        };


    const closeItemForm =
        () => {

            resetItemForm();

            setShowingItemForm(
                false,
            );

            setError(
                null,
            );
        };


    const selectItemImages =
        event => {

            const files =
                Array.from(
                    event.target.files
                    ??
                    []
                )
                    .slice(
                        0,
                        4
                    );


            itemImagePreviews.forEach(
                preview => {

                    if (
                        preview?.startsWith(
                            'blob:',
                        )
                    ) {

                        URL.revokeObjectURL(
                            preview,
                        );
                    }
                }
            );


            updateItemField(
                'images',
                files
            );


            setItemImagePreviews(
                files.map(
                    file =>
                        URL.createObjectURL(
                            file
                        )
                )
            );
        };


    /*
    |--------------------------------------------------------------------------
    | SAVE SHOP ITEM
    |--------------------------------------------------------------------------
    */

    const buildItemFormData =
        () => {

            const formData =
                new FormData();


            formData.append(
                'item_name',
                itemForm.item_name,
            );


            formData.append(
                'item_category',
                itemForm.item_category,
            );


            if (
                itemForm.description
            ) {

                formData.append(
                    'description',
                    itemForm.description,
                );
            }


            formData.append(
                'listing_type',
                itemForm.listing_type || 'rental',
            );

            if (itemForm.rental_price_per_day !== '' && itemForm.rental_price_per_day !== null) {
                formData.append(
                    'rental_price_per_day',
                    itemForm.rental_price_per_day,
                );
            }

            if (itemForm.retail_price !== '' && itemForm.retail_price !== null) {
                formData.append(
                    'retail_price',
                    itemForm.retail_price,
                );
            }


            formData.append(
                'stock_quantity',
                itemForm.stock_quantity,
            );


            itemForm.images.forEach(
                image => {

                    formData.append(
                        'images[]',
                        image
                    );
                }
            );


            return formData;
        };


    const submitItem =
        async event => {

            event.preventDefault();


            if (
                !selectedShop
            ) {
                return;
            }


            setError(
                null,
            );

            setSuccess(
                null,
            );


            if (
                !isEditingItem
                &&
                itemForm.images.length === 0
            ) {

                setError(
                    'At least one Shop Item image is required.'
                );

                return;
            }


            if (
                itemForm.images.length > 4
            ) {

                setError(
                    'You can upload a maximum of 4 Shop Item images.'
                );

                return;
            }


            try {

                setItemSaving(
                    true,
                );


                const payload =
                    buildItemFormData();


                const response =
                    isEditingItem
                        ? await providerApi
                            .updateShopItem(
                                selectedShop.id,
                                editingItem.id,
                                payload,
                            )

                        : await providerApi
                            .createShopItem(
                                selectedShop.id,
                                payload,
                            );


                setSuccess(
                    response.data.message,
                );


                closeItemForm();

                await refreshItems();

                await loadShops();

            }
            catch (
                requestError
            ) {

                const response =
                    requestError.response?.data;


                if (
                    response?.errors
                ) {

                    setError(
                        Object.values(
                            response.errors,
                        )
                            .flat()
                            .join(' '),
                    );

                    return;
                }


                setError(
                    response?.message
                    ??
                    'Unable to save Shop Item.',
                );

            }
            finally {

                setItemSaving(
                    false,
                );
            }
        };


    /*
    |--------------------------------------------------------------------------
    | DELETE ITEM
    |--------------------------------------------------------------------------
    */

    const deleteItem =
        async item => {

            if (
                !selectedShop
            ) {
                return;
            }


            const confirmed =
                await confirm({

                    title:
                        'Delete Shop Item?',

                    message:
                        `Delete "${item.item_name}"?\n\nIts image and reviews will also be permanently deleted.`,

                    confirmText:
                        'Delete Item',

                    variant:
                        'danger',
                });


            if (
                !confirmed
            ) {
                return;
            }


            try {

                setDeletingItemId(
                    item.id,
                );

                setError(
                    null,
                );

                setSuccess(
                    null,
                );


                const response =
                    await providerApi
                        .deleteShopItem(
                            selectedShop.id,
                            item.id,
                        );


                setSuccess(
                    response.data.message,
                );


                await refreshItems();

                await loadShops();

            }
            catch (
                requestError
            ) {

                setError(
                    requestError.response?.data?.message
                    ??
                    'Unable to delete Shop Item.',
                );

            }
            finally {

                setDeletingItemId(
                    null,
                );
            }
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

                <Head
                    title="Shop Management"
                />


                <div className="flex min-h-[65vh] items-center justify-center bg-slate-50">

                    <div className="text-center">

                        <Loader2
                            size={32}
                            className="mx-auto animate-spin text-blue-600"
                        />

                        <p className="mt-3 text-sm font-semibold text-slate-500">
                            Loading Shops...
                        </p>

                    </div>

                </div>

            </PublicLayout>
        );
    }


    return (

        <PublicLayout>

            <Head
                title="Shop Management"
            />


            <div className="min-h-[70vh] bg-slate-50 py-10">

                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">


                    <Link
                        href="/provider"
                        className="inline-flex items-center gap-2 text-sm font-bold text-slate-600 hover:text-blue-600"
                    >

                        <ArrowLeft
                            size={17}
                        />

                        Provider Dashboard

                    </Link>


                    {/* HEADER */}

                    <div className="mt-6 flex flex-col justify-between gap-5 sm:flex-row sm:items-start">

                        <div>

                            <p className="text-sm font-black uppercase tracking-wider text-blue-600">
                                Shop Provider
                            </p>

                            <h1 className="mt-1 text-3xl font-black text-slate-900">
                                Shop Management
                            </h1>

                            {
                                businessProfile
                                &&
                                (

                                    <p className="mt-2 text-sm font-semibold text-slate-500">
                                        {
                                            businessProfile.display_name
                                        }
                                    </p>
                                )
                            }

                        </div>


                        {
                            !showingShopForm
                            &&
                            (

                                <button
                                    type="button"
                                    onClick={
                                        openCreateShop
                                    }
                                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-700"
                                >

                                    <Plus
                                        size={18}
                                    />

                                    Add New Shop

                                </button>
                            )
                        }

                    </div>


                    {/* MESSAGES */}

                    {
                        success
                        &&
                        (

                            <div className="mt-6 flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-semibold text-green-700">

                                <BadgeCheck
                                    size={19}
                                />

                                {
                                    success
                                }

                            </div>
                        )
                    }


                    {
                        error
                        &&
                        (

                            <div className="mt-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700">

                                <CircleAlert
                                    size={19}
                                />

                                {
                                    error
                                }

                            </div>
                        )
                    }


                    {/* SHOP CREATE / EDIT */}

                    {
                        showingShopForm
                        &&
                        (

                            <form
                                onSubmit={
                                    submitShop
                                }
                                className="mt-8 space-y-6"
                            >

                                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">

                                    <div className="flex items-start justify-between gap-4">

                                        <div>

                                            <h2 className="text-xl font-black text-slate-900">
                                                {
                                                    isEditingShop
                                                        ? 'Edit Shop'
                                                        : 'Add New Shop'
                                                }
                                            </h2>

                                            <p className="mt-1 text-sm text-slate-500">
                                                Manage the physical rental Shop where your equipment is available.
                                            </p>

                                        </div>


                                        <button
                                            type="button"
                                            onClick={
                                                closeShopForm
                                            }
                                            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                                        >

                                            <X
                                                size={20}
                                            />

                                        </button>

                                    </div>


                                    <div className="mt-8 grid gap-5 md:grid-cols-2">

                                        <Field
                                            label="Shop Name *"
                                        >

                                            <input
                                                type="text"
                                                value={
                                                    shopForm.shop_name
                                                }
                                                onChange={
                                                    event =>
                                                        updateShopField(
                                                            'shop_name',
                                                            event.target.value,
                                                        )
                                                }
                                                className={inputClass}
                                                required
                                            />

                                        </Field>


                                        <Field
                                            label="Contact Number *"
                                        >

                                            <input
                                                type="text"
                                                value={
                                                    shopForm.contact_number
                                                }
                                                onChange={
                                                    event =>
                                                        updateShopField(
                                                            'contact_number',
                                                            event.target.value,
                                                        )
                                                }
                                                className={inputClass}
                                                required
                                            />

                                        </Field>


                                        <Field
                                            label="WhatsApp Number"
                                        >

                                            <input
                                                type="text"
                                                value={
                                                    shopForm.whatsapp_number
                                                }
                                                onChange={
                                                    event =>
                                                        updateShopField(
                                                            'whatsapp_number',
                                                            event.target.value,
                                                        )
                                                }
                                                className={inputClass}
                                            />

                                        </Field>


                                        <div className="md:col-span-2">

                                            <Field
                                                label="Official / Business Address *"
                                            >

                                                <textarea
                                                    rows={3}
                                                    value={
                                                        shopForm.address
                                                    }
                                                    onChange={
                                                        event =>
                                                            updateShopField(
                                                                'address',
                                                                event.target.value,
                                                            )
                                                    }
                                                    className={inputClass}
                                                    required
                                                />

                                            </Field>

                                        </div>

                                    </div>

                                </div>


                                {/* STORE IMAGE */}

                                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">

                                    <h2 className="font-black text-slate-900">
                                        Shop Image
                                    </h2>


                                    {
                                        (
                                            shopImagePreview
                                            ||
                                            editingShop?.images?.[0]?.image_url
                                        )
                                        &&
                                        (

                                            <img
                                                src={
                                                    shopImagePreview
                                                    ??
                                                    editingShop.images[0].image_url
                                                }
                                                alt="Shop"
                                                className="mt-5 h-56 w-full max-w-xl rounded-2xl object-cover"
                                            />
                                        )
                                    }


                                    <label className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50">

                                        <Camera
                                            size={17}
                                        />

                                        {
                                            isEditingShop
                                                ? 'Replace Shop Image'
                                                : 'Choose Shop Image'
                                        }


                                        <input
                                            type="file"
                                            accept=".jpg,.jpeg,.png,.webp"
                                            className="hidden"
                                            onChange={
                                                selectShopImage
                                            }
                                        />

                                    </label>

                                </div>


                                {/* MAP */}

                                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">

                                    <div className="flex items-center gap-3">

                                        <MapPin
                                            className="text-blue-600"
                                        />

                                        <div>

                                            <h2 className="font-black text-slate-900">
                                                Shop Location
                                            </h2>

                                            <p className="text-sm text-slate-500">
                                                Select the Shop's exact physical location for nearby equipment discovery.
                                            </p>

                                        </div>

                                    </div>


                                    <div className="mt-5">

                                        <LocationMapPicker
                                            latitude={
                                                shopForm.latitude
                                            }
                                            longitude={
                                                shopForm.longitude
                                            }
                                            locationLabel={
                                                shopForm.address
                                            }
                                            onChange={({
                                                latitude,
                                                longitude,
                                            }) => {

                                                setShopForm(
                                                    previous => ({
                                                        ...previous,

                                                        latitude:
                                                            latitude.toFixed(
                                                                6,
                                                            ),

                                                        longitude:
                                                            longitude.toFixed(
                                                                6,
                                                            ),
                                                    }),
                                                );
                                            }}
                                        />

                                    </div>

                                </div>


                                <div className="flex gap-3 justify-end">

                                    <button
                                        type="button"
                                        onClick={
                                            closeShopForm
                                        }
                                        className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-bold text-slate-700"
                                    >
                                        Cancel
                                    </button>


                                    <button
                                        type="submit"
                                        disabled={
                                            shopSaving
                                        }
                                        className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-black text-white hover:bg-blue-700 disabled:opacity-50"
                                    >

                                        {
                                            shopSaving
                                                ? (
                                                    <Loader2
                                                        size={18}
                                                        className="animate-spin"
                                                    />
                                                )
                                                : (
                                                    <Save
                                                        size={18}
                                                    />
                                                )
                                        }

                                        {
                                            isEditingShop
                                                ? 'Save Changes'
                                                : 'Create Shop'
                                        }

                                    </button>

                                </div>

                            </form>
                        )
                    }


                    {/* SHOP CARDS */}

                    {
                        !showingShopForm
                        &&
                        (

                            <div className="mt-8">

                                {
                                    shops.length === 0
                                        ? (

                                            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">

                                                <Store
                                                    size={44}
                                                    className="mx-auto text-slate-300"
                                                />

                                                <h2 className="mt-4 text-lg font-black text-slate-800">
                                                    No Shops yet
                                                </h2>

                                                <p className="mt-2 text-sm text-slate-500">
                                                    Your Shop Owner role is active, but you have not created a Shop yet.
                                                </p>


                                                <button
                                                    type="button"
                                                    onClick={
                                                        openCreateShop
                                                    }
                                                    className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white"
                                                >

                                                    <Plus
                                                        size={17}
                                                    />

                                                    Add First Shop

                                                </button>

                                            </div>
                                        )
                                        : (

                                            <div className="grid items-stretch gap-6 lg:grid-cols-2">

                                                {
                                                    shops.map(
                                                        shop => (

                                                            <ShopCard
                                                                key={
                                                                    shop.id
                                                                }
                                                                shop={
                                                                    shop
                                                                }
                                                                deleting={
                                                                    deletingShopId
                                                                    ===
                                                                    shop.id
                                                                }
                                                                onEdit={
                                                                    () =>
                                                                        openEditShop(
                                                                            shop,
                                                                        )
                                                                }
                                                                onDelete={
                                                                    () =>
                                                                        deleteShop(
                                                                            shop,
                                                                        )
                                                                }
                                                                onManageItems={
                                                                    () =>
                                                                        manageItems(
                                                                            shop,
                                                                        )
                                                                }
                                                            />
                                                        )
                                                    )
                                                }

                                            </div>
                                        )
                                }

                            </div>
                        )
                    }


                    {/* SHOP ITEMS */}

                    {
                        selectedShop
                        &&
                        !showingShopForm
                        &&
                        (

                            <section
                                id="shop-items-section"
                                className="mt-12 border-t border-slate-200 pt-10"
                            >

                                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">

                                    <div>

                                        <p className="text-sm font-black uppercase tracking-wider text-blue-600">
                                            Equipment Inventory
                                        </p>

                                        <h2 className="mt-1 text-2xl font-black text-slate-900">
                                            {
                                                selectedShop.shop_name
                                            }
                                        </h2>

                                        <p className="mt-1 text-sm text-slate-500">
                                            Manage the items travellers can rent from this Shop.
                                        </p>

                                    </div>


                                    {
                                        !showingItemForm
                                        &&
                                        (

                                            <button
                                                type="button"
                                                onClick={
                                                    openCreateItem
                                                }
                                                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white"
                                            >

                                                <Plus
                                                    size={17}
                                                />

                                                Add Shop Item

                                            </button>
                                        )
                                    }

                                </div>


                                {
                                    showingItemForm
                                    &&
                                    (

                                        <ShopItemForm
                                            form={
                                                itemForm
                                            }
                                            editingItem={
                                                editingItem
                                            }
                                            imagePreviews={
                                                itemImagePreviews
                                            }
                                            saving={
                                                itemSaving
                                            }
                                            updateField={
                                                updateItemField
                                            }
                                            selectImages={
                                                selectItemImages
                                            }
                                            onSubmit={
                                                submitItem
                                            }
                                            onCancel={
                                                closeItemForm
                                            }
                                        />
                                    )
                                }


                                {
                                    !showingItemForm
                                    &&
                                    (

                                        <>
                                            {
                                                itemsLoading
                                                    ? (

                                                        <div className="mt-8 text-center">

                                                            <Loader2
                                                                size={28}
                                                                className="mx-auto animate-spin text-blue-600"
                                                            />

                                                        </div>
                                                    )
                                                    : items.length === 0
                                                        ? (

                                                            <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">

                                                                <Package
                                                                    size={38}
                                                                    className="mx-auto text-slate-300"
                                                                />

                                                                <p className="mt-3 font-black text-slate-800">
                                                                    No Shop Items yet
                                                                </p>

                                                                <p className="mt-1 text-sm text-slate-500">
                                                                    Add equipment that travellers can rent.
                                                                </p>

                                                            </div>
                                                        )
                                                        : (

                                                            <div className="mt-8 grid items-stretch gap-6 md:grid-cols-2 xl:grid-cols-3">

                                                                {
                                                                    items.map(
                                                                        item => (

                                                                            <ShopItemCard
                                                                                key={
                                                                                    item.id
                                                                                }
                                                                                item={
                                                                                    item
                                                                                }
                                                                                deleting={
                                                                                    deletingItemId
                                                                                    ===
                                                                                    item.id
                                                                                }
                                                                                onEdit={
                                                                                    () =>
                                                                                        openEditItem(
                                                                                            item,
                                                                                        )
                                                                                }
                                                                                onDelete={
                                                                                    () =>
                                                                                        deleteItem(
                                                                                            item,
                                                                                        )
                                                                                }
                                                                            />
                                                                        )
                                                                    )
                                                                }

                                                            </div>
                                                        )
                                            }
                                        </>
                                    )
                                }

                            </section>
                        )
                    }

                </div>

            </div>

        </PublicLayout>
    );
}


/*
|--------------------------------------------------------------------------
| SHOP CARD
|--------------------------------------------------------------------------
*/

function ShopCard({
    shop,
    deleting,
    onEdit,
    onDelete,
    onManageItems,
}) {

    const primaryImage =
        useMemo(
            () =>
                shop.images?.find(
                    image =>
                        image.is_primary,
                )
                ??
                shop.images?.[0]
                ??
                null,
            [
                shop.images,
            ],
        );


    return (

        <div className="flex h-full min-h-[610px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

            <div className="h-64 shrink-0 overflow-hidden bg-slate-100">

                {
                    primaryImage
                        ? (

                            <img
                                src={
                                    primaryImage.image_url
                                }
                                alt={
                                    shop.shop_name
                                }
                                className="h-full w-full object-cover"
                            />
                        )
                        : (

                            <div className="flex h-full items-center justify-center text-slate-300">

                                <Store
                                    size={54}
                                />

                            </div>
                        )
                }

            </div>


            <div className="flex flex-1 flex-col p-6">

                <h2 className="text-xl font-black text-slate-900">
                    {
                        shop.shop_name
                    }
                </h2>


                <div className="mt-3 flex items-start gap-2">

                    <MapPin
                        size={16}
                        className="mt-0.5 shrink-0 text-blue-600"
                    />

                    <p className="text-sm leading-6 text-slate-600">
                        {
                            shop.address
                        }
                    </p>

                </div>


                <div className="mt-6 grid gap-4 sm:grid-cols-2">

                    <Info
                        label="Contact Number"
                        value={
                            shop.contact_number
                            ||
                            'Not provided'
                        }
                    />

                    <Info
                        label="WhatsApp"
                        value={
                            shop.whatsapp_number
                            ||
                            'Not provided'
                        }
                    />

                    <Info
                        label="Items"
                        value={
                            shop.items_count
                            ??
                            shop.items?.length
                            ??
                            0
                        }
                    />

                    <Info
                        label="Coordinates"
                        value={
                            shop.latitude
                            &&
                            shop.longitude
                                ? `${Number(
                                    shop.latitude,
                                ).toFixed(6)}, ${Number(
                                    shop.longitude,
                                ).toFixed(6)}`
                                : 'Not available'
                        }
                    />

                </div>

                {/* ACTIONS */}

                <div className="mt-auto space-y-3 border-t border-slate-100 pt-6">

                    <button
                        type="button"
                        onClick={
                            onManageItems
                        }
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 py-3 text-sm font-bold text-white hover:bg-slate-800"
                    >

                        <Boxes
                            size={17}
                        />

                        Manage Shop Items

                    </button>


                    <div className="grid grid-cols-2 gap-3">

                        <button
                            type="button"
                            onClick={
                                onEdit
                            }
                            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white hover:bg-blue-700"
                        >

                            <Edit3
                                size={16}
                            />

                            Edit

                        </button>


                        <button
                            type="button"
                            disabled={
                                deleting
                            }
                            onClick={
                                onDelete
                            }
                            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 px-4 py-3 text-sm font-bold text-red-600 hover:bg-red-50 disabled:opacity-50"
                        >

                            {
                                deleting
                                    ? (
                                        <Loader2
                                            size={16}
                                            className="animate-spin"
                                        />
                                    )
                                    : (
                                        <Trash2
                                            size={16}
                                        />
                                    )
                            }

                            Delete

                        </button>

                    </div>

                </div>

            </div>

        </div>
    );
}


/*
|--------------------------------------------------------------------------
| SHOP ITEM FORM
|--------------------------------------------------------------------------
*/

function ShopItemForm({
    form,
    editingItem,
    imagePreviews,
    saving,
    updateField,
    selectImages,
    onSubmit,
    onCancel,
}) {

    const existingImages =
        editingItem?.images
        ??
        [];


    return (

        <form
            onSubmit={
                onSubmit
            }
            className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
        >

            <div className="flex justify-between gap-4">

                <div>

                    <h3 className="text-xl font-black text-slate-900">
                        {
                            editingItem
                                ? 'Edit Shop Item'
                                : 'Add Shop Item'
                        }
                    </h3>

                    <p className="mt-1 text-sm text-slate-500">
                        Shop Items are the equipment listings shown in destination nearby-service results.
                    </p>

                </div>


                <button
                    type="button"
                    onClick={
                        onCancel
                    }
                    className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                >

                    <X
                        size={20}
                    />

                </button>

            </div>


            <div className="mt-7 grid gap-5 md:grid-cols-2">

                <Field
                    label="Item Name *"
                >

                    <input
                        type="text"
                        value={
                            form.item_name
                        }
                        onChange={
                            event =>
                                updateField(
                                    'item_name',
                                    event.target.value,
                                )
                        }
                        className={inputClass}
                        required
                    />

                </Field>


                <Field
                    label="Category *"
                >

                    <select
                        value={
                            form.item_category
                        }
                        onChange={
                            event =>
                                updateField(
                                    'item_category',
                                    event.target.value,
                                )
                        }
                        className={inputClass}
                    >

                        {
                            ITEM_CATEGORIES.map(
                                category => (

                                    <option
                                        key={
                                            category.value
                                        }
                                        value={
                                            category.value
                                        }
                                    >
                                        {
                                            category.label
                                        }
                                    </option>
                                )
                            )
                        }

                    </select>

                </Field>


                <Field
                    label="Listing Type *"
                >
                    <select
                        value={form.listing_type || 'rental'}
                        onChange={event => updateField('listing_type', event.target.value)}
                        className={inputClass}
                        required
                    >
                        <option value="rental">For Rent Only</option>
                        <option value="retail">For Sale (Retail Only)</option>
                        <option value="both">Both Rent &amp; Sale</option>
                    </select>
                </Field>

                {(form.listing_type === 'rental' || form.listing_type === 'both' || !form.listing_type) && (
                    <Field
                        label="Rental Price per Day (LKR) *"
                    >
                        <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={form.rental_price_per_day}
                            onChange={event => updateField('rental_price_per_day', event.target.value)}
                            className={inputClass}
                            required
                        />
                    </Field>
                )}

                {(form.listing_type === 'retail' || form.listing_type === 'both') && (
                    <Field
                        label="Retail Price / Buy (LKR) *"
                    >
                        <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={form.retail_price}
                            onChange={event => updateField('retail_price', event.target.value)}
                            className={inputClass}
                            required
                        />
                    </Field>
                )}


                <Field
                    label="Stock Quantity *"
                >

                    <input
                        type="number"
                        min="0"
                        value={
                            form.stock_quantity
                        }
                        onChange={
                            event =>
                                updateField(
                                    'stock_quantity',
                                    event.target.value,
                                )
                        }
                        className={inputClass}
                        required
                    />

                </Field>


                <div className="md:col-span-2">

                    <Field
                        label="Description"
                    >

                        <textarea
                            rows={4}
                            value={
                                form.description
                            }
                            onChange={
                                event =>
                                    updateField(
                                        'description',
                                        event.target.value,
                                    )
                            }
                            className={inputClass}
                        />

                    </Field>

                </div>

            </div>


            <div className="mt-7">

                <p className="text-sm font-black text-slate-700">
                    Equipment Images
                </p>


                <p className="mt-1 text-sm text-slate-500">

                    {
                        editingItem
                            ? 'Select new images only if you want to replace the current image collection.'
                            : 'Upload between 1 and 4 images. The first image becomes the primary image.'
                    }

                </p>


                {/* EXISTING IMAGES */}

                {
                    editingItem
                    &&
                    existingImages.length > 0
                    &&
                    imagePreviews.length === 0
                    &&
                    (

                        <div className="mt-5">

                            <p className="mb-3 text-xs font-black uppercase tracking-widest text-slate-400">
                                Current Images
                            </p>


                            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">

                                {
                                    existingImages.map(
                                        (
                                            image,
                                            index
                                        ) => (

                                            <div
                                                key={
                                                    image.id
                                                    ??
                                                    index
                                                }
                                                className="relative aspect-square overflow-hidden rounded-xl border border-slate-200 bg-slate-100"
                                            >

                                                <img
                                                    src={
                                                        image.image_url
                                                    }
                                                    alt={`Equipment ${index + 1}`}
                                                    className="h-full w-full object-cover"
                                                />


                                                {
                                                    image.is_primary
                                                    &&
                                                    (

                                                        <span className="absolute left-2 top-2 rounded-full bg-slate-950/80 px-2.5 py-1 text-[9px] font-black uppercase tracking-wider text-white">
                                                            Primary
                                                        </span>
                                                    )
                                                }

                                            </div>

                                        )
                                    )
                                }

                            </div>

                        </div>
                    )
                }


                {/* NEW IMAGE PREVIEWS */}

                {
                    imagePreviews.length > 0
                    &&
                    (

                        <div className="mt-5">

                            <p className="mb-3 text-xs font-black uppercase tracking-widest text-slate-400">
                                New Images
                            </p>


                            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">

                                {
                                    imagePreviews.map(
                                        (
                                            preview,
                                            index
                                        ) => (

                                            <div
                                                key={
                                                    preview
                                                }
                                                className="relative aspect-square overflow-hidden rounded-xl border border-slate-200 bg-slate-100"
                                            >

                                                <img
                                                    src={
                                                        preview
                                                    }
                                                    alt={`Selected equipment ${index + 1}`}
                                                    className="h-full w-full object-cover"
                                                />


                                                {
                                                    index === 0
                                                    &&
                                                    (

                                                        <span className="absolute left-2 top-2 rounded-full bg-orange-500 px-2.5 py-1 text-[9px] font-black uppercase tracking-wider text-white">
                                                            Primary
                                                        </span>
                                                    )
                                                }

                                            </div>

                                        )
                                    )
                                }

                            </div>

                        </div>
                    )
                }


                <label className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-bold text-slate-700 transition hover:border-orange-300 hover:text-orange-600">

                    <Camera
                        size={17}
                    />


                    {
                        editingItem
                            ? 'Replace Images'
                            : 'Choose Images'
                    }


                    <input
                        type="file"
                        accept=".jpg,.jpeg,.png,.webp"
                        multiple
                        className="hidden"
                        onChange={
                            selectImages
                        }
                    />

                </label>


                <p className="mt-2 text-xs text-slate-400">
                    JPG, JPEG, PNG or WEBP. Maximum 4 images, 2 MB each.
                </p>

            </div>


            <div className="mt-8 flex justify-end gap-3">

                <button
                    type="button"
                    onClick={
                        onCancel
                    }
                    className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-bold text-slate-700"
                >
                    Cancel
                </button>


                <button
                    type="submit"
                    disabled={
                        saving
                    }
                    className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-black text-white disabled:opacity-50"
                >

                    {
                        saving
                            ? (
                                <Loader2
                                    size={18}
                                    className="animate-spin"
                                />
                            )
                            : (
                                <Save
                                    size={18}
                                />
                            )
                    }

                    {
                        editingItem
                            ? 'Save Changes'
                            : 'Create Shop Item'
                    }

                </button>

            </div>

        </form>
    );
}


/*
|--------------------------------------------------------------------------
| SHOP ITEM CARD
|--------------------------------------------------------------------------
*/

function ShopItemCard({
    item,
    deleting,
    onEdit,
    onDelete,
}) {

    const primaryImage =
        item.images?.find(
            image =>
                image.is_primary,
        )
        ??
        item.images?.[0]
        ??
        null;


    return (

        <div className="flex h-full min-h-[600px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

            <div className="h-64 shrink-0 overflow-hidden bg-slate-900">

                {
                    primaryImage
                        ? (

                            <img
                                src={
                                    primaryImage.image_url
                                }
                                alt={
                                    item.item_name
                                }
                                className="h-full w-full object-cover"
                            />
                        )
                        : (

                            <div className="flex h-full items-center justify-center text-slate-300">

                                <ShoppingBag
                                    size={48}
                                />

                            </div>
                        )
                }

            </div>


            <div className="flex flex-1 flex-col p-5">

                <div className="flex items-start justify-between gap-3">

                    <h3 className="text-lg font-black text-slate-900">
                        {
                            item.item_name
                        }
                    </h3>


                    <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-black capitalize text-blue-700">
                        {
                            item.item_category
                                ?.replaceAll(
                                    '_',
                                    ' ',
                                )
                        }
                    </span>

                </div>


                <div className="mt-5 grid grid-cols-2 gap-4">

                    <Info
                        label="Type"
                        value={
                            item.listing_type === 'retail'
                                ? 'For Sale'
                                : item.listing_type === 'both'
                                    ? 'Rent & Sale'
                                    : 'For Rent'
                        }
                    />

                    {item.rental_price_per_day !== null && item.rental_price_per_day !== undefined && item.rental_price_per_day !== '' && (
                        <Info
                            label="Rental / Day"
                            value={`LKR ${Number(item.rental_price_per_day).toLocaleString()}`}
                        />
                    )}

                    {item.retail_price !== null && item.retail_price !== undefined && item.retail_price !== '' && (
                        <Info
                            label="Retail Price"
                            value={`LKR ${Number(item.retail_price).toLocaleString()}`}
                        />
                    )}

                    <Info
                        label="Stock"
                        value={
                            item.stock_quantity
                        }
                    />

                    <Info
                        label="Rating"
                        value={
                            item.reviews_avg_rating
                                ? `${Number(
                                    item.reviews_avg_rating,
                                ).toFixed(1)} / 5`
                                : 'No ratings'
                        }
                    />

                    <Info
                        label="Reviews"
                        value={
                            item.reviews_count
                            ?? 0
                        }
                    />

                </div>


                <div className="mt-5">

                    <p className="text-xs font-black uppercase tracking-wide text-slate-400">
                        Description
                    </p>


                    <div className="mt-2 max-h-28 overflow-y-auto rounded-xl bg-slate-50 p-3">

                        <p className="whitespace-pre-line text-sm leading-6 text-slate-600">
                            {
                                item.description
                                ||
                                'No description provided.'
                            }
                        </p>

                    </div>

                </div>


                {/* ACTIONS */}

                <div className="mt-auto grid grid-cols-2 gap-3 border-t border-slate-100 pt-6">

                    <button
                        type="button"
                        onClick={
                            onEdit
                        }
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white hover:bg-blue-700"
                    >

                        <Edit3
                            size={16}
                        />

                        Edit

                    </button>


                    <button
                        type="button"
                        disabled={
                            deleting
                        }
                        onClick={
                            onDelete
                        }
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 px-4 py-3 text-sm font-bold text-red-600 hover:bg-red-50 disabled:opacity-50"
                    >

                        {
                            deleting
                                ? (
                                    <Loader2
                                        size={16}
                                        className="animate-spin"
                                    />
                                )
                                : (
                                    <Trash2
                                        size={16}
                                    />
                                )
                        }

                        Delete

                    </button>

                </div>

            </div>

        </div>
    );
}


function Field({
    label,
    children,
}) {

    return (

        <label className="block">

            <span className="text-sm font-black text-slate-700">
                {
                    label
                }
            </span>

            <div className="mt-2">
                {
                    children
                }
            </div>

        </label>
    );
}


function Info({
    label,
    value,
}) {

    return (

        <div>

            <p className="text-xs font-black uppercase tracking-wide text-slate-400">
                {
                    label
                }
            </p>

            <p className="mt-1 text-sm font-semibold capitalize text-slate-700">
                {
                    value
                }
            </p>

        </div>
    );
}