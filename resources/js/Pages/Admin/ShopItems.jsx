import {
    Head,
} from '@inertiajs/react';

import {
    BadgeCheck,
    Boxes,
    Camera,
    CircleAlert,
    Eye,
    Loader2,
    PackageOpen,
    Pencil,
    Plus,
    Search,
    Store,
    Trash2,
    X,
} from 'lucide-react';

import {
    useEffect,
    useMemo,
    useState,
} from 'react';

import AdminLayout from '@/Layouts/AdminLayout';
import DataTable from '@/Components/Admin/DataTable';

import {
    adminApi,
} from '@/Services/adminApi';

import {
    useConfirm,
} from '@/Contexts/ConfirmContext';


/*
|--------------------------------------------------------------------------
| CONSTANTS
|--------------------------------------------------------------------------
*/

const inputClass =
    'block w-full rounded-xl border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500';


const ITEM_CATEGORIES = [

    {
        value:
            'camping_gear',

        label:
            'Camping Gear',
    },

    {
        value:
            'hiking_trekking',

        label:
            'Hiking & Trekking',
    },

    {
        value:
            'water_sports',

        label:
            'Water Sports',
    },

    {
        value:
            'photography',

        label:
            'Photography',
    },

    {
        value:
            'entertainment',

        label:
            'Entertainment',
    },

    {
        value:
            'general_travel',

        label:
            'General Travel',
    },
];


const emptyForm = {

    shop_id:
        '',

    item_name:
        '',

    item_category:
        'camping_gear',

    listing_type:
        'rental',

    description:
        '',

    rental_price_per_day:
        '',

    retail_price:
        '',

    stock_quantity:
        '',

    images:
        [],
};


/*
|--------------------------------------------------------------------------
| PAGE
|--------------------------------------------------------------------------
*/

