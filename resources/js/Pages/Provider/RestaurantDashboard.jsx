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
    Accessibility,
    ArrowLeft,
    BadgeCheck,
    UtensilsCrossed,
    Building2,
    Camera,
    CircleAlert,
    Edit3,
    Loader2,
    Mail,
    MapPin,
    Plus,
    Save,
    Trash2,
    Users,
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

import RestaurantMenuManager from '@/Components/Common/RestaurantMenuManager';


const emptyForm = {

    restaurant_name: '',

    description: '',

    address: '',

    contact_number: '',

    whatsapp_number: '',

    email: '',

    restaurant_type: 'restaurant',

    cuisine: '',

    budget_tier: 'mid_range',

    avg_price_per_person: '',

    opening_time: '08:00',

    closing_time: '22:00',

    offers_takeaway: true,

    is_vegetarian_friendly: true,

    is_wheelchair_accessible: false,

    latitude: '',

    longitude: '',

    images: [],
};


export default function RestaurantDashboard() {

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
                'restaurant_owner',
        );


    const [
        restaurants,
        setRestaurants,
    ] =
        useState([]);


    const [
        form,
        setForm,
    ] =
        useState(
            emptyForm,
        );


    const [
        editingRestaurant,
        setEditingRestaurant,
    ] =
        useState(null);


    const [
        showingForm,
        setShowingForm,
    ] =
        useState(false);


    const [
        loading,
        setLoading,
    ] =
        useState(true);


    const [
        saving,
        setSaving,
    ] =
        useState(false);


    const [
        deletingId,
        setDeletingId,
    ] =
        useState(null);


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


    const [
        imagePreviews,
        setImagePreviews,
    ] =
        useState([]);


    const isEditing =
        editingRestaurant
        !==
        null;


    /*
    |--------------------------------------------------------------------------
    | LOAD
    |--------------------------------------------------------------------------
    */

    const loadRestaurants =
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
                        .getRestaurants();


                setRestaurants(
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
                    'Unable to load your Restaurants.',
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

            loadRestaurants();

        },
        [],
    );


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
                    [field]: value,
                }),
            );
        };


    const resetForm =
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


            setForm({
                ...emptyForm,

                contact_number:
                    businessProfile?.contact_number
                    ??
                    '',

                whatsapp_number:
                    businessProfile?.whatsapp_number
                    ??
                    '',

                email:
                    businessProfile?.business_email
                    ??
                    '',
            });


            setEditingRestaurant(
                null,
            );

            setImagePreviews(
                [],
            );
        };


    const openCreate =
        () => {

            resetForm();

            setSuccess(
                null,
            );

            setError(
                null,
            );

            setShowingForm(
                true,
            );
        };


    const openEdit =
        restaurant => {

            setEditingRestaurant(
                restaurant,
            );


            setForm({
                restaurant_name:
                    restaurant.restaurant_name
                    ??
                    '',

                description:
                    restaurant.description
                    ??
                    '',

                address:
                    restaurant.address
                    ??
                    '',

                contact_number:
                    restaurant.contact_number
                    ??
                    '',

                whatsapp_number:
                    restaurant.whatsapp_number
                    ??
                    '',

                email:
                    restaurant.email
                    ??
                    '',

                restaurant_type:
                    restaurant.restaurant_type
                    ??
                    'restaurant',

                cuisine:
                    restaurant.cuisine
                    ??
                    '',

                budget_tier:
                    restaurant.budget_tier
                    ??
                    'mid_range',

                avg_price_per_person:
                    restaurant.avg_price_per_person
                    ??
                    '',

                opening_time:
                    restaurant.opening_time
                        ? String(restaurant.opening_time).slice(0, 5)
                        : '',

                closing_time:
                    restaurant.closing_time
                        ? String(restaurant.closing_time).slice(0, 5)
                        : '',

                offers_takeaway:
                    Boolean(
                        restaurant.offers_takeaway,
                    ),

                is_vegetarian_friendly:
                    Boolean(
                        restaurant.is_vegetarian_friendly,
                    ),

                is_wheelchair_accessible:
                    Boolean(
                        restaurant.is_wheelchair_accessible,
                    ),

                latitude:
                    restaurant.latitude
                    ??
                    '',

                longitude:
                    restaurant.longitude
                    ??
                    '',

                images:
                    [],
            });


            setImagePreviews(
                [],
            );

            setSuccess(
                null,
            );

            setError(
                null,
            );

            setShowingForm(
                true,
            );


            window.scrollTo({
                top: 0,
                behavior: 'smooth',
            });
        };


    const closeForm =
        () => {

            resetForm();

            setShowingForm(
                false,
            );

            setError(
                null,
            );
        };


    /*
    |--------------------------------------------------------------------------
    | IMAGES
    |--------------------------------------------------------------------------
    */

    const selectImages =
        event => {

            const files =
                Array.from(
                    event.target.files
                    ??
                    [],
                );


            if (
                files.length > 5
            ) {

                setError(
                    'You can upload a maximum of 5 images.',
                );

                return;
            }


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


            setForm(
                previous => ({
                    ...previous,
                    images: files,
                }),
            );


            setImagePreviews(
                files.map(
                    file =>
                        URL.createObjectURL(
                            file,
                        ),
                ),
            );


            setError(
                null,
            );
        };


    /*
    |--------------------------------------------------------------------------
    | SUBMIT
    |--------------------------------------------------------------------------
    */

    const buildFormData =
        () => {

            const formData =
                new FormData();


            formData.append(
                'restaurant_name',
                form.restaurant_name,
            );


            if (
                form.description
            ) {

                formData.append(
                    'description',
                    form.description,
                );
            }


            formData.append(
                'address',
                form.address,
            );


            formData.append(
                'contact_number',
                form.contact_number,
            );


            if (
                form.whatsapp_number
            ) {

                formData.append(
                    'whatsapp_number',
                    form.whatsapp_number,
                );
            }


            if (
                form.email
            ) {

                formData.append(
                    'email',
                    form.email,
                );
            }


            formData.append(
                'restaurant_type',
                form.restaurant_type,
            );

            if (form.cuisine.trim()) {
                formData.append(
                    'cuisine',
                    form.cuisine.trim(),
                );
            }

            formData.append(
                'budget_tier',
                form.budget_tier,
            );

            formData.append(
                'avg_price_per_person',
                form.avg_price_per_person,
            );

            if (form.opening_time) {
                formData.append(
                    'opening_time',
                    form.opening_time,
                );
            }

            if (form.closing_time) {
                formData.append(
                    'closing_time',
                    form.closing_time,
                );
            }

            formData.append(
                'offers_takeaway',
                form.offers_takeaway ? '1' : '0',
            );

            formData.append(
                'is_vegetarian_friendly',
                form.is_vegetarian_friendly ? '1' : '0',
            );

            formData.append(
                'is_wheelchair_accessible',
                form.is_wheelchair_accessible
                    ? '1'
                    : '0',
            );


            formData.append(
                'latitude',
                form.latitude,
            );


            formData.append(
                'longitude',
                form.longitude,
            );


            form.images.forEach(
                (
                    image,
                    index,
                ) => {

                    formData.append(
                        `images[${index}]`,
                        image,
                    );
                },
            );


            return formData;
        };


    const submit =
        async event => {

            event.preventDefault();


            setError(
                null,
            );

            setSuccess(
                null,
            );


            if (
                !form.latitude
                ||
                !form.longitude
            ) {

                setError(
                    'Select the Restaurant location on the map.',
                );

                return;
            }


            if (
                !isEditing
                &&
                form.images.length
                ===
                0
            ) {

                setError(
                    'Upload at least one Restaurant image.',
                );

                return;
            }


            try {

                setSaving(
                    true,
                );


                const payload =
                    buildFormData();


                const response =
                    isEditing
                        ? await providerApi
                            .updateRestaurant(
                                editingRestaurant.id,
                                payload,
                            )

                        : await providerApi
                            .createRestaurant(
                                payload,
                            );


                setSuccess(
                    response.data.message,
                );


                closeForm();

                await loadRestaurants();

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
                    'Unable to save Restaurant.',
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

    const deleteRestaurant =
        async restaurant => {

            const confirmed =
                await confirm({

                    title:
                        'Delete Restaurant?',

                    message:
                        `Delete "${restaurant.restaurant_name}"?\n\nThe Restaurant listing, its images and reviews will be deleted. Your Restaurant Owner role and BusinessProfile will remain active.`,

                    confirmText:
                        'Delete Restaurant',

                    variant:
                        'danger',
                });


            if (
                !confirmed
            ) {
                return;
            }


            try {

                setDeletingId(
                    restaurant.id,
                );

                setError(
                    null,
                );

                setSuccess(
                    null,
                );


                const response =
                    await providerApi
                        .deleteRestaurant(
                            restaurant.id,
                        );


                setSuccess(
                    response.data.message,
                );


                await loadRestaurants();

            }
            catch (
                requestError
            ) {

                setError(
                    requestError.response?.data?.message
                    ??
                    'Unable to delete Restaurant.',
                );

            }
            finally {

                setDeletingId(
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
                    title="Restaurant Management"
                />


                <div className="flex min-h-[65vh] items-center justify-center bg-slate-50">

                    <div className="text-center">

                        <Loader2
                            size={32}
                            className="mx-auto animate-spin text-blue-600"
                        />

                        <p className="mt-3 text-sm font-semibold text-slate-500">
                            Loading Restaurants...
                        </p>

                    </div>

                </div>

            </PublicLayout>
        );
    }


    /*
    |--------------------------------------------------------------------------
    | PAGE
    |--------------------------------------------------------------------------
    */

    return (

        <PublicLayout>

            <Head
                title="Restaurant Management"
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
                                Restaurant Provider
                            </p>

                            <h1 className="mt-1 text-3xl font-black text-slate-900">
                                Restaurant Management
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
                            !showingForm
                            &&
                            (

                                <button
                                    type="button"
                                    onClick={
                                        openCreate
                                    }
                                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700"
                                >

                                    <Plus
                                        size={18}
                                    />

                                    Add New Restaurant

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
                                    className="shrink-0"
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
                                    className="shrink-0"
                                />

                                {
                                    error
                                }

                            </div>
                        )
                    }


                    {/* CREATE / EDIT FORM */}

                    {
                        showingForm
                        &&
                        (

                            <form
                                onSubmit={
                                    submit
                                }
                                className="mt-8 space-y-6"
                            >

                                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">

                                    <div className="flex items-start justify-between gap-4">

                                        <div>

                                            <h2 className="text-xl font-black text-slate-900">
                                                {
                                                    isEditing
                                                        ? 'Edit Restaurant'
                                                        : 'Add New Restaurant'
                                                }
                                            </h2>

                                            <p className="mt-1 text-sm text-slate-500">
                                                Add the restaurant details travellers will see.
                                            </p>

                                        </div>


                                        <button
                                            type="button"
                                            onClick={
                                                closeForm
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
                                            label="Restaurant Name *"
                                        >

                                            <input
                                                type="text"
                                                value={
                                                    form.restaurant_name
                                                }
                                                onChange={
                                                    event =>
                                                        updateField(
                                                            'restaurant_name',
                                                            event.target.value,
                                                        )
                                                }
                                                className={inputClass}
                                                required
                                            />

                                        </Field>


                                        <Field
                                            label="Email"
                                        >

                                            <input
                                                type="email"
                                                value={
                                                    form.email
                                                }
                                                onChange={
                                                    event =>
                                                        updateField(
                                                            'email',
                                                            event.target.value,
                                                        )
                                                }
                                                className={inputClass}
                                            />

                                        </Field>


                                        <Field
                                            label="Contact Number *"
                                        >

                                            <input
                                                type="text"
                                                value={
                                                    form.contact_number
                                                }
                                                onChange={
                                                    event =>
                                                        updateField(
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
                                                    form.whatsapp_number
                                                }
                                                onChange={
                                                    event =>
                                                        updateField(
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
                                                        form.address
                                                    }
                                                    onChange={
                                                        event =>
                                                            updateField(
                                                                'address',
                                                                event.target.value,
                                                            )
                                                    }
                                                    className={inputClass}
                                                    placeholder="Enter the official Restaurant address"
                                                    required
                                                />

                                            </Field>

                                        </div>


                                        <Field
                                            label="Budget Tier *"
                                        >

                                            <select
                                                value={
                                                    form.budget_tier
                                                }
                                                onChange={
                                                    event =>
                                                        updateField(
                                                            'budget_tier',
                                                            event.target.value,
                                                        )
                                                }
                                                className={inputClass}
                                                required
                                            >

                                                <option value="budget">
                                                    Budget
                                                </option>

                                                <option value="mid_range">
                                                    Mid Range
                                                </option>

                                                <option value="luxury">
                                                    Luxury
                                                </option>

                                            </select>

                                        </Field>


                                        <Field
                                            label="Category *"
                                        >

                                            <select
                                                value={
                                                    form.restaurant_type
                                                }
                                                onChange={
                                                    event =>
                                                        updateField(
                                                            'restaurant_type',
                                                            event.target.value,
                                                        )
                                                }
                                                className={inputClass}
                                                required
                                            >

                                                <option value="restaurant">
                                                    Restaurant
                                                </option>

                                                <option value="cafe">
                                                    Cafe
                                                </option>

                                                <option value="local_eatery">
                                                    Local Eatery
                                                </option>

                                                <option value="bakery">
                                                    Bakery
                                                </option>

                                                <option value="street_food">
                                                    Street Food
                                                </option>

                                            </select>

                                        </Field>


                                        <Field
                                            label="Cuisine (e.g. Sri Lankan, Cafe, Seafood)"
                                        >

                                            <input
                                                type="text"
                                                value={
                                                    form.cuisine
                                                }
                                                onChange={
                                                    event =>
                                                        updateField(
                                                            'cuisine',
                                                            event.target.value,
                                                        )
                                                }
                                                className={inputClass}
                                                placeholder="Sri Lankan, Rice & Curry"
                                            />

                                        </Field>


                                        <Field
                                            label="Avg. Price Per Person (LKR) *"
                                        >

                                            <input
                                                type="number"
                                                min="0"
                                                step="0.01"
                                                value={
                                                    form.avg_price_per_person
                                                }
                                                onChange={
                                                    event =>
                                                        updateField(
                                                            'avg_price_per_person',
                                                            event.target.value,
                                                        )
                                                }
                                                className={inputClass}
                                                required
                                            />

                                        </Field>


                                        <Field
                                            label="Opening Time"
                                        >

                                            <input
                                                type="time"
                                                value={
                                                    form.opening_time
                                                }
                                                onChange={
                                                    event =>
                                                        updateField(
                                                            'opening_time',
                                                            event.target.value,
                                                        )
                                                }
                                                className={inputClass}
                                            />

                                        </Field>


                                        <Field
                                            label="Closing Time"
                                        >

                                            <input
                                                type="time"
                                                value={
                                                    form.closing_time
                                                }
                                                onChange={
                                                    event =>
                                                        updateField(
                                                            'closing_time',
                                                            event.target.value,
                                                        )
                                                }
                                                className={inputClass}
                                            />

                                        </Field>


                                        <div className="md:col-span-2 grid grid-cols-1 gap-3 sm:grid-cols-2">

                                            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
                                                <input
                                                    type="checkbox"
                                                    checked={form.offers_takeaway}
                                                    onChange={event => updateField('offers_takeaway', event.target.checked)}
                                                    className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                                                />
                                                <span className="font-bold text-slate-800">Offers Takeaway</span>
                                            </label>

                                            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
                                                <input
                                                    type="checkbox"
                                                    checked={form.is_vegetarian_friendly}
                                                    onChange={event => updateField('is_vegetarian_friendly', event.target.checked)}
                                                    className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                                                />
                                                <span className="font-bold text-slate-800">Vegetarian Friendly</span>
                                            </label>

                                        </div>


                                        <div className="md:col-span-2">

                                            <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">

                                                <input
                                                    type="checkbox"
                                                    checked={
                                                        form.is_wheelchair_accessible
                                                    }
                                                    onChange={
                                                        event =>
                                                            updateField(
                                                                'is_wheelchair_accessible',
                                                                event.target.checked,
                                                            )
                                                    }
                                                    className="mt-1 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                                                />


                                                <div>

                                                    <div className="flex items-center gap-2">

                                                        <Accessibility
                                                            size={18}
                                                            className="text-blue-600"
                                                        />

                                                        <p className="font-bold text-slate-800">
                                                            Wheelchair Accessible
                                                        </p>

                                                    </div>

                                                    <p className="mt-1 text-sm text-slate-500">
                                                        Enable this if the Restaurant provides wheelchair-accessible facilities.
                                                    </p>

                                                </div>

                                            </label>

                                        </div>


                                        <div className="md:col-span-2">

                                            <Field
                                                label="Description"
                                            >

                                                <textarea
                                                    rows={5}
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
                                                    placeholder="Describe the Restaurant, rooms, facilities and nearby attractions."
                                                />

                                            </Field>

                                        </div>

                                    </div>

                                </div>


                                {/* IMAGES */}

                                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">

                                    <div>

                                        <h2 className="font-black text-slate-900">
                                            Restaurant Images
                                        </h2>

                                        <p className="mt-1 text-sm text-slate-500">
                                            {
                                                isEditing
                                                    ? 'Uploading new images replaces the current Restaurant image collection.'
                                                    : 'Upload between 1 and 5 images. The first image becomes the primary image.'
                                            }
                                        </p>

                                    </div>


                                    {
                                        isEditing
                                        &&
                                        editingRestaurant?.images?.length > 0
                                        &&
                                        imagePreviews.length === 0
                                        &&
                                        (

                                            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">

                                                {
                                                    editingRestaurant.images.map(
                                                        image => (

                                                            <img
                                                                key={
                                                                    image.id
                                                                }
                                                                src={
                                                                    image.image_url
                                                                }
                                                                alt="Restaurant"
                                                                className="h-28 w-full rounded-xl object-cover"
                                                            />
                                                        )
                                                    )
                                                }

                                            </div>
                                        )
                                    }


                                    {
                                        imagePreviews.length > 0
                                        &&
                                        (

                                            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">

                                                {
                                                    imagePreviews.map(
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
                                                                alt={`Restaurant preview ${index + 1}`}
                                                                className="h-28 w-full rounded-xl object-cover"
                                                            />
                                                        )
                                                    )
                                                }

                                            </div>
                                        )
                                    }


                                    <label className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-50">

                                        <Camera
                                            size={17}
                                        />

                                        {
                                            isEditing
                                                ? 'Replace Images'
                                                : 'Choose Images'
                                        }


                                        <input
                                            type="file"
                                            multiple
                                            accept=".jpg,.jpeg,.png,.webp"
                                            className="hidden"
                                            onChange={
                                                selectImages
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
                                                Restaurant Location
                                            </h2>

                                            <p className="text-sm text-slate-500">
                                                Select the exact Restaurant location used by nearby-service discovery.
                                            </p>

                                        </div>

                                    </div>


                                    <div className="mt-5">

                                        <LocationMapPicker
                                            latitude={
                                                form.latitude
                                            }
                                            longitude={
                                                form.longitude
                                            }
                                            locationLabel={
                                                form.address
                                            }
                                            onChange={({
                                                latitude,
                                                longitude,
                                            }) => {

                                                setForm(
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


                                    <p className="mt-3 text-xs leading-5 text-slate-500">
                                        The map-derived location is only a positioning aid. ATHARAMAN keeps the official Restaurant address entered above as the human-readable Restaurant address.
                                    </p>

                                </div>


                                {/* ACTIONS */}

                                <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">

                                    <button
                                        type="button"
                                        onClick={
                                            closeForm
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
                                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-black text-white transition hover:bg-blue-700 disabled:opacity-50"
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
                                            saving
                                                ? 'Saving...'
                                                : isEditing
                                                    ? 'Save Changes'
                                                    : 'Create Restaurant'
                                        }

                                    </button>

                                </div>

                            </form>
                        )
                    }


                    {/* RESTAURANT LIST */}

                    {
                        !showingForm
                        &&
                        (

                            <div className="mt-8">

                                {
                                    restaurants.length
                                    ===
                                    0
                                        ? (

                                            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">

                                                <Building2
                                                    size={42}
                                                    className="mx-auto text-slate-300"
                                                />

                                                <h2 className="mt-4 text-lg font-black text-slate-800">
                                                    No Restaurants yet
                                                </h2>

                                                <p className="mt-2 text-sm text-slate-500">
                                                    Your Restaurant Owner role is active, but this BusinessProfile does not have any Restaurant listings yet.
                                                </p>


                                                <button
                                                    type="button"
                                                    onClick={
                                                        openCreate
                                                    }
                                                    className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-700"
                                                >

                                                    <Plus
                                                        size={17}
                                                    />

                                                    Add First Restaurant

                                                </button>

                                            </div>
                                        )
                                        : (

                                            <div className="grid items-stretch gap-6 lg:grid-cols-2">

                                                {
                                                    restaurants.map(
                                                        restaurant => (

                                                            <RestaurantCard
                                                                key={
                                                                    restaurant.id
                                                                }
                                                                restaurant={
                                                                    restaurant
                                                                }
                                                                deleting={
                                                                    deletingId
                                                                    ===
                                                                    restaurant.id
                                                                }
                                                                onEdit={
                                                                    () =>
                                                                        openEdit(
                                                                            restaurant,
                                                                        )
                                                                }
                                                                onDelete={
                                                                    () =>
                                                                        deleteRestaurant(
                                                                            restaurant,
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

                </div>

            </div>

        </PublicLayout>
    );
}


/*
|--------------------------------------------------------------------------
| Restaurant card
|--------------------------------------------------------------------------
*/

function RestaurantCard({
    restaurant,
    deleting,
    onEdit,
    onDelete,
}) {

    const primaryImage =
        useMemo(
            () =>
                restaurant.images?.find(
                    image =>
                        image.is_primary,
                )
                ??
                restaurant.images?.[0]
                ??
                null,
            [
                restaurant.images,
            ],
        );


    const [showMenu, setShowMenu] = useState(false);

    return (

        <div className="flex h-full min-h-[720px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

            <div className="h-64 shrink-0 overflow-hidden bg-slate-100">

                {
                    primaryImage
                        ? (

                            <img
                                src={
                                    primaryImage.image_url
                                }
                                alt={
                                    restaurant.restaurant_name
                                }
                                className="h-full w-full object-cover"
                            />
                        )
                        : (

                            <div className="flex h-full items-center justify-center text-slate-300">

                                <UtensilsCrossed
                                    size={54}
                                />

                            </div>
                        )
                }

            </div>


            <div className="flex flex-1 flex-col p-6">

                <div className="flex items-start justify-between gap-4">

                    <div>

                        <h2 className="text-xl font-black text-slate-900">
                            {restaurant.restaurant_name}
                        </h2>

                        <div className="mt-2 flex items-start gap-2 text-sm text-slate-500">

                            <MapPin
                                size={16}
                                className="mt-0.5 shrink-0 text-blue-600"
                            />

                            <span className="leading-6">
                                {restaurant.address}
                            </span>

                        </div>

                    </div>


                    <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-black capitalize text-blue-700">
                        {restaurant.budget_tier?.replaceAll('_', ' ')}
                    </span>

                </div>


                <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">

                    <Info
                        label="Contact Number"
                        value={restaurant.contact_number || 'Not provided'}
                    />

                    <Info
                        label="WhatsApp"
                        value={restaurant.whatsapp_number || 'Not provided'}
                    />

                    <Info
                        label="Email"
                        value={restaurant.email || 'Not provided'}
                    />

                    <Info
                        label="Category"
                        value={
                            restaurant.restaurant_type
                                ?.replaceAll('_', ' ')
                        }
                    />

                    <Info
                        label="Cuisine"
                        value={restaurant.cuisine || 'Not specified'}
                    />

                    <Info
                        label="Avg. Price / Person"
                        value={
                            `LKR ${Number(
                                restaurant.avg_price_per_person
                            ).toLocaleString()}`
                        }
                    />

                    <Info
                        label="Wheelchair Accessible"
                        value={
                            restaurant.is_wheelchair_accessible
                                ? 'Yes'
                                : 'No'
                        }
                    />

                    <Info
                        label="Rating"
                        value={
                            restaurant.reviews_avg_rating
                                ? `${Number(
                                    restaurant.reviews_avg_rating
                                ).toFixed(1)} / 5`
                                : 'No ratings yet'
                        }
                    />

                    <Info
                        label="Reviews"
                        value={
                            restaurant.reviews_count
                                ?? 0
                        }
                    />

                    <Info
                        label="Coordinates"
                        value={
                            restaurant.latitude && restaurant.longitude
                                ? `${Number(restaurant.latitude).toFixed(6)}, ${Number(restaurant.longitude).toFixed(6)}`
                                : 'Not available'
                        }
                    />

                </div>


                <div className="mt-6">

                    <p className="text-xs font-black uppercase tracking-wide text-slate-400">
                        Description
                    </p>

                    <div className="mt-2 max-h-32 overflow-y-auto rounded-lg bg-slate-50 p-3">

                        <p className="whitespace-pre-line text-sm leading-6 text-slate-600">
                            {restaurant.description || 'No description provided.'}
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

                    <button
                        type="button"
                        onClick={() => setShowMenu(prev => !prev)}
                        className="inline-flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm font-black text-amber-800 transition hover:bg-amber-100"
                    >
                        <UtensilsCrossed size={16} />
                        {showMenu ? 'Hide Menu' : `Manage Menu (${restaurant.menu_items_count ?? 0})`}
                    </button>

                </div>

                {showMenu && (
                    <RestaurantMenuManager
                        restaurantId={restaurant.id}
                        mode="vendor"
                    />
                )}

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
    icon: Icon = null,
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

            <div className="mt-1 flex items-center gap-2 text-sm font-semibold capitalize text-slate-700">

                {
                    Icon
                    &&
                    (
                        <Icon
                            size={15}
                            className="text-blue-600"
                        />
                    )
                }

                {
                    value
                }

            </div>

        </div>
    );
}


const inputClass =
    'block w-full rounded-xl border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500';