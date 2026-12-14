import {
    Head,
} from '@inertiajs/react';

import RestaurantMenuManager from '@/Components/Common/RestaurantMenuManager';

import {
    BadgeCheck,
    Building2,
    Camera,
    Car,
    CircleAlert,
    Eye,
    Hotel,
    Languages,
    UtensilsCrossed,
    Loader2,
    Pencil,
    Plus,
    Search,
    Store,
    Trash2,
    UserRound,
    UsersRound,
    X,
} from 'lucide-react';

import {
    useEffect,
    useMemo,
    useState,
} from 'react';

import AdminLayout from '@/Layouts/AdminLayout';
import DataTable from '@/Components/Admin/DataTable';
import LocationMapPicker from '@/Components/Common/LocationMapPicker';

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


const LANGUAGE_OPTIONS = [
    'English',
    'Sinhala',
    'Tamil',
    'Hindi',
    'German',
    'French',
    'Spanish',
    'Italian',
    'Dutch',
    'Portuguese',
    'Russian',
    'Chinese',
    'Japanese',
    'Korean',
    'Arabic',
    'Malay',
    'Other',
];


const configs = {

    guides: {

        title:
            'Guides',

        singular:
            'Guide',

        icon:
            UsersRound,

        providerLoader:
            params =>
                adminApi.guideProviders(
                    params,
                ),

        list:
            params =>
                adminApi.guides(
                    params,
                ),

        show:
            id =>
                adminApi.guide(
                    id,
                ),

        create:
            formData =>
                adminApi.createGuide(
                    formData,
                ),

        update:
            (
                id,
                formData,
            ) =>
                adminApi.updateGuide(
                    id,
                    formData,
                ),

        destroy:
            id =>
                adminApi.deleteGuide(
                    id,
                ),

        name:
            row =>
                row.business_profile?.display_name
                ??
                row.specialty
                ??
                'Guide',

        subtitle:
            row =>
                row.specialty
                ??
                '—',
    },


    accommodations: {

        title:
            'Accommodations',

        singular:
            'Accommodation',

        icon:
            Hotel,

        providerLoader:
            params =>
                adminApi.accommodationOwners(
                    params,
                ),

        list:
            params =>
                adminApi.accommodations(
                    params,
                ),

        show:
            id =>
                adminApi.accommodation(
                    id,
                ),

        create:
            formData =>
                adminApi.createAccommodation(
                    formData,
                ),

        update:
            (
                id,
                formData,
            ) =>
                adminApi.updateAccommodation(
                    id,
                    formData,
                ),

        destroy:
            id =>
                adminApi.deleteAccommodation(
                    id,
                ),

        name:
            row =>
                row.accommodation_name
                ??
                'Accommodation',

        subtitle:
            row =>
                row.address
                ??
                '—',
    },


    restaurants: {

        title:
            'Restaurants & Cafes',

        singular:
            'Restaurant / Cafe',

        icon:
            UtensilsCrossed,

        providerLoader:
            params =>
                adminApi.restaurantOwners(
                    params,
                ),

        list:
            params =>
                adminApi.restaurants(
                    params,
                ),

        show:
            id =>
                adminApi.restaurant(
                    id,
                ),

        create:
            formData =>
                adminApi.createRestaurant(
                    formData,
                ),

        update:
            (
                id,
                formData,
            ) =>
                adminApi.updateRestaurant(
                    id,
                    formData,
                ),

        destroy:
            id =>
                adminApi.deleteRestaurant(
                    id,
                ),

        name:
            row =>
                row.restaurant_name
                ??
                'Restaurant',

        subtitle:
            row =>
                row.address
                ??
                '—',
    },


    shops: {

        title:
            'Shops',

        singular:
            'Shop',

        icon:
            Store,

        providerLoader:
            params =>
                adminApi.shopOwners(
                    params,
                ),

        list:
            params =>
                adminApi.shops(
                    params,
                ),

        show:
            id =>
                adminApi.shop(
                    id,
                ),

        create:
            formData =>
                adminApi.createShop(
                    formData,
                ),

        update:
            (
                id,
                formData,
            ) =>
                adminApi.updateShop(
                    id,
                    formData,
                ),

        destroy:
            id =>
                adminApi.deleteShop(
                    id,
                ),

        name:
            row =>
                row.shop_name
                ??
                'Shop',

        subtitle:
            row =>
                row.address
                ??
                '—',
    },


    vehicles: {

        title:
            'Vehicles',

        singular:
            'Vehicle',

        icon:
            Car,

        providerLoader:
            params =>
                adminApi.vehicleOwners(
                    params,
                ),

        list:
            params =>
                adminApi.vehicles(
                    params,
                ),

        show:
            id =>
                adminApi.vehicle(
                    id,
                ),

        create:
            formData =>
                adminApi.createVehicle(
                    formData,
                ),

        update:
            (
                id,
                formData,
            ) =>
                adminApi.updateVehicle(
                    id,
                    formData,
                ),

        destroy:
            id =>
                adminApi.deleteVehicle(
                    id,
                ),

        name:
            row =>
                row.vehicle_make_model
                ??
                'Vehicle',

        subtitle:
            row =>
                row.registration_number
                ??
                '—',
    },
};


/*
|--------------------------------------------------------------------------
| PAGE
|--------------------------------------------------------------------------
*/