export default function ShopItems() {

    const confirm =
        useConfirm();

    /*
    |--------------------------------------------------------------------------
    | LIST
    |--------------------------------------------------------------------------
    */

    const [
        rows,
        setRows,
    ] =
        useState([]);


    const [
        shops,
        setShops,
    ] =
        useState([]);


    const [
        meta,
        setMeta,
    ] =
        useState(null);


    const [
        page,
        setPage,
    ] =
        useState(1);


    const [
        search,
        setSearch,
    ] =
        useState('');


    const [
        shopFilter,
        setShopFilter,
    ] =
        useState('');


    const [
        loading,
        setLoading,
    ] =
        useState(false);


    const [
        error,
        setError,
    ] =
        useState(null);


    const [
        success,
        setSuccess,
    ] =
        useState(null);


    /*
    |--------------------------------------------------------------------------
    | FORM
    |--------------------------------------------------------------------------
    */

    const [
        formOpen,
        setFormOpen,
    ] =
        useState(false);


    const [
        editing,
        setEditing,
    ] =
        useState(null);


    const [
        form,
        setForm,
    ] =
        useState({
            ...emptyForm,
        });


    const [
        saving,
        setSaving,
    ] =
        useState(false);


    const [
        formError,
        setFormError,
    ] =
        useState(null);


    const [
        imagePreviews,
        setImagePreviews,
    ] =
        useState([]);


    /*
    |--------------------------------------------------------------------------
    | VIEW
    |--------------------------------------------------------------------------
    */

    const [
        viewing,
        setViewing,
    ] =
        useState(null);


    const [
        viewLoading,
        setViewLoading,
    ] =
        useState(false);


    const [
        deleting,
        setDeleting,
    ] =
        useState(false);


    /*
    |--------------------------------------------------------------------------
    | HELPERS
    |--------------------------------------------------------------------------
    */

    const messageFromError =
        requestError => {

            const response =
                requestError.response?.data;


            if (
                response?.errors
            ) {

                return Object.values(
                    response.errors,
                )
                    .flat()
                    .join(' ');
            }


            return response?.message
                ??
                'Something went wrong.';
        };


    const clearPreviews =
        () => {

            imagePreviews.forEach(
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
                },
            );


            setImagePreviews(
                [],
            );
        };


    /*
    |--------------------------------------------------------------------------
    | LOAD
    |--------------------------------------------------------------------------
    */

    const load =
        async () => {

            try {

                setLoading(
                    true,
                );

                setError(
                    null,
                );


                const [
                    itemResponse,
                    shopResponse,
                ] =
                    await Promise.all([

                        adminApi
                            .shopItems({

                                page,

                                search:
                                    search.trim()
                                    ||
                                    undefined,

                                shop_id:
                                    shopFilter
                                    ||
                                    undefined,
                            }),

                        adminApi
                            .shops({
                                per_page: 100,
                            }),
                    ]);


                setRows(
                    itemResponse.data.data
                    ??
                    [],
                );


                setMeta(
                    itemResponse.data,
                );


                setShops(
                    shopResponse.data.data
                    ??
                    [],
                );

            }
            catch (
                requestError
            ) {

                setError(
                    messageFromError(
                        requestError,
                    ),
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

            const timeout =
                setTimeout(
                    load,
                    250,
                );


            return () =>
                clearTimeout(
                    timeout,
                );

        },
        [
            page,
            search,
            shopFilter,
        ],
    );


    /*
    |--------------------------------------------------------------------------
    | CREATE
    |--------------------------------------------------------------------------
    */

    const create =
        () => {

            clearPreviews();

            setEditing(
                null,
            );

            setForm({
                ...emptyForm,
            });

            setFormError(
                null,
            );

            setSuccess(
                null,
            );

            setError(
                null,
            );

            setFormOpen(
                true,
            );
        };


    /*
    |--------------------------------------------------------------------------
    | EDIT
    |--------------------------------------------------------------------------
    */

    const edit =
        async row => {

            try {

                clearPreviews();

                setSaving(
                    true,
                );

                setFormError(
                    null,
                );


                const {
                    data,
                } =
                    await adminApi
                        .shopItem(
                            row.id,
                        );


                setEditing(
                    data,
                );


                setForm({

                    shop_id:
                        data.shop_id
                        ??
                        '',

                    item_name:
                        data.item_name
                        ??
                        '',

                    item_category:
                        data.item_category
                        ??
                        'camping_gear',

                    listing_type:
                        data.listing_type
                        ??
                        'rental',

                    description:
                        data.description
                        ??
                        '',

                    rental_price_per_day:
                        data.rental_price_per_day
                        ??
                        '',

                    retail_price:
                        data.retail_price
                        ??
                        '',

                    stock_quantity:
                        data.stock_quantity
                        ??
                        '',

                    images:
                        [],
                });


                setFormOpen(
                    true,
                );

            }
            catch (
                requestError
            ) {

                setError(
                    messageFromError(
                        requestError,
                    ),
                );

            }
            finally {

                setSaving(
                    false,
                );
            }
        };


    /*
    |--------------------------------------------------------------------------
    | VIEW
    |--------------------------------------------------------------------------
    */

    const view =
        async row => {

            try {

                setViewing(
                    row,
                );

                setViewLoading(
                    true,
                );

                setError(
                    null,
                );


                const {
                    data,
                } =
                    await adminApi
                        .shopItem(
                            row.id,
                        );


                setViewing(
                    data,
                );

            }
            catch (
                requestError
            ) {

                setViewing(
                    null,
                );

                setError(
                    messageFromError(
                        requestError,
                    ),
                );

            }
            finally {

                setViewLoading(
                    false,
                );
            }
        };


    /*
    |--------------------------------------------------------------------------
    | FORM HELPERS
    |--------------------------------------------------------------------------
    */

    const updateField =
        (
            field,
            value,
        ) => {

            setForm(
                previous => ({
                    ...previous,
                    [field]:
                        value,
                }),
            );
        };


    const selectImages =
        event => {

            clearPreviews();


            const files =
                Array.from(
                    event.target.files
                    ??
                    [],
                ).slice(
                    0,
                    4,
                );


            updateField(
                'images',
                files,
            );


            setImagePreviews(
                files.map(
                    file =>
                        URL.createObjectURL(
                            file,
                        ),
                ),
            );
        };


    const closeForm =
        () => {

            clearPreviews();

            setFormOpen(
                false,
            );

            setEditing(
                null,
            );

            setFormError(
                null,
            );

            setForm({
                ...emptyForm,
            });
        };


    /*
    |--------------------------------------------------------------------------
    | SAVE
    |--------------------------------------------------------------------------
    */

    const submit =
        async event => {

            event.preventDefault();


            if (
                !editing
                &&
                form.images.length === 0
            ) {

                setFormError(
                    'At least one Shop Item image is required.',
                );

                return;
            }


            if (
                form.images.length > 4
            ) {

                setFormError(
                    'You can upload a maximum of 4 Shop Item images.',
                );

                return;
            }


            try {

                setSaving(
                    true,
                );

                setFormError(
                    null,
                );


                const data =
                    new FormData();


                data.append(
                    'item_name',
                    form.item_name,
                );


                data.append(
                    'item_category',
                    form.item_category,
                );


                if (
                    form.description
                ) {

                    data.append(
                        'description',
                        form.description,
                    );
                }


                data.append(
                    'listing_type',
                    form.listing_type || 'rental',
                );

                if (form.rental_price_per_day !== '' && form.rental_price_per_day !== null) {
                    data.append(
                        'rental_price_per_day',
                        form.rental_price_per_day,
                    );
                }

                if (form.retail_price !== '' && form.retail_price !== null) {
                    data.append(
                        'retail_price',
                        form.retail_price,
                    );
                }


                data.append(
                    'stock_quantity',
                    form.stock_quantity,
                );


                form.images.forEach(
                    image => {

                        data.append(
                            'images[]',
                            image,
                        );
                    },
                );


                const response =
                    editing
                        ? await adminApi
                            .updateShopItem(
                                editing.shop_id,
                                editing.id,
                                data,
                            )

                        : await adminApi
                            .createShopItem(
                                form.shop_id,
                                data,
                            );


                setSuccess(
                    response.data.message
                    ??
                    'Shop Item saved successfully.',
                );


                closeForm();


                await load();

            }
            catch (
                requestError
            ) {

                setFormError(
                    messageFromError(
                        requestError,
                    ),
                );

            }
            finally {

                setSaving(
                    false,
                );
            }
        };


    /*
    |--------------------------------------------------------------------------
    | DELETE
    |--------------------------------------------------------------------------
    */

    const remove =
        async item => {

            const confirmed =
                await confirm({

                    title:
                        'Delete Shop Item?',

                    message:
                        `Delete "${item.item_name}" permanently?\n\nIts images, reviews and interactions will also be deleted.`,

                    confirmText:
                        'Delete Shop Item',

                    variant:
                        'danger',
                });


            if (
                !confirmed
            ) {

                return;
            }


            try {

                setDeleting(
                    true,
                );

                setError(
                    null,
                );


                const response =
                    await adminApi
                        .deleteShopItem(
                            item.shop_id,
                            item.id,
                        );


                setViewing(
                    null,
                );


                setSuccess(
                    response.data.message
                    ??
                    'Shop Item deleted successfully.',
                );


                await load();

            }
            catch (
                requestError
            ) {

                setError(
                    messageFromError(
                        requestError,
                    ),
                );

            }
            finally {

                setDeleting(
                    false,
                );
            }
        };


    /*
    |--------------------------------------------------------------------------
    | TABLE
    |--------------------------------------------------------------------------
    */

    const columns =
        useMemo(
            () => [

                {
                    key:
                        'item_name',

                    label:
                        'Item',

                    render:
                        (
                            value,
                            row,
                        ) => {

                            const image =
                                firstImageUrl(
                                    row,
                                );


                            return (

                                <div className="flex min-w-52 items-center gap-3">

                                    <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-slate-100">

                                        {
                                            image
                                                ? (

                                                    <img
                                                        src={
                                                            image
                                                        }
                                                        alt={
                                                            value
                                                        }
                                                        loading="lazy"
                                                        decoding="async"
                                                        className="h-full w-full object-cover"
                                                    />
                                                )
                                                : (

                                                    <PackageOpen
                                                        size={18}
                                                        className="text-slate-400"
                                                    />
                                                )
                                        }

                                    </div>


                                    <div>

                                        <p className="font-bold text-slate-900">
                                            {
                                                value
                                            }
                                        </p>

                                        <p className="mt-0.5 text-xs text-slate-500">
                                            #
                                            {
                                                row.id
                                            }
                                        </p>

                                    </div>

                                </div>
                            );
                        },
                },


                {
                    key:
                        'item_category',

                    label:
                        'Category',

                    render:
                        value => (

                            <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700">
                                {
                                    categoryLabel(
                                        value,
                                    )
                                }
                            </span>
                        ),
                },


                {
                    key:
                        'shop',

                    label:
                        'Shop',

                    render:
                        shop => (

                            <div>

                                <p className="font-semibold text-slate-800">
                                    {
                                        shop?.shop_name
                                        ??
                                        '—'
                                    }
                                </p>

                                <p className="mt-0.5 max-w-48 truncate text-xs text-slate-500">
                                    {
                                        shop?.address
                                        ??
                                        '—'
                                    }
                                </p>

                            </div>
                        ),
                },


                {
                    key:
                        'shop',

                    label:
                        'Provider',

                    render:
                        shop => (

                            <div>

                                <p className="font-semibold text-slate-800">
                                    {
                                        shop
                                            ?.business_profile
                                            ?.display_name
                                        ??
                                        '—'
                                    }
                                </p>

                                <p className="mt-0.5 text-xs text-slate-500">
                                    {
                                        shop
                                            ?.business_profile
                                            ?.user
                                            ?.name
                                        ??
                                        '—'
                                    }
                                </p>

                            </div>
                        ),
                },


                {
                    key:
                        'rental_price_per_day',

                    label:
                        'Rental / Day',

                    render:
                        value =>
                            money(
                                value,
                            )
                            ??
                            '—',
                },


                {
                    key:
                        'id',

                    label:
                        'Actions',

                    render:
                        (
                            _,
                            row,
                        ) => (

                            <div className="flex flex-wrap gap-2">

                                <button
                                    type="button"
                                    onClick={
                                        () =>
                                            view(
                                                row,
                                            )
                                    }
                                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-950 px-3 py-2 text-xs font-bold text-white transition hover:bg-slate-800"
                                >

                                    <Eye
                                        size={14}
                                    />

                                    View

                                </button>


                                <button
                                    type="button"
                                    onClick={
                                        () =>
                                            edit(
                                                row,
                                            )
                                    }
                                    className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-3 py-2 text-xs font-bold text-blue-700 transition hover:bg-blue-100"
                                >

                                    <Pencil
                                        size={14}
                                    />

                                    Edit

                                </button>

                            </div>
                        ),
                },
            ],
            [
                rows,
            ],
        );


    return (

        <AdminLayout>

            <Head
                title="Shop Items"
            />


            {/* HEADER */}

            <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

                <div className="flex items-center gap-3">

                    <div className="rounded-xl bg-blue-50 p-3 text-blue-600">

                        <Boxes
                            size={22}
                        />

                    </div>


                    <h1 className="text-2xl font-black text-slate-950">
                        Shop Items
                    </h1>

                </div>


                <button
                    type="button"
                    onClick={
                        create
                    }
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-700"
                >

                    <Plus
                        size={17}
                    />

                    Add Shop Item

                </button>

            </div>


            {/* MESSAGES */}

            {
                success
                &&
                (

                    <Message
                        success
                        text={
                            success
                        }
                    />
                )
            }


            {
                error
                &&
                (

                    <Message
                        text={
                            error
                        }
                    />
                )
            }


            {/* FILTERS */}

            <div className="mb-5 grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:grid-cols-[1fr_280px]">

                <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3">

                    <Search
                        size={18}
                        className="shrink-0 text-slate-400"
                    />


                    <input
                        type="text"
                        value={
                            search
                        }
                        onChange={
                            event => {

                                setSearch(
                                    event.target.value,
                                );

                                setPage(
                                    1,
                                );
                            }
                        }
                        placeholder="Search item, category or shop..."
                        className="w-full border-0 bg-transparent py-3 text-sm focus:ring-0"
                    />

                </div>


                <select
                    value={
                        shopFilter
                    }
                    onChange={
                        event => {

                            setShopFilter(
                                event.target.value,
                            );

                            setPage(
                                1,
                            );
                        }
                    }
                    className={
                        inputClass
                    }
                >

                    <option value="">
                        All Shops
                    </option>


                    {
                        shops.map(
                            shop => (

                                <option
                                    key={
                                        shop.id
                                    }
                                    value={
                                        shop.id
                                    }
                                >
                                    {
                                        shop.shop_name
                                    }
                                </option>
                            )
                        )
                    }

                </select>

            </div>


            {/* TABLE */}

            <DataTable
                rows={
                    rows
                }
                loading={
                    loading
                }
                meta={
                    meta
                }
                onPage={
                    setPage
                }
                columns={
                    columns
                }
            />


            {/* CREATE / EDIT */}

            {
                formOpen
                &&
                (

                    <Modal
                        title={
                            editing
                                ? 'Edit Shop Item'
                                : 'Add Shop Item'
                        }
                        onClose={
                            closeForm
                        }
                    >

                        <ShopItemForm
                            form={
                                form
                            }
                            editing={
                                editing
                            }
                            shops={
                                shops
                            }
                            saving={
                                saving
                            }
                            error={
                                formError
                            }
                            imagePreviews={
                                imagePreviews
                            }
                            updateField={
                                updateField
                            }
                            selectImages={
                                selectImages
                            }
                            onSubmit={
                                submit
                            }
                            onCancel={
                                closeForm
                            }
                        />

                    </Modal>
                )
            }


            {/* VIEW */}

            {
                viewing
                &&
                (

                    <Modal
                        title={
                            viewing.item_name
                            ??
                            'Shop Item'
                        }
                        onClose={
                            () =>
                                setViewing(
                                    null,
                                )
                        }
                    >

                        {
                            viewLoading
                                ? (

                                    <div className="py-16 text-center">

                                        <Loader2
                                            size={30}
                                            className="mx-auto animate-spin text-blue-600"
                                        />

                                    </div>
                                )
                                : (

                                    <ShopItemDetails
                                        item={
                                            viewing
                                        }
                                        deleting={
                                            deleting
                                        }
                                        onEdit={
                                            () => {

                                                const current =
                                                    viewing;


                                                setViewing(
                                                    null,
                                                );


                                                edit(
                                                    current,
                                                );
                                            }
                                        }
                                        onDelete={
                                            () =>
                                                remove(
                                                    viewing,
                                                )
                                        }
                                    />
                                )
                        }

                    </Modal>
                )
            }

        </AdminLayout>
    );
}