export default function ManageEntities({
    entityType,
}) {

    const confirm =
        useConfirm();

    const config =
        configs[
            entityType
        ];


    const Icon =
        config?.icon
        ??
        Eye;


    /*
    |--------------------------------------------------------------------------
    | LIST STATE
    |--------------------------------------------------------------------------
    */

    const [
        rows,
        setRows,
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
    | PROVIDERS
    |--------------------------------------------------------------------------
    */

    const [
        providers,
        setProviders,
    ] =
        useState([]);

    
    const [
        locations,
        setLocations,
    ] =
        useState([]);


    const [
        locationsLoading,
        setLocationsLoading,
    ] =
        useState(false);


    /*
    |--------------------------------------------------------------------------
    | CREATE / EDIT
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
        useState({});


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


    const clearImagePreviews =
        () => {

            imagePreviews.forEach(
                preview => {

                    if (
                        preview.startsWith(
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


    const setPreviewsFromFiles =
        files => {

            clearImagePreviews();


            setImagePreviews(
                files.map(
                    file =>
                        URL.createObjectURL(
                            file,
                        ),
                ),
            );
        };


    /*
    |--------------------------------------------------------------------------
    | LOAD LISTINGS
    |--------------------------------------------------------------------------
    */

    const load =
        async () => {

            if (
                !config
            ) {

                return;
            }


            try {

                setLoading(
                    true,
                );

                setError(
                    null,
                );


                const {
                    data,
                } =
                    await config.list({

                        page,

                        search:
                            search.trim()
                            ||
                            undefined,
                    });


                setRows(
                    data.data
                    ??
                    [],
                );

                setMeta(
                    data,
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

            setPage(
                1,
            );

            setSearch(
                '',
            );

            setFormOpen(
                false,
            );

            setEditing(
                null,
            );

            setViewing(
                null,
            );

            setImagePreviews(
                [],
            );

        },
        [
            entityType,
        ],
    );


    useEffect(
        () => {

            const timer =
                setTimeout(
                    load,
                    250,
                );


            return () =>
                clearTimeout(
                    timer,
                );

        },
        [
            page,
            search,
            entityType,
        ],
    );


    /*
    |--------------------------------------------------------------------------
    | PROVIDERS
    |--------------------------------------------------------------------------
    */

    const loadProviders =
        async (
            creatingGuide = false,
        ) => {

            try {

                setFormError(
                    null,
                );


                const {
                    data,
                } =
                    await config.providerLoader({
                        per_page: 100,
                    });


                let available =
                    data.data
                    ??
                    [];


                if (
                    entityType === 'guides'
                    &&
                    creatingGuide
                ) {

                    available =
                        available.filter(
                            profile =>
                                !profile.guide,
                        );
                }


                setProviders(
                    available,
                );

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
        };

    
    const loadLocations =
        async () => {

            if (
                entityType !== 'guides'
            ) {

                return;
            }


            try {

                setLocationsLoading(
                    true,
                );


                const {
                    data,
                } =
                    await adminApi
                        .locations({
                            per_page: 500,
                        });


                setLocations(
                    data.data
                    ??
                    data
                    ??
                    [],
                );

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

                setLocationsLoading(
                    false,
                );
            }
        };


    /*
    |--------------------------------------------------------------------------
    | CREATE
    |--------------------------------------------------------------------------
    */

    const create =
        async () => {

            clearImagePreviews();

            setEditing(
                null,
            );

            setForm(
                initialForm(
                    entityType,
                ),
            );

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


            await loadProviders(
                entityType === 'guides',
            );

            if (
                entityType === 'guides'
            ) {

                await loadLocations();
            }
        };


    /*
    |--------------------------------------------------------------------------
    | EDIT
    |--------------------------------------------------------------------------
    */

    const edit =
        async row => {

            try {

                clearImagePreviews();

                setFormError(
                    null,
                );

                setSaving(
                    true,
                );


                const {
                    data,
                } =
                    await config.show(
                        row.id,
                    );

                
                if (
                    entityType === 'guides'
                ) {

                    await loadLocations();
                }


                setEditing(
                    data,
                );

                setForm(
                    formFromEntity(
                        entityType,
                        data,
                    ),
                );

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
                    await config.show(
                        row.id,
                    );


                setViewing(
                    data,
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

                setViewing(
                    null,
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
    | SAVE
    |--------------------------------------------------------------------------
    */

    const submit =
        async event => {

            event.preventDefault();


            try {

                setSaving(
                    true,
                );

                setFormError(
                    null,
                );


                validateClientForm(
                    entityType,
                    form,
                );


                const formData =
                    buildFormData(
                        entityType,
                        form,
                        Boolean(
                            editing,
                        ),
                    );


                const {
                    data,
                } =
                    editing
                        ? await config.update(
                            editing.id,
                            formData,
                        )
                        : await config.create(
                            formData,
                        );


                setSuccess(
                    data.message
                    ??
                    `${config.singular} saved successfully.`,
                );


                clearImagePreviews();

                setFormOpen(
                    false,
                );

                setEditing(
                    null,
                );


                await load();

            }
            catch (
                requestError
            ) {

                if (
                    requestError instanceof Error
                    &&
                    !requestError.response
                ) {

                    setFormError(
                        requestError.message,
                    );
                }
                else {

                    setFormError(
                        messageFromError(
                            requestError,
                        ),
                    );
                }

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

    const destroy =
        async entity => {

            const confirmed =
                await confirm({

                    title:
                        `Delete ${config.singular}?`,

                    message:
                        `Delete "${config.name(entity)}" permanently?\n\nAssociated images and reviews will also be removed where applicable.`,

                    confirmText:
                        `Delete ${config.singular}`,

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


                const {
                    data,
                } =
                    await config.destroy(
                        entity.id,
                    );


                setViewing(
                    null,
                );


                setSuccess(
                    data.message
                    ??
                    `${config.singular} deleted successfully.`,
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
            () => {

                const baseColumns = [

                    {
                        key: 'id',
                        label:
                            config?.singular
                            ??
                            'Listing',

                        render:
                            (
                                _,
                                row,
                            ) => (

                                <div>

                                    <p className="font-bold text-slate-900">
                                        {
                                            config.name(
                                                row,
                                            )
                                        }
                                    </p>

                                    <p className="mt-0.5 max-w-sm truncate text-xs text-slate-500">
                                        {
                                            config.subtitle(
                                                row,
                                            )
                                        }
                                    </p>

                                </div>
                            ),
                    },


                    {
                        key: 'business_profile',
                        label: 'Provider',

                        render:
                            profile => (

                                <div>

                                    <p className="font-semibold text-slate-800">
                                        {
                                            profile?.display_name
                                            ??
                                            '—'
                                        }
                                    </p>

                                    <p className="mt-0.5 text-xs text-slate-500">
                                        {
                                            profile?.user?.name
                                            ??
                                            '—'
                                        }
                                    </p>

                                </div>
                            ),
                    },
                ];


                /*
                |--------------------------------------------------------------------------
                | GUIDE COLUMNS
                |--------------------------------------------------------------------------
                */

                if (
                    entityType === 'guides'
                ) {

                    baseColumns.push(

                        {
                            key: 'contact_number',
                            label: 'Contact',

                            render:
                                value =>
                                    value
                                    ||
                                    '—',
                        },


                        {
                            key: 'daily_rate',
                            label: 'Daily Rate',

                            render:
                                value =>
                                    value !== null
                                    &&
                                    value !== undefined
                                        ? money(
                                            value,
                                        )
                                        : '—',
                        },
                    );
                }


                /*
                |--------------------------------------------------------------------------
                | ACCOMMODATION COLUMNS
                |--------------------------------------------------------------------------
                */

                if (
                    entityType === 'accommodations'
                ) {

                    baseColumns.push(

                        {
                            key: 'contact_number',
                            label: 'Contact',

                            render:
                                value =>
                                    value
                                    ||
                                    '—',
                        },


                        {
                            key: 'budget_tier',
                            label: 'Budget Tier',

                            render:
                                value => (

                                    <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700">
                                        {
                                            pretty(
                                                value,
                                            )
                                            ??
                                            '—'
                                        }
                                    </span>
                                ),
                        },
                    );
                }


                /*
                |--------------------------------------------------------------------------
                | RESTAURANT COLUMNS
                |--------------------------------------------------------------------------
                */

                if (
                    entityType === 'restaurants'
                ) {

                    baseColumns.push(

                        {
                            key: 'restaurant_type',
                            label: 'Category',

                            render:
                                value => (

                                    <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700">
                                        {
                                            pretty(
                                                value,
                                            )
                                            ??
                                            '—'
                                        }
                                    </span>
                                ),
                        },


                        {
                            key: 'budget_tier',
                            label: 'Budget Tier',

                            render:
                                value => (

                                    <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700">
                                        {
                                            pretty(
                                                value,
                                            )
                                            ??
                                            '—'
                                        }
                                    </span>
                                ),
                        },
                    );
                }


                /*
                |--------------------------------------------------------------------------
                | SHOP COLUMNS
                |--------------------------------------------------------------------------
                */

                if (
                    entityType === 'shops'
                ) {

                    baseColumns.push(

                        {
                            key: 'contact_number',
                            label: 'Contact',

                            render:
                                value =>
                                    value
                                    ||
                                    '—',
                        },


                        {
                            key: 'items_count',
                            label: 'Items',

                            render:
                                (
                                    value,
                                    row,
                                ) => (

                                    <span className="inline-flex min-w-9 items-center justify-center rounded-full bg-slate-100 px-2.5 py-1 text-xs font-black text-slate-700">
                                        {
                                            value
                                            ??
                                            row.items?.length
                                            ??
                                            0
                                        }
                                    </span>
                                ),
                        },
                    );
                }


                /*
                |--------------------------------------------------------------------------
                | VEHICLE COLUMNS
                |--------------------------------------------------------------------------
                */

                if (
                    entityType === 'vehicles'
                ) {

                    baseColumns.push(

                        {
                            key: 'contact_number',
                            label: 'Contact',

                            render:
                                value =>
                                    value
                                    ||
                                    '—',
                        },


                        {
                            key: 'vehicle_type',
                            label: 'Vehicle Type',

                            render:
                                value => (

                                    <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700">
                                        {
                                            pretty(
                                                value,
                                            )
                                            ??
                                            '—'
                                        }
                                    </span>
                                ),
                        },


                        {
                            key: 'rental_type',
                            label: 'Rental Type',

                            render:
                                value => (

                                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700">
                                        {
                                            pretty(
                                                value,
                                            )
                                            ??
                                            '—'
                                        }
                                    </span>
                                ),
                        },
                    );
                }


                /*
                |--------------------------------------------------------------------------
                | ACTIONS
                |--------------------------------------------------------------------------
                */

                baseColumns.push({

                    key: 'id',
                    label: 'Actions',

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
                });


                return baseColumns;
            },
            [
                entityType,
            ],
        );


    if (
        !config
    ) {

        return null;
    }


    return (

        <AdminLayout>

            <Head
                title={
                    config.title
                }
            />


            {/* HEADER */}

            <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

                <div className="flex items-center gap-3">

                    <div className="rounded-xl bg-blue-50 p-3 text-blue-600">

                        <Icon
                            size={22}
                        />

                    </div>


                    <h1 className="text-2xl font-black text-slate-950">
                        {
                            config.title
                        }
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

                    Add {
                        config.singular
                    }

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


            {/* SEARCH */}

            <div className="mb-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">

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
                        placeholder={`Search ${config.title.toLowerCase()}...`}
                        className="w-full border-0 bg-transparent py-3 text-sm focus:ring-0"
                    />

                </div>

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


            {/* CREATE / EDIT MODAL */}

            {
                formOpen
                &&
                (

                    <Modal
                        title={
                            editing
                                ? `Edit ${config.singular}`
                                : `Add ${config.singular}`
                        }
                        onClose={
                            () => {

                                clearImagePreviews();

                                setFormOpen(
                                    false,
                                );

                                setEditing(
                                    null,
                                );
                            }
                        }
                    >

                        <ListingForm
                            type={
                                entityType
                            }
                            form={
                                form
                            }
                            setForm={
                                setForm
                            }
                            providers={
                                providers
                            }
                            locations={
                                locations
                            }
                            locationsLoading={
                                locationsLoading
                            }
                            editing={
                                Boolean(
                                    editing,
                                )
                            }
                            editingEntity={
                                editing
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
                            setPreviewsFromFiles={
                                setPreviewsFromFiles
                            }
                            clearImagePreviews={
                                clearImagePreviews
                            }
                            onSubmit={
                                submit
                            }
                            onCancel={
                                () => {

                                    clearImagePreviews();

                                    setFormOpen(
                                        false,
                                    );

                                    setEditing(
                                        null,
                                    );
                                }
                            }
                        />

                    </Modal>
                )
            }


            {/* VIEW MODAL */}

            {
                viewing
                &&
                (

                    <Modal
                        title={
                            config.name(
                                viewing,
                            )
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

                                    <ListingDetails
                                        type={
                                            entityType
                                        }
                                        entity={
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
                                                destroy(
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
| LISTING FORM
|--------------------------------------------------------------------------
*/

function ListingForm({
    type,
    form,
    setForm,
    providers,
    locations,
    locationsLoading,
    editing,
    editingEntity,
    saving,
    error,
    imagePreviews,
    setPreviewsFromFiles,
    clearImagePreviews,
    onSubmit,
    onCancel,
}) {

    const set =
        (
            key,
            value,
        ) => {

            setForm(
                previous => ({
                    ...previous,
                    [key]:
                        value,
                }),
            );
        };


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


            {/* OWNER */}

            {
                !editing
                &&
                (

                    <Field
                        label="Business Profile / Owner *"
                    >

                        <select
                            value={
                                form.business_profile_id
                                ??
                                ''
                            }
                            onChange={
                                event =>
                                    set(
                                        'business_profile_id',
                                        event.target.value,
                                    )
                            }
                            className={
                                inputClass
                            }
                            required
                        >

                            <option value="">
                                Select provider
                            </option>


                            {
                                providers.map(
                                    profile => (

                                        <option
                                            key={
                                                profile.id
                                            }
                                            value={
                                                profile.id
                                            }
                                        >
                                            {
                                                profile.display_name
                                            } — {
                                                profile.user?.name
                                            }
                                        </option>
                                    )
                                )
                            }

                        </select>

                    </Field>
                )
            }


            {/* EDIT OWNER SUMMARY */}

            {
                editing
                &&
                editingEntity?.business_profile
                &&
                (

                    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">

                        <div className="flex items-center gap-3">

                            <Building2
                                size={20}
                                className="text-blue-600"
                            />


                            <div>

                                <p className="text-xs font-black uppercase tracking-wide text-slate-400">
                                    Provider
                                </p>

                                <p className="mt-1 font-bold text-slate-900">
                                    {
                                        editingEntity.business_profile.display_name
                                    }
                                </p>

                                <p className="text-sm text-slate-500">
                                    {
                                        editingEntity.business_profile.user?.name
                                    }
                                </p>

                            </div>

                        </div>

                    </div>
                )
            }


            {
                type === 'guides'
                &&
                (

                    <GuideFields
                        form={
                            form
                        }
                        set={
                            set
                        }
                        locations={
                            locations
                        }
                        locationsLoading={
                            locationsLoading
                        }
                        editingEntity={
                            editingEntity
                        }
                        imagePreviews={
                            imagePreviews
                        }
                        setPreviewsFromFiles={
                            setPreviewsFromFiles
                        }
                        clearImagePreviews={
                            clearImagePreviews
                        }
                    />
                )
            }


            {
                type === 'accommodations'
                &&
                (

                    <AccommodationFields
                        form={
                            form
                        }
                        set={
                            set
                        }
                        editingEntity={
                            editingEntity
                        }
                        imagePreviews={
                            imagePreviews
                        }
                        setPreviewsFromFiles={
                            setPreviewsFromFiles
                        }
                        clearImagePreviews={
                            clearImagePreviews
                        }
                    />
                )
            }


            {
                type === 'restaurants'
                &&
                (

                    <RestaurantFields
                        form={
                            form
                        }
                        set={
                            set
                        }
                        editingEntity={
                            editingEntity
                        }
                        imagePreviews={
                            imagePreviews
                        }
                        setPreviewsFromFiles={
                            setPreviewsFromFiles
                        }
                        clearImagePreviews={
                            clearImagePreviews
                        }
                    />
                )
            }


            {
                type === 'shops'
                &&
                (

                    <ShopFields
                        form={
                            form
                        }
                        set={
                            set
                        }
                        editingEntity={
                            editingEntity
                        }
                        imagePreviews={
                            imagePreviews
                        }
                        setPreviewsFromFiles={
                            setPreviewsFromFiles
                        }
                        clearImagePreviews={
                            clearImagePreviews
                        }
                    />
                )
            }


            {
                type === 'vehicles'
                &&
                (

                    <VehicleFields
                        form={
                            form
                        }
                        set={
                            set
                        }
                        editingEntity={
                            editingEntity
                        }
                        imagePreviews={
                            imagePreviews
                        }
                        setPreviewsFromFiles={
                            setPreviewsFromFiles
                        }
                        clearImagePreviews={
                            clearImagePreviews
                        }
                    />
                )
            }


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
                            : 'Create Listing'
                    }

                </button>

            </div>

        </form>
    );
}


/*
|--------------------------------------------------------------------------
| GUIDE FORM
|--------------------------------------------------------------------------
*/

function GuideFields({
    form,
    set,
    locations,
    locationsLoading,
    editingEntity,
    imagePreviews,
    setPreviewsFromFiles,
    clearImagePreviews,
}) {

    const toggleLanguage =
        language => {

            const current =
                form.languages_spoken
                ??
                [];


            const selected =
                current.includes(
                    language,
                );


            set(
                'languages_spoken',
                selected
                    ? current.filter(
                        item =>
                            item !== language,
                    )
                    : [
                        ...current,
                        language,
                    ],
            );
        };


    return (

        <>

            <SectionHeading
                title="Guide Details"
            />


            <div className="grid gap-5 md:grid-cols-2">

                <TextField
                    label="Specialty *"
                    value={
                        form.specialty
                    }
                    required
                    onChange={
                        value =>
                            set(
                                'specialty',
                                value,
                            )
                    }
                />


                <TextField
                    label="Contact Number *"
                    value={
                        form.contact_number
                    }
                    required
                    onChange={
                        value =>
                            set(
                                'contact_number',
                                value,
                            )
                    }
                />


                <TextField
                    label="WhatsApp Number"
                    value={
                        form.whatsapp_number
                    }
                    onChange={
                        value =>
                            set(
                                'whatsapp_number',
                                value,
                            )
                    }
                />


                <NumberField
                    label="Daily Rate *"
                    value={
                        form.daily_rate
                    }
                    required
                    onChange={
                        value =>
                            set(
                                'daily_rate',
                                value,
                            )
                    }
                />


                <NumberField
                    label="Experience Years *"
                    value={
                        form.experience_years
                    }
                    required
                    step="1"
                    onChange={
                        value =>
                            set(
                                'experience_years',
                                value,
                            )
                    }
                />

            </div>


            {/* LANGUAGES */}

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">

                <div className="flex items-center gap-3">

                    <Languages
                        size={20}
                        className="text-blue-600"
                    />


                    <div>

                        <h3 className="font-black text-slate-900">
                            Languages Spoken
                        </h3>

                        <p className="mt-1 text-sm text-slate-500">
                            Select all languages this guide can communicate in.
                        </p>

                    </div>

                </div>


                <div className="mt-4 flex flex-wrap gap-2">

                    {
                        LANGUAGE_OPTIONS.map(
                            language => {

                                const selected =
                                    form.languages_spoken?.includes(
                                        language,
                                    );


                                return (

                                    <button
                                        key={
                                            language
                                        }
                                        type="button"
                                        onClick={
                                            () =>
                                                toggleLanguage(
                                                    language,
                                                )
                                        }
                                        className={
                                            `rounded-full border px-3 py-2 text-sm font-semibold transition ${
                                                selected
                                                    ? 'border-blue-600 bg-blue-50 text-blue-700'
                                                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                                            }`
                                        }
                                    >
                                        {
                                            language
                                        }
                                    </button>
                                );
                            }
                        )
                    }

                </div>

            </div>


            <GuideLocationSelector
                locations={
                    locations
                }
                selectedIds={
                    form.location_ids
                    ??
                    []
                }
                loading={
                    locationsLoading
                }
                onChange={
                    ids =>
                        set(
                            'location_ids',
                            ids,
                        )
                }
            />


            <TextareaField
                label="Bio"
                value={
                    form.bio
                }
                onChange={
                    value =>
                        set(
                            'bio',
                            value,
                        )
                }
            />


            <MapFields
                form={
                    form
                }
                set={
                    set
                }
                labelField="location_label"
            />


            <ListingImagesEditor
                title="Guide Profile Picture"
                single
                existingImages={
                    existingImagesForEntity(
                        editingEntity,
                        'guides',
                    )
                }
                previews={
                    imagePreviews
                }
                onFiles={
                    files => {

                        clearImagePreviews();


                        const selected =
                            Array.from(
                                files
                                ??
                                [],
                            ).slice(
                                0,
                                1,
                            );


                        set(
                            'profile_picture',
                            selected[0]
                            ??
                            null,
                        );


                        setPreviewsFromFiles(
                            selected,
                        );
                    }
                }
            />

        </>
    );
}


/*
|--------------------------------------------------------------------------
| ACCOMMODATION FORM
|--------------------------------------------------------------------------
*/

function AccommodationFields({
    form,
    set,
    editingEntity,
    imagePreviews,
    setPreviewsFromFiles,
    clearImagePreviews,
}) {

    return (

        <>

            <SectionHeading
                title="Accommodation Details"
            />


            <div className="grid gap-5 md:grid-cols-2">

                <TextField
                    label="Accommodation Name *"
                    value={
                        form.accommodation_name
                    }
                    required
                    onChange={
                        value =>
                            set(
                                'accommodation_name',
                                value,
                            )
                    }
                />


                <TextField
                    label="Contact Number *"
                    value={
                        form.contact_number
                    }
                    required
                    onChange={
                        value =>
                            set(
                                'contact_number',
                                value,
                            )
                    }
                />


                <TextField
                    label="WhatsApp Number"
                    value={
                        form.whatsapp_number
                    }
                    onChange={
                        value =>
                            set(
                                'whatsapp_number',
                                value,
                            )
                    }
                />


                <TextField
                    label="Email"
                    type="email"
                    value={
                        form.email
                    }
                    onChange={
                        value =>
                            set(
                                'email',
                                value,
                            )
                    }
                />


                <SelectField
                    label="Budget Tier *"
                    value={
                        form.budget_tier
                    }
                    options={[
                        [
                            'budget',
                            'Budget',
                        ],
                        [
                            'mid_range',
                            'Mid Range',
                        ],
                        [
                            'luxury',
                            'Luxury',
                        ],
                    ]}
                    onChange={
                        value =>
                            set(
                                'budget_tier',
                                value,
                            )
                    }
                />


                <SelectField
                    label="Pricing Model *"
                    value={
                        form.pricing_model
                    }
                    options={[
                        [
                            'per_room',
                            'Per Room',
                        ],
                        [
                            'per_person',
                            'Per Person',
                        ],
                    ]}
                    onChange={
                        value =>
                            set(
                                'pricing_model',
                                value,
                            )
                    }
                />


                <NumberField
                    label="Base Price *"
                    value={
                        form.base_price
                    }
                    required
                    onChange={
                        value =>
                            set(
                                'base_price',
                                value,
                            )
                    }
                />


                <NumberField
                    label="Maximum Capacity *"
                    value={
                        form.max_total_capacity
                    }
                    required
                    step="1"
                    onChange={
                        value =>
                            set(
                                'max_total_capacity',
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
                        set(
                            'description',
                            value,
                        )
                }
            />


            <TextareaField
                label="Address *"
                value={
                    form.address
                }
                required
                onChange={
                    value =>
                        set(
                            'address',
                            value,
                        )
                }
            />


            <label className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">

                <input
                    type="checkbox"
                    checked={
                        Boolean(
                            form.is_wheelchair_accessible,
                        )
                    }
                    onChange={
                        event =>
                            set(
                                'is_wheelchair_accessible',
                                event.target.checked,
                            )
                    }
                    className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />

                <span className="text-sm font-bold text-slate-700">
                    Wheelchair Accessible
                </span>

            </label>


            <MapFields
                form={
                    form
                }
                set={
                    set
                }
            />


            <ListingImagesEditor
                title="Accommodation Images"
                max={5}
                existingImages={
                    existingImagesForEntity(
                        editingEntity,
                        'accommodations',
                    )
                }
                previews={
                    imagePreviews
                }
                onFiles={
                    files => {

                        clearImagePreviews();


                        const selected =
                            Array.from(
                                files
                                ??
                                [],
                            ).slice(
                                0,
                                5,
                            );


                        set(
                            'images',
                            selected,
                        );


                        setPreviewsFromFiles(
                            selected,
                        );
                    }
                }
            />

        </>
    );
}


/*
|--------------------------------------------------------------------------
| RESTAURANT FORM
|--------------------------------------------------------------------------
*/

function RestaurantFields({
    form,
    set,
    editingEntity,
    imagePreviews,
    setPreviewsFromFiles,
    clearImagePreviews,
}) {

    return (

        <>

            <SectionHeading
                title="Restaurant / Cafe Details"
            />


            <div className="grid gap-5 md:grid-cols-2">

                <TextField
                    label="Restaurant / Cafe Name *"
                    value={form.restaurant_name}
                    required
                    onChange={value => set('restaurant_name', value)}
                />

                <SelectField
                    label="Category *"
                    value={form.restaurant_type}
                    options={[
                        ['restaurant', 'Restaurant'],
                        ['cafe', 'Cafe'],
                        ['local_eatery', 'Local Eatery'],
                        ['bakery', 'Bakery'],
                        ['street_food', 'Street Food'],
                    ]}
                    onChange={value => set('restaurant_type', value)}
                />

                <TextField
                    label="Cuisine"
                    value={form.cuisine}
                    onChange={value => set('cuisine', value)}
                />

                <SelectField
                    label="Budget Tier *"
                    value={form.budget_tier}
                    options={[
                        ['budget', 'Budget'],
                        ['mid_range', 'Mid Range'],
                        ['luxury', 'Luxury'],
                    ]}
                    onChange={value => set('budget_tier', value)}
                />

                <NumberField
                    label="Avg. Price Per Person (LKR) *"
                    value={form.avg_price_per_person}
                    required
                    onChange={value => set('avg_price_per_person', value)}
                />

                <TextField
                    label="Contact Number *"
                    value={form.contact_number}
                    required
                    onChange={value => set('contact_number', value)}
                />

                <TextField
                    label="WhatsApp Number"
                    value={form.whatsapp_number}
                    onChange={value => set('whatsapp_number', value)}
                />

                <TextField
                    label="Email"
                    type="email"
                    value={form.email}
                    onChange={value => set('email', value)}
                />

                <TextField
                    label="Opening Time"
                    type="time"
                    value={form.opening_time}
                    onChange={value => set('opening_time', value)}
                />

                <TextField
                    label="Closing Time"
                    type="time"
                    value={form.closing_time}
                    onChange={value => set('closing_time', value)}
                />

            </div>


            <TextareaField
                label="Description"
                value={form.description}
                onChange={value => set('description', value)}
            />


            <TextareaField
                label="Address *"
                value={form.address}
                required
                onChange={value => set('address', value)}
            />


            <div className="grid gap-3 sm:grid-cols-3">
                <label className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
                    <input
                        type="checkbox"
                        checked={Boolean(form.offers_takeaway)}
                        onChange={event => set('offers_takeaway', event.target.checked)}
                        className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm font-bold text-slate-700">Offers Takeaway</span>
                </label>

                <label className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
                    <input
                        type="checkbox"
                        checked={Boolean(form.is_vegetarian_friendly)}
                        onChange={event => set('is_vegetarian_friendly', event.target.checked)}
                        className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm font-bold text-slate-700">Vegetarian Friendly</span>
                </label>

                <label className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
                    <input
                        type="checkbox"
                        checked={Boolean(form.is_wheelchair_accessible)}
                        onChange={event => set('is_wheelchair_accessible', event.target.checked)}
                        className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm font-bold text-slate-700">Wheelchair Accessible</span>
                </label>
            </div>


            <MapFields form={form} set={set} />


            <ListingImagesEditor
                title="Restaurant / Cafe Images"
                max={5}
                existingImages={existingImagesForEntity(editingEntity, 'restaurants')}
                previews={imagePreviews}
                onFiles={files => {
                    clearImagePreviews();
                    const selected = Array.from(files ?? []).slice(0, 5);
                    set('images', selected);
                    setPreviewsFromFiles(selected);
                }}
            />

        </>
    );
}


/*
|--------------------------------------------------------------------------
| SHOP FORM
|--------------------------------------------------------------------------
*/

function ShopFields({
    form,
    set,
    editingEntity,
    imagePreviews,
    setPreviewsFromFiles,
    clearImagePreviews,
}) {

    return (

        <>

            <SectionHeading
                title="Shop Details"
            />


            <div className="grid gap-5 md:grid-cols-2">

                <TextField
                    label="Shop Name *"
                    value={
                        form.shop_name
                    }
                    required
                    onChange={
                        value =>
                            set(
                                'shop_name',
                                value,
                            )
                    }
                />


                <TextField
                    label="Contact Number *"
                    value={
                        form.contact_number
                    }
                    required
                    onChange={
                        value =>
                            set(
                                'contact_number',
                                value,
                            )
                    }
                />


                <TextField
                    label="WhatsApp Number"
                    value={
                        form.whatsapp_number
                    }
                    onChange={
                        value =>
                            set(
                                'whatsapp_number',
                                value,
                            )
                    }
                />

            </div>


            <TextareaField
                label="Address *"
                value={
                    form.address
                }
                required
                onChange={
                    value =>
                        set(
                            'address',
                            value,
                        )
                }
            />


            <MapFields
                form={
                    form
                }
                set={
                    set
                }
            />


            <ListingImagesEditor
                title="Store Image"
                single
                existingImages={
                    existingImagesForEntity(
                        editingEntity,
                        'shops',
                    )
                }
                previews={
                    imagePreviews
                }
                onFiles={
                    files => {

                        clearImagePreviews();


                        const selected =
                            Array.from(
                                files
                                ??
                                [],
                            ).slice(
                                0,
                                1,
                            );


                        set(
                            'store_image',
                            selected[0]
                            ??
                            null,
                        );


                        setPreviewsFromFiles(
                            selected,
                        );
                    }
                }
            />

        </>
    );
}


/*
|--------------------------------------------------------------------------
| VEHICLE FORM
|--------------------------------------------------------------------------
*/

function VehicleFields({
    form,
    set,
    editingEntity,
    imagePreviews,
    setPreviewsFromFiles,
    clearImagePreviews,
}) {

    const perDay =
        form.pricing_model === 'per_day'
        ||
        form.pricing_model === 'both';


    const perKm =
        form.pricing_model === 'per_km'
        ||
        form.pricing_model === 'both';


    const togglePricing =
        type => {

            const day =
                type === 'day'
                    ? !perDay
                    : perDay;


            const km =
                type === 'km'
                    ? !perKm
                    : perKm;


            let pricingModel = '';


            if (
                day
                &&
                km
            ) {

                pricingModel =
                    'both';
            }
            else if (
                day
            ) {

                pricingModel =
                    'per_day';
            }
            else if (
                km
            ) {

                pricingModel =
                    'per_km';
            }


            set(
                'pricing_model',
                pricingModel,
            );


            if (
                !day
            ) {

                set(
                    'rate_per_day',
                    '',
                );
            }


            if (
                !km
            ) {

                set(
                    'rate_per_km',
                    '',
                );
            }
        };


    return (

        <>

            <SectionHeading
                title="Vehicle Details"
            />


            <div className="grid gap-5 md:grid-cols-2">

                <TextField
                    label="Make / Model *"
                    value={
                        form.vehicle_make_model
                    }
                    required
                    onChange={
                        value =>
                            set(
                                'vehicle_make_model',
                                value,
                            )
                    }
                />


                <TextField
                    label="Registration Number *"
                    value={
                        form.registration_number
                    }
                    required
                    onChange={
                        value =>
                            set(
                                'registration_number',
                                value,
                            )
                    }
                />


                <SelectField
                    label="Rental Type *"
                    value={
                        form.rental_type
                    }
                    options={[
                        [
                            'self_drive',
                            'Self Drive',
                        ],
                        [
                            'with_driver',
                            'With Driver',
                        ],
                    ]}
                    onChange={
                        value => {

                            set(
                                'rental_type',
                                value,
                            );


                            if (
                                value !== 'with_driver'
                            ) {

                                set(
                                    'driver_name',
                                    '',
                                );
                            }
                        }
                    }
                />


                {
                    form.rental_type === 'with_driver'
                    &&
                    (

                        <TextField
                            label="Driver Name"
                            value={
                                form.driver_name
                            }
                            onChange={
                                value =>
                                    set(
                                        'driver_name',
                                        value,
                                    )
                            }
                        />
                    )
                }


                <TextField
                    label="Contact Number *"
                    value={
                        form.contact_number
                    }
                    required
                    onChange={
                        value =>
                            set(
                                'contact_number',
                                value,
                            )
                    }
                />


                <TextField
                    label="WhatsApp Number"
                    value={
                        form.whatsapp_number
                    }
                    onChange={
                        value =>
                            set(
                                'whatsapp_number',
                                value,
                            )
                    }
                />


                <SelectField
                    label="Vehicle Type *"
                    value={
                        form.vehicle_type
                    }
                    options={[
                        [
                            'scooter',
                            'Scooter',
                        ],
                        [
                            'motorbike',
                            'Motorbike',
                        ],
                        [
                            'tuk_tuk',
                            'Tuk Tuk',
                        ],
                        [
                            'sedan_car',
                            'Sedan Car',
                        ],
                        [
                            'safari_jeep',
                            'Safari Jeep',
                        ],
                        [
                            'suv_4x4',
                            'SUV / 4x4',
                        ],
                        [
                            'passenger_van',
                            'Passenger Van',
                        ],
                        [
                            'mini_bus',
                            'Mini Bus',
                        ],
                    ]}
                    onChange={
                        value =>
                            set(
                                'vehicle_type',
                                value,
                            )
                    }
                />


                <SelectField
                    label="Terrain Capability *"
                    value={
                        form.terrain_capability
                    }
                    options={[
                        [
                            'standard_road',
                            'Standard Road',
                        ],
                        [
                            'off_road_4x4',
                            'Off-road / 4x4',
                        ],
                    ]}
                    onChange={
                        value =>
                            set(
                                'terrain_capability',
                                value,
                            )
                    }
                />


                <NumberField
                    label="Passenger Capacity *"
                    value={
                        form.passenger_capacity
                    }
                    required
                    step="1"
                    onChange={
                        value =>
                            set(
                                'passenger_capacity',
                                value,
                            )
                    }
                />

            </div>


            {/* PRICING */}

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">

                <p className="text-sm font-black text-slate-700">
                    Pricing Options *
                </p>


                <div className="mt-3 grid gap-3 sm:grid-cols-2">

                    <label className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4">

                        <input
                            type="checkbox"
                            checked={
                                perDay
                            }
                            onChange={
                                () =>
                                    togglePricing(
                                        'day',
                                    )
                            }
                            className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                        />

                        <span className="font-bold text-slate-700">
                            Per Day
                        </span>

                    </label>


                    <label className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4">

                        <input
                            type="checkbox"
                            checked={
                                perKm
                            }
                            onChange={
                                () =>
                                    togglePricing(
                                        'km',
                                    )
                            }
                            className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                        />

                        <span className="font-bold text-slate-700">
                            Per Kilometre
                        </span>

                    </label>

                </div>


                <div className="mt-5 grid gap-5 md:grid-cols-2">

                    {
                        perDay
                        &&
                        (

                            <NumberField
                                label="Rate Per Day *"
                                value={
                                    form.rate_per_day
                                }
                                required
                                onChange={
                                    value =>
                                        set(
                                            'rate_per_day',
                                            value,
                                        )
                                }
                            />
                        )
                    }


                    {
                        perKm
                        &&
                        (

                            <NumberField
                                label="Rate Per Km *"
                                value={
                                    form.rate_per_km
                                }
                                required
                                onChange={
                                    value =>
                                        set(
                                            'rate_per_km',
                                            value,
                                        )
                                }
                            />
                        )
                    }

                </div>

            </div>


            <MapFields
                form={
                    form
                }
                set={
                    set
                }
                labelField="location_label"
            />


            <ListingImagesEditor
                title="Vehicle Images"
                max={4}
                existingImages={
                    existingImagesForEntity(
                        editingEntity,
                        'vehicles',
                    )
                }
                previews={
                    imagePreviews
                }
                onFiles={
                    files => {

                        clearImagePreviews();


                        const selected =
                            Array.from(
                                files
                                ??
                                [],
                            ).slice(
                                0,
                                4,
                            );


                        set(
                            'images',
                            selected,
                        );


                        setPreviewsFromFiles(
                            selected,
                        );
                    }
                }
            />

        </>
    );
}


/*
|--------------------------------------------------------------------------
| LOCATION MAP
|--------------------------------------------------------------------------
*/

function MapFields({
    form,
    set,
    labelField = null,
}) {

    return (

        <div className="rounded-2xl border border-slate-200 bg-white p-5">

            <h3 className="font-black text-slate-900">
                Location
            </h3>


            <p className="mt-1 text-sm text-slate-500">
                Search or select the listing location on the map.
            </p>


            <div className="mt-4">

                <LocationMapPicker
                    latitude={
                        form.latitude
                        ||
                        null
                    }
                    longitude={
                        form.longitude
                        ||
                        null
                    }
                    locationLabel={
                        labelField
                            ? form[labelField]
                            : form.address
                    }
                    onChange={
                        location => {

                            set(
                                'latitude',
                                location.latitude,
                            );

                            set(
                                'longitude',
                                location.longitude,
                            );


                            if (
                                labelField
                                &&
                                location.locationLabel
                            ) {

                                set(
                                    labelField,
                                    location.locationLabel,
                                );
                            }
                        }
                    }
                />

            </div>


            {
                labelField
                &&
                (

                    <div className="mt-5">

                        <TextField
                            label="Location Label"
                            value={
                                form[labelField]
                            }
                            onChange={
                                value =>
                                    set(
                                        labelField,
                                        value,
                                    )
                            }
                        />

                    </div>
                )
            }


            <div className="mt-5 grid gap-5 sm:grid-cols-2">

                <InfoBox
                    label="Latitude"
                    value={
                        form.latitude
                    }
                />

                <InfoBox
                    label="Longitude"
                    value={
                        form.longitude
                    }
                />

            </div>

        </div>
    );
}


/*
|--------------------------------------------------------------------------
| IMAGE EDITOR
|--------------------------------------------------------------------------
*/

function ListingImagesEditor({
    title,
    existingImages = [],
    previews = [],
    onFiles,
    single = false,
    max = 1,
}) {

    return (

        <div className="rounded-2xl border border-slate-200 bg-white p-5">

            <div className="flex items-start gap-3">

                <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">

                    <Camera
                        size={19}
                    />

                </div>


                <div>

                    <h3 className="font-black text-slate-900">
                        {
                            title
                        }
                    </h3>

                    <p className="mt-1 text-sm leading-6 text-slate-500">
                        {
                            existingImages.length > 0
                                ? (
                                    single
                                        ? 'The current image is shown below. Select a new image only if you want to replace it.'
                                        : 'Current images are shown below. Selecting new images will replace the existing image set.'
                                )
                                : (
                                    single
                                        ? 'Select an image for this listing.'
                                        : `Select up to ${max} images.`
                                )
                        }
                    </p>

                </div>

            </div>


            {/* CURRENT IMAGES */}

            {
                existingImages.length > 0
                &&
                (

                    <div className="mt-5">

                        <p className="mb-3 text-xs font-black uppercase tracking-wide text-slate-400">
                            Current {
                                single
                                    ? 'Image'
                                    : 'Images'
                            }
                        </p>


                        <div
                            className={
                                single
                                    ? 'max-w-sm'
                                    : 'grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4'
                            }
                        >

                            {
                                existingImages.map(
                                    (
                                        image,
                                        index,
                                    ) => (

                                        <img
                                            key={
                                                image.id
                                                ??
                                                `${image.url}-${index}`
                                            }
                                            src={
                                                image.url
                                            }
                                            alt={`Current ${index + 1}`}
                                            className="h-40 w-full rounded-xl border border-slate-200 object-cover"
                                        />
                                    )
                                )
                            }

                        </div>

                    </div>
                )
            }


            {/* NEW PREVIEWS */}

            {
                previews.length > 0
                &&
                (

                    <div className="mt-5">

                        <p className="mb-3 text-xs font-black uppercase tracking-wide text-blue-600">
                            New {
                                single
                                    ? 'Image'
                                    : 'Images'
                            } Preview
                        </p>


                        <div
                            className={
                                single
                                    ? 'max-w-sm'
                                    : 'grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4'
                            }
                        >

                            {
                                previews.map(
                                    (
                                        preview,
                                        index,
                                    ) => (

                                        <img
                                            key={
                                                preview
                                            }
                                            src={
                                                preview
                                            }
                                            alt={`New preview ${index + 1}`}
                                            className="h-40 w-full rounded-xl border border-blue-200 object-cover"
                                        />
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
                    existingImages.length > 0
                        ? (
                            single
                                ? 'Replace Image'
                                : 'Replace Images'
                        )
                        : (
                            single
                                ? 'Select Image'
                                : 'Select Images'
                        )
                }


                <input
                    type="file"
                    hidden
                    accept="image/jpeg,image/png,image/jpg,image/webp"
                    multiple={
                        !single
                    }
                    onChange={
                        event =>
                            onFiles(
                                event.target.files,
                            )
                    }
                />

            </label>

        </div>
    );
}


/*
|--------------------------------------------------------------------------
| VIEW LISTING
|--------------------------------------------------------------------------
*/

function ListingDetails({
    type,
    entity,
    deleting,
    onEdit,
    onDelete,
}) {

    const images =
        existingImagesForEntity(
            entity,
            type,
        );


    return (

        <div className="space-y-7">


            {/* IMAGES */}

            <ListingImageGallery
                images={
                    images
                }
                title={
                    listingDisplayName(
                        entity,
                        type,
                    )
                }
            />


            {/* PROVIDER */}

            <DetailSection
                title="Provider"
            >

                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

                    <Info
                        label="Business Profile"
                        value={
                            entity.business_profile?.display_name
                        }
                        preserveCase
                    />

                    <Info
                        label="Account Owner"
                        value={
                            entity.business_profile?.user?.name
                        }
                        preserveCase
                    />

                    <Info
                        label="Owner Email"
                        value={
                            entity.business_profile?.user?.email
                        }
                        preserveCase
                    />

                </div>

            </DetailSection>


            {
                type === 'guides'
                &&
                (

                    <GuideDetails
                        entity={
                            entity
                        }
                    />
                )
            }


            {
                type === 'accommodations'
                &&
                (

                    <AccommodationDetails
                        entity={
                            entity
                        }
                    />
                )
            }


            {
                type === 'restaurants'
                &&
                (

                    <RestaurantDetails
                        entity={
                            entity
                        }
                    />
                )
            }


            {
                type === 'shops'
                &&
                (

                    <ShopDetails
                        entity={
                            entity
                        }
                    />
                )
            }


            {
                type === 'vehicles'
                &&
                (

                    <VehicleDetails
                        entity={
                            entity
                        }
                    />
                )
            }


            {/* RECORD INFO */}

            <DetailSection
                title="Record Information"
            >

                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

                    <Info
                        label="Listing ID"
                        value={
                            entity.id
                        }
                        preserveCase
                    />

                    {
                        entity.created_at
                        &&
                        (

                            <Info
                                label="Created"
                                value={
                                    formatDateTime(
                                        entity.created_at,
                                    )
                                }
                                preserveCase
                            />
                        )
                    }


                    {
                        entity.updated_at
                        &&
                        (

                            <Info
                                label="Last Updated"
                                value={
                                    formatDateTime(
                                        entity.updated_at,
                                    )
                                }
                                preserveCase
                            />
                        )
                    }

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
| GUIDE DETAILS
|--------------------------------------------------------------------------
*/

function GuideDetails({
    entity,
}) {

    return (

        <>

            <DetailSection
                title="Guide Details"
            >

                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

                    <Info
                        label="Specialty"
                        value={
                            entity.specialty
                        }
                        preserveCase
                    />

                    <Info
                        label="Contact Number"
                        value={
                            entity.contact_number
                        }
                        preserveCase
                    />

                    <Info
                        label="WhatsApp Number"
                        value={
                            entity.whatsapp_number
                        }
                        preserveCase
                    />

                    <Info
                        label="Daily Rate"
                        value={
                            money(
                                entity.daily_rate,
                            )
                        }
                        preserveCase
                    />

                    <Info
                        label="Experience"
                        value={
                            entity.experience_years !== null
                            &&
                            entity.experience_years !== undefined
                                ? `${entity.experience_years} years`
                                : null
                        }
                        preserveCase
                    />

                    <Info
                        label="Base Location"
                        value={
                            entity.location_label
                        }
                        preserveCase
                    />

                    <Info
                        label="Latitude"
                        value={
                            entity.latitude
                        }
                        preserveCase
                    />

                    <Info
                        label="Longitude"
                        value={
                            entity.longitude
                        }
                        preserveCase
                    />

                    <Info
                        label="Average Rating"
                        value={
                            ratingText(
                                entity,
                            )
                        }
                        preserveCase
                    />

                    <Info
                        label="Reviews"
                        value={
                            entity.reviews_count
                            ??
                            0
                        }
                        preserveCase
                    />

                </div>

            </DetailSection>


            <DetailSection
                title="Languages Spoken"
            >

                <TagList
                    values={
                        entity.languages_spoken
                    }
                />

            </DetailSection>


            <DetailSection
                title="Bio"
            >

                <LongText
                    value={
                        entity.bio
                    }
                />

            </DetailSection>


            <DetailSection
                title="Served Locations"
            >

                {
                    entity.locations?.length
                        ? (

                            <div className="flex flex-wrap gap-2">

                                {
                                    entity.locations.map(
                                        location => (

                                            <span
                                                key={
                                                    location.id
                                                }
                                                className="rounded-full bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-700"
                                            >
                                                {
                                                    location.name
                                                    ??
                                                    location.location_name
                                                    ??
                                                    `Location #${location.id}`
                                                }
                                            </span>
                                        )
                                    )
                                }

                            </div>
                        )
                        : (

                            <p className="text-sm text-slate-500">
                                No served locations assigned.
                            </p>
                        )
                }

            </DetailSection>

        </>
    );
}


/*
|--------------------------------------------------------------------------
| ACCOMMODATION DETAILS
|--------------------------------------------------------------------------
*/

function AccommodationDetails({
    entity,
}) {

    return (

        <>

            <DetailSection
                title="Accommodation Details"
            >

                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

                    <Info
                        label="Accommodation Name"
                        value={
                            entity.accommodation_name
                        }
                        preserveCase
                    />

                    <Info
                        label="Contact Number"
                        value={
                            entity.contact_number
                        }
                        preserveCase
                    />

                    <Info
                        label="WhatsApp Number"
                        value={
                            entity.whatsapp_number
                        }
                        preserveCase
                    />

                    <Info
                        label="Email"
                        value={
                            entity.email
                        }
                        preserveCase
                    />

                    <Info
                        label="Budget Tier"
                        value={
                            pretty(
                                entity.budget_tier,
                            )
                        }
                        preserveCase
                    />

                    <Info
                        label="Pricing Model"
                        value={
                            pretty(
                                entity.pricing_model,
                            )
                        }
                        preserveCase
                    />

                    <Info
                        label="Base Price"
                        value={
                            money(
                                entity.base_price,
                            )
                        }
                        preserveCase
                    />

                    <Info
                        label="Maximum Capacity"
                        value={
                            entity.max_total_capacity
                        }
                        preserveCase
                    />

                    <Info
                        label="Wheelchair Accessible"
                        value={
                            entity.is_wheelchair_accessible
                                ? 'Yes'
                                : 'No'
                        }
                        preserveCase
                    />

                    <Info
                        label="Average Rating"
                        value={
                            ratingText(
                                entity,
                            )
                        }
                        preserveCase
                    />

                    <Info
                        label="Reviews"
                        value={
                            entity.reviews_count
                            ??
                            0
                        }
                        preserveCase
                    />

                    <Info
                        label="Latitude"
                        value={
                            entity.latitude
                        }
                        preserveCase
                    />

                    <Info
                        label="Longitude"
                        value={
                            entity.longitude
                        }
                        preserveCase
                    />

                </div>

            </DetailSection>


            <DetailSection
                title="Address"
            >

                <LongText
                    value={
                        entity.address
                    }
                />

            </DetailSection>


            <DetailSection
                title="Description"
            >

                <LongText
                    value={
                        entity.description
                    }
                />

            </DetailSection>

        </>
    );
}


/*
|--------------------------------------------------------------------------
| RESTAURANT DETAILS
|--------------------------------------------------------------------------
*/

function RestaurantDetails({
    entity,
}) {

    return (

        <>

            <DetailSection
                title="Restaurant / Cafe Details"
            >

                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

                    <Info label="Name" value={entity.restaurant_name} preserveCase />
                    <Info label="Category" value={pretty(entity.restaurant_type)} preserveCase />
                    <Info label="Cuisine" value={entity.cuisine} preserveCase />
                    <Info label="Budget Tier" value={pretty(entity.budget_tier)} preserveCase />
                    <Info label="Avg. Price / Person" value={money(entity.avg_price_per_person)} preserveCase />
                    <Info
                        label="Opening Hours"
                        value={
                            entity.opening_time && entity.closing_time
                                ? `${String(entity.opening_time).slice(0, 5)} – ${String(entity.closing_time).slice(0, 5)}`
                                : '—'
                        }
                        preserveCase
                    />
                    <Info label="Contact Number" value={entity.contact_number} preserveCase />
                    <Info label="WhatsApp Number" value={entity.whatsapp_number} preserveCase />
                    <Info label="Email" value={entity.email} preserveCase />
                    <Info label="Offers Takeaway" value={entity.offers_takeaway ? 'Yes' : 'No'} preserveCase />
                    <Info label="Vegetarian Friendly" value={entity.is_vegetarian_friendly ? 'Yes' : 'No'} preserveCase />
                    <Info label="Wheelchair Accessible" value={entity.is_wheelchair_accessible ? 'Yes' : 'No'} preserveCase />
                    <Info label="Average Rating" value={ratingText(entity)} preserveCase />
                    <Info label="Reviews" value={entity.reviews_count ?? 0} preserveCase />
                    <Info label="Latitude" value={entity.latitude} preserveCase />
                    <Info label="Longitude" value={entity.longitude} preserveCase />

                </div>

            </DetailSection>

            <DetailSection title="Address">
                <LongText value={entity.address} />
            </DetailSection>

            <DetailSection title="Description">
                <LongText value={entity.description} />
            </DetailSection>

            <DetailSection title="Menu & Prices">
                <RestaurantMenuManager
                    restaurantId={entity.id}
                    mode="admin"
                    initialItems={entity.menu_items ?? []}
                />
            </DetailSection>

        </>
    );
}


/*
|--------------------------------------------------------------------------
| SHOP DETAILS
|--------------------------------------------------------------------------
*/

function ShopDetails({
    entity,
}) {

    return (

        <>

            <DetailSection
                title="Shop Details"
            >

                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

                    <Info
                        label="Shop Name"
                        value={
                            entity.shop_name
                        }
                        preserveCase
                    />

                    <Info
                        label="Contact Number"
                        value={
                            entity.contact_number
                        }
                        preserveCase
                    />

                    <Info
                        label="WhatsApp Number"
                        value={
                            entity.whatsapp_number
                        }
                        preserveCase
                    />

                    <Info
                        label="Shop Items"
                        value={
                            entity.items_count
                            ??
                            entity.items?.length
                            ??
                            0
                        }
                        preserveCase
                    />

                    <Info
                        label="Latitude"
                        value={
                            entity.latitude
                        }
                        preserveCase
                    />

                    <Info
                        label="Longitude"
                        value={
                            entity.longitude
                        }
                        preserveCase
                    />

                </div>

            </DetailSection>


            <DetailSection
                title="Address"
            >

                <LongText
                    value={
                        entity.address
                    }
                />

            </DetailSection>


            {
                entity.items?.length > 0
                &&
                (

                    <DetailSection
                        title="Shop Items"
                    >

                        <div className="grid gap-3 md:grid-cols-2">

                            {
                                entity.items.map(
                                    item => (

                                        <div
                                            key={
                                                item.id
                                            }
                                            className="rounded-xl border border-slate-200 bg-slate-50 p-4"
                                        >

                                            <p className="font-bold text-slate-900">
                                                {
                                                    item.item_name
                                                }
                                            </p>

                                            <p className="mt-1 text-sm text-slate-500">
                                                {
                                                    pretty(
                                                        item.item_category,
                                                    )
                                                }
                                            </p>

                                            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-700">

                                                <span>
                                                    {
                                                        money(
                                                            item.rental_price_per_day,
                                                        )
                                                    } / day
                                                </span>

                                                <span>
                                                    Stock: {
                                                        item.stock_quantity
                                                        ??
                                                        0
                                                    }
                                                </span>

                                            </div>

                                        </div>
                                    )
                                )
                            }

                        </div>

                    </DetailSection>
                )
            }

        </>
    );
}


/*
|--------------------------------------------------------------------------
| VEHICLE DETAILS
|--------------------------------------------------------------------------
*/

function VehicleDetails({
    entity,
}) {

    return (

        <>

            <DetailSection
                title="Vehicle Details"
            >

                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

                    <Info
                        label="Make / Model"
                        value={
                            entity.vehicle_make_model
                        }
                        preserveCase
                    />

                    <Info
                        label="Registration Number"
                        value={
                            entity.registration_number
                        }
                        preserveCase
                    />

                    <Info
                        label="Vehicle Type"
                        value={
                            pretty(
                                entity.vehicle_type,
                            )
                        }
                        preserveCase
                    />

                    <Info
                        label="Rental Type"
                        value={
                            pretty(
                                entity.rental_type,
                            )
                        }
                        preserveCase
                    />

                    {
                        entity.rental_type === 'with_driver'
                        &&
                        (

                            <Info
                                label="Driver Name"
                                value={
                                    entity.driver_name
                                }
                                preserveCase
                            />
                        )
                    }

                    <Info
                        label="Contact Number"
                        value={
                            entity.contact_number
                        }
                        preserveCase
                    />

                    <Info
                        label="WhatsApp Number"
                        value={
                            entity.whatsapp_number
                        }
                        preserveCase
                    />

                    <Info
                        label="Terrain Capability"
                        value={
                            pretty(
                                entity.terrain_capability,
                            )
                        }
                        preserveCase
                    />

                    <Info
                        label="Passenger Capacity"
                        value={
                            entity.passenger_capacity
                        }
                        preserveCase
                    />

                    <Info
                        label="Pricing Model"
                        value={
                            pretty(
                                entity.pricing_model,
                            )
                        }
                        preserveCase
                    />

                    {
                        (
                            entity.pricing_model === 'per_day'
                            ||
                            entity.pricing_model === 'both'
                        )
                        &&
                        (

                            <Info
                                label="Rate Per Day"
                                value={
                                    money(
                                        entity.rate_per_day,
                                    )
                                }
                                preserveCase
                            />
                        )
                    }


                    {
                        (
                            entity.pricing_model === 'per_km'
                            ||
                            entity.pricing_model === 'both'
                        )
                        &&
                        (

                            <Info
                                label="Rate Per Km"
                                value={
                                    money(
                                        entity.rate_per_km,
                                    )
                                }
                                preserveCase
                            />
                        )
                    }

                    <Info
                        label="Base Location"
                        value={
                            entity.location_label
                        }
                        preserveCase
                    />

                    <Info
                        label="Latitude"
                        value={
                            entity.latitude
                        }
                        preserveCase
                    />

                    <Info
                        label="Longitude"
                        value={
                            entity.longitude
                        }
                        preserveCase
                    />

                    <Info
                        label="Average Rating"
                        value={
                            ratingText(
                                entity,
                            )
                        }
                        preserveCase
                    />

                    <Info
                        label="Reviews"
                        value={
                            entity.reviews_count
                            ??
                            0
                        }
                        preserveCase
                    />

                </div>

            </DetailSection>

        </>
    );
}


/*
|--------------------------------------------------------------------------
| IMAGE GALLERY
|--------------------------------------------------------------------------
*/

function ListingImageGallery({
    images,
    title,
}) {

    if (
        !images.length
    ) {

        return (

            <div className="flex min-h-48 items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50">

                <div className="text-center">

                    <Camera
                        size={30}
                        className="mx-auto text-slate-300"
                    />

                    <p className="mt-2 text-sm font-semibold text-slate-500">
                        No listing images available.
                    </p>

                </div>

            </div>
        );
    }


    if (
        images.length === 1
    ) {

        return (

            <section>

                <h3 className="mb-3 font-black text-slate-900">
                    Images
                </h3>


                <img
                    src={
                        images[0].url
                    }
                    alt={
                        title
                    }
                    className="h-80 w-full rounded-2xl border border-slate-200 object-cover"
                />

            </section>
        );
    }


    return (

        <section>

            <h3 className="mb-3 font-black text-slate-900">
                Images
            </h3>


            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">

                {
                    images.map(
                        (
                            image,
                            index,
                        ) => (

                            <img
                                key={
                                    image.id
                                    ??
                                    index
                                }
                                src={
                                    image.url
                                }
                                alt={`${title} ${index + 1}`}
                                className={
                                    index === 0
                                        ? 'h-64 w-full rounded-2xl border border-slate-200 object-cover sm:col-span-2 lg:col-span-2'
                                        : 'h-48 w-full rounded-2xl border border-slate-200 object-cover'
                                }
                            />
                        )
                    )
                }

            </div>

        </section>
    );
}


/*
|--------------------------------------------------------------------------
| FORM INITIAL DATA
|--------------------------------------------------------------------------
*/

function initialForm(
    type,
) {

    const common = {

        business_profile_id:
            '',

        latitude:
            '',

        longitude:
            '',
    };


    if (
        type === 'guides'
    ) {

        return {

            ...common,

            contact_number:
                '',

            whatsapp_number:
                '',

            bio:
                '',

            specialty:
                '',

            languages_spoken:
                [],

            location_ids:
                [],

            daily_rate:
                '',

            experience_years:
                '',

            location_label:
                '',

            profile_picture:
                null,
        };
    }


    if (
        type === 'accommodations'
    ) {

        return {

            ...common,

            accommodation_name:
                '',

            description:
                '',

            address:
                '',

            contact_number:
                '',

            whatsapp_number:
                '',

            email:
                '',

            budget_tier:
                'budget',

            pricing_model:
                'per_room',

            base_price:
                '',

            max_total_capacity:
                '',

            is_wheelchair_accessible:
                false,

            images:
                [],
        };
    }


    if (
        type === 'restaurants'
    ) {

        return {

            ...common,

            restaurant_name:
                '',

            description:
                '',

            address:
                '',

            contact_number:
                '',

            whatsapp_number:
                '',

            email:
                '',

            restaurant_type:
                'restaurant',

            cuisine:
                '',

            budget_tier:
                'mid_range',

            avg_price_per_person:
                '',

            opening_time:
                '08:00',

            closing_time:
                '22:00',

            offers_takeaway:
                true,

            is_vegetarian_friendly:
                true,

            is_wheelchair_accessible:
                false,

            images:
                [],
        };
    }


    if (
        type === 'shops'
    ) {

        return {

            ...common,

            shop_name:
                '',

            address:
                '',

            contact_number:
                '',

            whatsapp_number:
                '',

            store_image:
                null,
        };
    }


    return {

        ...common,

        vehicle_make_model:
            '',

        registration_number:
            '',

        rental_type:
            'self_drive',

        driver_name:
            '',

        contact_number:
            '',

        whatsapp_number:
            '',

        vehicle_type:
            'sedan_car',

        terrain_capability:
            'standard_road',

        pricing_model:
            '',

        rate_per_day:
            '',

        rate_per_km:
            '',

        passenger_capacity:
            '',

        location_label:
            '',

        images:
            [],
    };
}


/*
|--------------------------------------------------------------------------
| FORM FROM EXISTING ENTITY
|--------------------------------------------------------------------------
*/

function formFromEntity(
    type,
    entity,
) {

    const common = {

        latitude:
            entity.latitude
            ??
            '',

        longitude:
            entity.longitude
            ??
            '',
    };


    if (
        type === 'guides'
    ) {

        return {

            ...common,

            contact_number:
                entity.contact_number
                ??
                '',

            whatsapp_number:
                entity.whatsapp_number
                ??
                '',

            bio:
                entity.bio
                ??
                '',

            specialty:
                entity.specialty
                ??
                '',

            languages_spoken:
                Array.isArray(
                    entity.languages_spoken,
                )
                    ? entity.languages_spoken
                    : [],

            location_ids:
                Array.isArray(
                    entity.locations,
                )
                    ? entity.locations.map(
                        location =>
                            location.id,
                    )
                    : [],

            daily_rate:
                entity.daily_rate
                ??
                '',

            experience_years:
                entity.experience_years
                ??
                '',

            location_label:
                entity.location_label
                ??
                '',

            profile_picture:
                null,
        };
    }


    if (
        type === 'accommodations'
    ) {

        return {

            ...common,

            accommodation_name:
                entity.accommodation_name
                ??
                '',

            description:
                entity.description
                ??
                '',

            address:
                entity.address
                ??
                '',

            contact_number:
                entity.contact_number
                ??
                '',

            whatsapp_number:
                entity.whatsapp_number
                ??
                '',

            email:
                entity.email
                ??
                '',

            budget_tier:
                entity.budget_tier
                ??
                'budget',

            pricing_model:
                entity.pricing_model
                ??
                'per_room',

            base_price:
                entity.base_price
                ??
                '',

            max_total_capacity:
                entity.max_total_capacity
                ??
                '',

            is_wheelchair_accessible:
                Boolean(
                    entity.is_wheelchair_accessible,
                ),

            images:
                [],
        };
    }


    if (
        type === 'restaurants'
    ) {

        return {

            ...common,

            restaurant_name:
                entity.restaurant_name
                ??
                '',

            description:
                entity.description
                ??
                '',

            address:
                entity.address
                ??
                '',

            contact_number:
                entity.contact_number
                ??
                '',

            whatsapp_number:
                entity.whatsapp_number
                ??
                '',

            email:
                entity.email
                ??
                '',

            restaurant_type:
                entity.restaurant_type
                ??
                'restaurant',

            cuisine:
                entity.cuisine
                ??
                '',

            budget_tier:
                entity.budget_tier
                ??
                'mid_range',

            avg_price_per_person:
                entity.avg_price_per_person
                ??
                '',

            opening_time:
                entity.opening_time
                    ? String(entity.opening_time).slice(0, 5)
                    : '',

            closing_time:
                entity.closing_time
                    ? String(entity.closing_time).slice(0, 5)
                    : '',

            offers_takeaway:
                Boolean(
                    entity.offers_takeaway,
                ),

            is_vegetarian_friendly:
                Boolean(
                    entity.is_vegetarian_friendly,
                ),

            is_wheelchair_accessible:
                Boolean(
                    entity.is_wheelchair_accessible,
                ),

            images:
                [],
        };
    }


    if (
        type === 'shops'
    ) {

        return {

            ...common,

            shop_name:
                entity.shop_name
                ??
                '',

            address:
                entity.address
                ??
                '',

            contact_number:
                entity.contact_number
                ??
                '',

            whatsapp_number:
                entity.whatsapp_number
                ??
                '',

            store_image:
                null,
        };
    }


    return {

        ...common,

        vehicle_make_model:
            entity.vehicle_make_model
            ??
            '',

        registration_number:
            entity.registration_number
            ??
            '',

        rental_type:
            entity.rental_type
            ??
            'self_drive',

        driver_name:
            entity.driver_name
            ??
            '',

        contact_number:
            entity.contact_number
            ??
            '',

        whatsapp_number:
            entity.whatsapp_number
            ??
            '',

        vehicle_type:
            entity.vehicle_type
            ??
            'sedan_car',

        terrain_capability:
            entity.terrain_capability
            ??
            'standard_road',

        pricing_model:
            entity.pricing_model
            ??
            '',

        rate_per_day:
            entity.rate_per_day
            ??
            '',

        rate_per_km:
            entity.rate_per_km
            ??
            '',

        passenger_capacity:
            entity.passenger_capacity
            ??
            '',

        location_label:
            entity.location_label
            ??
            '',

        images:
            [],
    };
}


/*
|--------------------------------------------------------------------------
| BUILD FORM DATA
|--------------------------------------------------------------------------
*/

function buildFormData(
    type,
    form,
    editing,
) {

    const data =
        new FormData();


    if (
        !editing
    ) {

        data.append(
            'business_profile_id',
            form.business_profile_id,
        );
    }


    Object.entries(
        form,
    ).forEach(
        ([
            key,
            value,
        ]) => {

            if (
                key === 'business_profile_id'
            ) {

                return;
            }


            if (
                key === 'languages_spoken'
            ) {

                value.forEach(
                    (
                        language,
                        index,
                    ) => {

                        data.append(
                            `languages_spoken[${index}]`,
                            language,
                        );
                    },
                );

                return;
            }


            if (
                key === 'location_ids'
            ) {

                value.forEach(
                    (
                        locationId,
                        index,
                    ) => {

                        data.append(
                            `location_ids[${index}]`,
                            locationId,
                        );
                    },
                );

                return;
            }


            if (
                key === 'images'
            ) {

                value.forEach(
                    image => {

                        data.append(
                            'images[]',
                            image,
                        );
                    },
                );

                return;
            }


            if (
                value instanceof File
            ) {

                data.append(
                    key,
                    value,
                );

                return;
            }


            if (
                typeof value === 'boolean'
            ) {

                data.append(
                    key,
                    value
                        ? '1'
                        : '0',
                );

                return;
            }


            if (
                value !== null
                &&
                value !== undefined
            ) {

                data.append(
                    key,
                    value,
                );
            }
        },
    );


    return data;
}


/*
|--------------------------------------------------------------------------
| CLIENT VALIDATION
|--------------------------------------------------------------------------
*/

function validateClientForm(
    type,
    form,
) {

    if (
        !form.latitude
        ||
        !form.longitude
    ) {

        throw new Error(
            'Select a location on the map.',
        );
    }


    if (
        type === 'guides'
        &&
        (
            !Array.isArray(
                form.languages_spoken,
            )
            ||
            form.languages_spoken.length === 0
        )
    ) {

        throw new Error(
            'Select at least one language spoken by the guide.',
        );
    }


    if (
        type === 'vehicles'
        &&
        !form.pricing_model
    ) {

        throw new Error(
            'Select at least one pricing option.',
        );
    }


    if (
        type === 'vehicles'
        &&
        (
            form.pricing_model === 'per_day'
            ||
            form.pricing_model === 'both'
        )
        &&
        form.rate_per_day === ''
    ) {

        throw new Error(
            'Enter the rate per day.',
        );
    }


    if (
        type === 'vehicles'
        &&
        (
            form.pricing_model === 'per_km'
            ||
            form.pricing_model === 'both'
        )
        &&
        form.rate_per_km === ''
    ) {

        throw new Error(
            'Enter the rate per kilometre.',
        );
    }
}


/*
|--------------------------------------------------------------------------
| GUIDE SERVED LOCATIONS
|--------------------------------------------------------------------------
*/

function GuideLocationSelector({
    locations,
    selectedIds,
    loading,
    onChange,
}) {

    const [
        search,
        setSearch,
    ] =
        useState('');


    const normalizedSelected =
        selectedIds.map(
            id =>
                Number(
                    id,
                ),
        );


    const filteredLocations =
        locations.filter(
            location => {

                const name =
                    location.name
                    ??
                    location.location_name
                    ??
                    '';


                const province =
                    location.province
                    ??
                    '';


                const query =
                    search
                        .trim()
                        .toLowerCase();


                if (
                    !query
                ) {

                    return true;
                }


                return (
                    name
                        .toLowerCase()
                        .includes(
                            query,
                        )
                    ||
                    province
                        .toLowerCase()
                        .includes(
                            query,
                        )
                );
            },
        );


    const toggle =
        locationId => {

            const id =
                Number(
                    locationId,
                );


            const selected =
                normalizedSelected.includes(
                    id,
                );


            onChange(
                selected
                    ? normalizedSelected.filter(
                        selectedId =>
                            selectedId !== id,
                    )
                    : [
                        ...normalizedSelected,
                        id,
                    ],
            );
        };


    return (

        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">

            <div>

                <h3 className="font-black text-slate-900">
                    Served Locations
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                    Select the destinations where this guide provides services.
                </p>

            </div>


            <div className="mt-4 flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3">

                <Search
                    size={17}
                    className="shrink-0 text-slate-400"
                />

                <input
                    type="text"
                    value={
                        search
                    }
                    onChange={
                        event =>
                            setSearch(
                                event.target.value,
                            )
                    }
                    placeholder="Search locations..."
                    className="w-full border-0 bg-transparent py-3 text-sm focus:ring-0"
                />

            </div>


            {
                normalizedSelected.length > 0
                &&
                (

                    <p className="mt-3 text-xs font-bold text-blue-600">
                        {
                            normalizedSelected.length
                        } location{
                            normalizedSelected.length === 1
                                ? ''
                                : 's'
                        } selected
                    </p>
                )
            }


            {
                loading
                    ? (

                        <div className="flex items-center justify-center py-10">

                            <Loader2
                                size={24}
                                className="animate-spin text-blue-600"
                            />

                        </div>
                    )
                    : filteredLocations.length > 0
                        ? (

                            <div className="mt-4 max-h-72 overflow-y-auto pr-1">

                                <div className="flex flex-wrap gap-2">

                                    {
                                        filteredLocations.map(
                                            location => {

                                                const selected =
                                                    normalizedSelected.includes(
                                                        Number(
                                                            location.id,
                                                        ),
                                                    );


                                                const name =
                                                    location.name
                                                    ??
                                                    location.location_name
                                                    ??
                                                    `Location #${location.id}`;


                                                return (

                                                    <button
                                                        key={
                                                            location.id
                                                        }
                                                        type="button"
                                                        onClick={
                                                            () =>
                                                                toggle(
                                                                    location.id,
                                                                )
                                                        }
                                                        className={
                                                            `rounded-full border px-3 py-2 text-sm font-semibold transition ${
                                                                selected
                                                                    ? 'border-blue-600 bg-blue-50 text-blue-700'
                                                                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                                                            }`
                                                        }
                                                    >

                                                        {
                                                            name
                                                        }


                                                        {
                                                            location.province
                                                            &&
                                                            (

                                                                <span className="ml-1 text-xs opacity-70">
                                                                    · {
                                                                        location.province
                                                                    }
                                                                </span>
                                                            )
                                                        }

                                                    </button>
                                                );
                                            }
                                        )
                                    }

                                </div>

                            </div>
                        )
                        : (

                            <div className="mt-4 rounded-xl border border-dashed border-slate-300 bg-white p-5 text-center text-sm text-slate-500">
                                No locations found.
                            </div>
                        )
            }

        </div>
    );
}


/*
|--------------------------------------------------------------------------
| EXISTING IMAGES
|--------------------------------------------------------------------------
*/

function existingImagesForEntity(
    entity,
    type,
) {

    if (
        !entity
    ) {

        return [];
    }


    if (
        Array.isArray(
            entity.images,
        )
        &&
        entity.images.length > 0
    ) {

        return entity.images
            .map(
                image => ({

                    id:
                        image.id,

                    url:
                        image.image_url
                        ??
                        image.url
                        ??
                        image.path,
                }),
            )
            .filter(
                image =>
                    Boolean(
                        image.url,
                    ),
            );
    }


    /*
    | Fallbacks in case an endpoint exposes a direct URL
    | instead of the image relation.
    */

    if (
        type === 'guides'
    ) {

        const url =
            entity.profile_picture_url
            ??
            null;


        return url
            ? [
                {
                    id:
                        'guide-profile',

                    url,
                },
            ]
            : [];
    }


    if (
        type === 'shops'
    ) {

        const url =
            entity.store_image_url
            ??
            null;


        return url
            ? [
                {
                    id:
                        'shop-image',

                    url,
                },
            ]
            : [];
    }


    return [];
}


/*
|--------------------------------------------------------------------------
| DISPLAY HELPERS
|--------------------------------------------------------------------------
*/

function listingDisplayName(
    entity,
    type,
) {

    if (
        type === 'guides'
    ) {

        return entity.business_profile?.display_name
            ??
            entity.specialty
            ??
            'Guide';
    }


    if (
        type === 'accommodations'
    ) {

        return entity.accommodation_name
            ??
            'Accommodation';
    }


    if (
        type === 'restaurants'
    ) {

        return entity.restaurant_name
            ??
            'Restaurant';
    }


    if (
        type === 'shops'
    ) {

        return entity.shop_name
            ??
            'Shop';
    }


    if (
        type === 'vehicles'
    ) {

        return entity.vehicle_make_model
            ??
            'Vehicle';
    }


    return 'Listing';
}


function pretty(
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


    return String(
        value,
    )
        .replaceAll(
            '_',
            ' ',
        )
        .replace(
            /\b\w/g,
            letter =>
                letter.toUpperCase(),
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
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        },
    )}`;
}


function ratingText(
    entity,
) {

    const rating =
        entity.reviews_avg_rating
        ??
        entity.average_rating
        ??
        entity.rating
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


    if (
        Number.isNaN(
            date.getTime(),
        )
    ) {

        return value;
    }


    return date.toLocaleString();
}


/*
|--------------------------------------------------------------------------
| SMALL FORM COMPONENTS
|--------------------------------------------------------------------------
*/

function SectionHeading({
    title,
}) {

    return (

        <div className="border-b border-slate-100 pb-3">

            <h3 className="font-black text-slate-900">
                {
                    title
                }
            </h3>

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


function TextField({
    label,
    value,
    onChange,
    type = 'text',
    placeholder = '',
    required = false,
}) {

    return (

        <Field
            label={
                label
            }
        >

            <input
                type={
                    type
                }
                value={
                    value
                    ??
                    ''
                }
                required={
                    required
                }
                placeholder={
                    placeholder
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
                required={
                    required
                }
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


function TextareaField({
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

            <textarea
                rows={4}
                required={
                    required
                }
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


function SelectField({
    label,
    value,
    options,
    onChange,
}) {

    return (

        <Field
            label={
                label
            }
        >

            <select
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
            >

                {
                    options.map(
                        ([
                            optionValue,
                            optionLabel,
                        ]) => (

                            <option
                                key={
                                    optionValue
                                }
                                value={
                                    optionValue
                                }
                            >
                                {
                                    optionLabel
                                }
                            </option>
                        )
                    )
                }

            </select>

        </Field>
    );
}


/*
|--------------------------------------------------------------------------
| VIEW COMPONENTS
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


function Info({
    label,
    value,
    preserveCase = false,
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


            <p
                className={
                    `mt-1 break-words text-sm font-semibold leading-6 text-slate-700 ${
                        preserveCase
                            ? ''
                            : 'capitalize'
                    }`
                }
            >
                {
                    hasValue
                        ? value
                        : 'Not provided'
                }
            </p>

        </div>
    );
}


function InfoBox({
    label,
    value,
}) {

    return (

        <div className="rounded-xl bg-slate-50 p-4">

            <p className="text-xs font-black uppercase tracking-wide text-slate-400">
                {
                    label
                }
            </p>

            <p className="mt-1 break-all text-sm font-semibold text-slate-700">
                {
                    value
                    ||
                    'Not selected'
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


function TagList({
    values,
}) {

    if (
        !Array.isArray(
            values,
        )
        ||
        values.length === 0
    ) {

        return (

            <p className="text-sm text-slate-500">
                Not provided
            </p>
        );
    }


    return (

        <div className="flex flex-wrap gap-2">

            {
                values.map(
                    value => (

                        <span
                            key={
                                value
                            }
                            className="rounded-full bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-700"
                        >
                            {
                                value
                            }
                        </span>
                    )
                )
            }

        </div>
    );
}


/*
|--------------------------------------------------------------------------
| MESSAGE
|--------------------------------------------------------------------------
*/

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


            <span>
                {
                    text
                }
            </span>

        </div>
    );
}


/*
|--------------------------------------------------------------------------
| MODAL
|--------------------------------------------------------------------------
*/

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
                        aria-label="Close modal"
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