/*
|--------------------------------------------------------------------------
| FORM
|--------------------------------------------------------------------------
*/

function ShopItemForm({
    form,
    editing,
    shops,
    saving,
    error,
    imagePreviews,
    updateField,
    selectImages,
    onSubmit,
    onCancel,
}) {

    const existingImages =
        editing?.images
        ??
        [];


    return (

        <form
            onSubmit={
                onSubmit
            }
            className="space-y-6"
        >

            {
                error
                &&
                (

                    <Message
                        text={
                            error
                        }
                    />
                )
            }


            {/* SHOP */}

            {
                editing
                    ? (

                        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">

                            <div className="flex items-start gap-3">

                                <Store
                                    size={20}
                                    className="mt-0.5 text-blue-600"
                                />


                                <div>

                                    <p className="text-xs font-black uppercase tracking-wide text-slate-400">
                                        Parent Shop
                                    </p>

                                    <p className="mt-1 font-bold text-slate-900">
                                        {
                                            editing.shop?.shop_name
                                            ??
                                            'Unknown Shop'
                                        }
                                    </p>

                                    <p className="mt-1 text-sm text-slate-500">
                                        {
                                            editing.shop
                                                ?.business_profile
                                                ?.display_name
                                            ??
                                            'Provider not available'
                                        }
                                    </p>

                                </div>

                            </div>

                        </div>
                    )
                    : (

                        <Field
                            label="Parent Shop *"
                        >

                            <select
                                value={
                                    form.shop_id
                                }
                                onChange={
                                    event =>
                                        updateField(
                                            'shop_id',
                                            event.target.value,
                                        )
                                }
                                required
                                className={
                                    inputClass
                                }
                            >

                                <option value="">
                                    Select Shop
                                </option>


                                {
                                    shops.map(
                                        shop => (

                                            <option
                                                key={
                                                    shop.id
                                                }
                                                value={
                                                    shop.id
                                                }
                                            >
                                                {
                                                    shop.shop_name
                                                } — {
                                                    shop
                                                        .business_profile
                                                        ?.display_name
                                                    ??
                                                    'Unknown Provider'
                                                }
                                            </option>
                                        )
                                    )
                                }

                            </select>

                        </Field>
                    )
            }


            <div className="grid gap-5 md:grid-cols-2">

                <TextField
                    label="Item Name *"
                    value={
                        form.item_name
                    }
                    required
                    onChange={
                        value =>
                            updateField(
                                'item_name',
                                value,
                            )
                    }
                />


                <Field
                    label="Category *"
                >

                    <select
                        value={
                            form.item_category
                        }
                        required
                        onChange={
                            event =>
                                updateField(
                                    'item_category',
                                    event.target.value,
                                )
                        }
                        className={
                            inputClass
                        }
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


                <label className="block">
                    <span className="text-xs font-black uppercase tracking-wider text-slate-600">
                        Listing Type *
                    </span>
                    <select
                        value={form.listing_type || 'rental'}
                        onChange={e => updateField('listing_type', e.target.value)}
                        className="mt-1.5 block w-full rounded-xl border-slate-300 text-sm shadow-sm focus:border-blue-500 focus:ring-blue-500"
                    >
                        <option value="rental">For Rent Only</option>
                        <option value="retail">For Sale (Retail Only)</option>
                        <option value="both">Both Rent &amp; Sale</option>
                    </select>
                </label>

                {(form.listing_type === 'rental' || form.listing_type === 'both' || !form.listing_type) && (
                    <NumberField
                        label="Rental Price per Day (LKR) *"
                        value={form.rental_price_per_day}
                        required
                        step="0.01"
                        onChange={value => updateField('rental_price_per_day', value)}
                    />
                )}

                {(form.listing_type === 'retail' || form.listing_type === 'both') && (
                    <NumberField
                        label="Retail Price / Buy (LKR) *"
                        value={form.retail_price}
                        required
                        step="0.01"
                        onChange={value => updateField('retail_price', value)}
                    />
                )}


                <NumberField
                    label="Stock Quantity *"
                    value={
                        form.stock_quantity
                    }
                    required
                    step="1"
                    onChange={
                        value =>
                            updateField(
                                'stock_quantity',
                                value,
                            )
                    }
                />

            </div>


            <TextareaField
                label="Description"
                value={
                    form.description
                }
                onChange={
                    value =>
                        updateField(
                            'description',
                            value,
                        )
                }
            />


            {/* IMAGES */}

            <div className="rounded-2xl border border-slate-200 bg-white p-5">

                <div className="flex items-start gap-3">

                    <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">

                        <Camera
                            size={19}
                        />

                    </div>


                    <div>

                        <h3 className="font-black text-slate-900">
                            Equipment Images
                        </h3>

                        <p className="mt-1 text-sm leading-6 text-slate-500">
                            {
                                editing
                                    ? 'Current images are shown below. Selecting new images replaces the complete gallery.'
                                    : 'Upload between 1 and 4 images. The first image becomes the primary image.'
                            }
                        </p>

                    </div>

                </div>


                {
                    editing
                    &&
                    existingImages.length > 0
                    &&
                    imagePreviews.length === 0
                    &&
                    (

                        <div className="mt-5">

                            <p className="mb-3 text-xs font-black uppercase tracking-wide text-slate-400">
                                Current Images
                            </p>


                            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">

                                {
                                    existingImages.map(
                                        (
                                            image,
                                            index,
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
                                                    alt={`${editing.item_name} ${index + 1}`}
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


                {
                    imagePreviews.length > 0
                    &&
                    (

                        <div className="mt-5">

                            <p className="mb-3 text-xs font-black uppercase tracking-wide text-blue-600">
                                New Image Preview
                            </p>


                            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">

                                {
                                    imagePreviews.map(
                                        (
                                            preview,
                                            index,
                                        ) => (

                                            <div
                                                key={
                                                    preview
                                                }
                                                className="relative aspect-square overflow-hidden rounded-xl border border-blue-200 bg-slate-100"
                                            >

                                                <img
                                                    src={
                                                        preview
                                                    }
                                                    alt={`New Shop Item preview ${index + 1}`}
                                                    className="h-full w-full object-cover"
                                                />


                                                {
                                                    index === 0
                                                    &&
                                                    (

                                                        <span className="absolute left-2 top-2 rounded-full bg-blue-600 px-2.5 py-1 text-[9px] font-black uppercase tracking-wider text-white">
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


                <label className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-50">

                    <Camera
                        size={16}
                    />

                    {
                        editing
                            ? 'Replace Images'
                            : 'Select Images'
                    }


                    <input
                        type="file"
                        hidden
                        multiple
                        accept="image/jpeg,image/png,image/jpg,image/webp"
                        onChange={
                            selectImages
                        }
                    />

                </label>


                <p className="mt-2 text-xs text-slate-400">
                    Maximum 4 images. JPG, JPEG, PNG or WEBP. The first image becomes primary.
                </p>

            </div>


            {/* ACTIONS */}

            <div className="flex flex-col gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:justify-end">

                <button
                    type="button"
                    onClick={
                        onCancel
                    }
                    className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
                >
                    Cancel
                </button>


                <button
                    type="submit"
                    disabled={
                        saving
                    }
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-blue-700 disabled:opacity-50"
                >

                    {
                        saving
                        &&
                        (

                            <Loader2
                                size={17}
                                className="animate-spin"
                            />
                        )
                    }

                    {
                        editing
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
| DETAILS
|--------------------------------------------------------------------------
*/

function ShopItemDetails({
    item,
    deleting,
    onEdit,
    onDelete,
}) {

    const shop =
        item.shop;


    const profile =
        shop?.business_profile;


    return (

        <div className="space-y-7">


            {/* IMAGES */}

            {
                item.images?.length > 0
                    ? (

                        <div>

                            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">

                                {
                                    item.images.map(
                                        (
                                            image,
                                            index,
                                        ) => (

                                            <div
                                                key={
                                                    image.id
                                                    ??
                                                    index
                                                }
                                                className="relative aspect-square overflow-hidden rounded-2xl border border-slate-200 bg-slate-100"
                                            >

                                                <img
                                                    src={
                                                        image.image_url
                                                    }
                                                    alt={`${item.item_name} ${index + 1}`}
                                                    className="h-full w-full object-cover"
                                                />


                                                {
                                                    image.is_primary
                                                    &&
                                                    (

                                                        <span className="absolute left-3 top-3 rounded-full bg-slate-950/80 px-3 py-1 text-[10px] font-black uppercase tracking-wider text-white">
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
                    : (

                        <div className="flex min-h-56 items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50">

                            <div className="text-center">

                                <PackageOpen
                                    size={30}
                                    className="mx-auto text-slate-300"
                                />

                                <p className="mt-2 text-sm font-semibold text-slate-500">
                                    No item images available.
                                </p>

                            </div>

                        </div>
                    )
            }


            {/* ITEM */}

            <DetailSection
                title="Shop Item Details"
            >

                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

                    <Info
                        label="Item Name"
                        value={
                            item.item_name
                        }
                    />

                    <Info
                        label="Category"
                        value={
                            categoryLabel(
                                item.item_category,
                            )
                        }
                    />

                    <Info
                        label="Listing Type"
                        value={
                            item.listing_type === 'retail'
                                ? 'For Sale (Retail)'
                                : item.listing_type === 'both'
                                    ? 'Rent & Sale'
                                    : 'For Rent'
                        }
                    />

                    <Info
                        label="Rental Price / Day"
                        value={
                            item.rental_price_per_day !== null && item.rental_price_per_day !== undefined
                                ? money(item.rental_price_per_day)
                                : '—'
                        }
                    />

                    <Info
                        label="Retail Price (Buy)"
                        value={
                            item.retail_price !== null && item.retail_price !== undefined
                                ? money(item.retail_price)
                                : '—'
                        }
                    />

                    <Info
                        label="Stock Quantity"
                        value={
                            item.stock_quantity
                        }
                    />

                    <Info
                        label="Average Rating"
                        value={
                            ratingText(
                                item,
                            )
                        }
                    />

                    <Info
                        label="Reviews"
                        value={
                            item.reviews_count
                            ??
                            0
                        }
                    />

                </div>

            </DetailSection>


            <DetailSection
                title="Description"
            >

                <LongText
                    value={
                        item.description
                    }
                />

            </DetailSection>


            {/* SHOP */}

            <DetailSection
                title="Parent Shop"
            >

                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

                    <Info
                        label="Shop Name"
                        value={
                            shop?.shop_name
                        }
                    />

                    <Info
                        label="Contact Number"
                        value={
                            shop?.contact_number
                        }
                    />

                    <Info
                        label="WhatsApp Number"
                        value={
                            shop?.whatsapp_number
                        }
                    />

                    <Info
                        label="Latitude"
                        value={
                            shop?.latitude
                        }
                    />

                    <Info
                        label="Longitude"
                        value={
                            shop?.longitude
                        }
                    />

                </div>


                <div className="mt-5">

                    <Info
                        label="Address"
                        value={
                            shop?.address
                        }
                    />

                </div>

            </DetailSection>


            {/* PROVIDER */}

            <DetailSection
                title="Provider"
            >

                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

                    <Info
                        label="Business Profile"
                        value={
                            profile?.display_name
                        }
                    />

                    <Info
                        label="Account Owner"
                        value={
                            profile?.user?.name
                        }
                    />

                    <Info
                        label="Owner Email"
                        value={
                            profile?.user?.email
                        }
                    />

                    <Info
                        label="Owner Phone"
                        value={
                            profile?.user?.phone_number
                        }
                    />

                </div>

            </DetailSection>


            {/* RECORD */}

            <DetailSection
                title="Record Information"
            >

                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

                    <Info
                        label="Item ID"
                        value={
                            item.id
                        }
                    />

                    <Info
                        label="Created"
                        value={
                            formatDateTime(
                                item.created_at,
                            )
                        }
                    />

                    <Info
                        label="Last Updated"
                        value={
                            formatDateTime(
                                item.updated_at,
                            )
                        }
                    />

                </div>

            </DetailSection>


            {/* ACTIONS */}

            <div className="grid grid-cols-2 gap-3 border-t border-slate-100 pt-6">

                <button
                    type="button"
                    onClick={
                        onEdit
                    }
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-blue-700"
                >

                    <Pencil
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
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 px-4 py-3 text-sm font-bold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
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
    );
}


/*
|--------------------------------------------------------------------------
| HELPERS
|--------------------------------------------------------------------------
*/

function firstImageUrl(
    item,
) {

    if (
        !item
    ) {

        return null;
    }


    const primary =
        item.images?.find(
            image =>
                image.is_primary,
        );


    return primary?.image_url
        ??
        item.images?.[0]?.image_url
        ??
        null;
}


function categoryLabel(
    value,
) {

    return ITEM_CATEGORIES.find(
        category =>
            category.value === value,
    )?.label
        ??
        String(
            value
            ??
            '',
        ).replaceAll(
            '_',
            ' ',
        );
}


function money(
    value,
) {

    if (
        value === null
        ||
        value === undefined
        ||
        value === ''
    ) {

        return null;
    }


    const number =
        Number(
            value,
        );


    if (
        Number.isNaN(
            number,
        )
    ) {

        return value;
    }


    return `LKR ${number.toLocaleString(
        undefined,
        {
            minimumFractionDigits:
                2,

            maximumFractionDigits:
                2,
        },
    )}`;
}


function ratingText(
    item,
) {

    const rating =
        item.reviews_avg_rating
        ??
        null;


    if (
        rating === null
        ||
        rating === undefined
    ) {

        return 'No ratings yet';
    }


    return `${Number(
        rating,
    ).toFixed(
        1,
    )} / 5`;
}


function formatDateTime(
    value,
) {

    if (
        !value
    ) {

        return 'Not available';
    }


    const date =
        new Date(
            value,
        );


    return Number.isNaN(
        date.getTime(),
    )
        ? value
        : date.toLocaleString();
}


/*
|--------------------------------------------------------------------------
| SMALL COMPONENTS
|--------------------------------------------------------------------------
*/

function DetailSection({
    title,
    children,
}) {

    return (

        <section className="border-t border-slate-100 pt-6">

            <h3 className="mb-4 font-black text-slate-900">
                {
                    title
                }
            </h3>


            {
                children
            }

        </section>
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


function TextField({
    label,
    value,
    onChange,
    required = false,
}) {

    return (

        <Field
            label={
                label
            }
        >

            <input
                type="text"
                value={
                    value
                    ??
                    ''
                }
                required={
                    required
                }
                onChange={
                    event =>
                        onChange(
                            event.target.value,
                        )
                }
                className={
                    inputClass
                }
            />

        </Field>
    );
}


function NumberField({
    label,
    value,
    onChange,
    required = false,
    step = 'any',
}) {

    return (

        <Field
            label={
                label
            }
        >

            <input
                type="number"
                min="0"
                step={
                    step
                }
                value={
                    value
                    ??
                    ''
                }
                required={
                    required
                }
                onChange={
                    event =>
                        onChange(
                            event.target.value,
                        )
                }
                className={
                    inputClass
                }
            />

        </Field>
    );
}


function TextareaField({
    label,
    value,
    onChange,
}) {

    return (

        <Field
            label={
                label
            }
        >

            <textarea
                rows={4}
                value={
                    value
                    ??
                    ''
                }
                onChange={
                    event =>
                        onChange(
                            event.target.value,
                        )
                }
                className={
                    inputClass
                }
            />

        </Field>
    );
}


function Info({
    label,
    value,
}) {

    const hasValue =
        value !== null
        &&
        value !== undefined
        &&
        value !== '';


    return (

        <div>

            <p className="text-xs font-black uppercase tracking-wide text-slate-400">
                {
                    label
                }
            </p>


            <p className="mt-1 break-words text-sm font-semibold leading-6 text-slate-700">
                {
                    hasValue
                        ? value
                        : 'Not provided'
                }
            </p>

        </div>
    );
}


function LongText({
    value,
}) {

    return (

        <div className="rounded-xl bg-slate-50 p-4">

            {
                value
                    ? (

                        <p className="whitespace-pre-wrap text-sm leading-7 text-slate-700">
                            {
                                value
                            }
                        </p>
                    )
                    : (

                        <p className="text-sm text-slate-400">
                            Not provided
                        </p>
                    )
            }

        </div>
    );
}


function Message({
    success = false,
    text,
}) {

    return (

        <div
            className={
                `mb-5 flex items-start gap-3 rounded-xl border p-4 text-sm font-semibold ${
                    success
                        ? 'border-green-200 bg-green-50 text-green-700'
                        : 'border-red-200 bg-red-50 text-red-700'
                }`
            }
        >

            {
                success
                    ? (

                        <BadgeCheck
                            size={18}
                            className="shrink-0"
                        />
                    )
                    : (

                        <CircleAlert
                            size={18}
                            className="shrink-0"
                        />
                    )
            }


            {
                text
            }

        </div>
    );
}


function Modal({
    title,
    children,
    onClose,
}) {

    return (

        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-4">

            <div className="max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-2xl bg-white shadow-2xl">

                <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">

                    <h2 className="text-lg font-black text-slate-950">
                        {
                            title
                        }
                    </h2>


                    <button
                        type="button"
                        onClick={
                            onClose
                        }
                        className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-100"
                    >

                        <X
                            size={20}
                        />

                    </button>

                </div>


                <div className="p-6">

                    {
                        children
                    }

                </div>

            </div>

        </div>
    );
}