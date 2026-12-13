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
    BedDouble,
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


const emptyForm = {

    hotel_name: '',

    description: '',

    address: '',

    contact_number: '',

    whatsapp_number: '',

    email: '',

    budget_tier: 'mid_range',

    pricing_model: 'per_room',

    base_price: '',

    max_total_capacity: '',

    is_wheelchair_accessible: false,

    latitude: '',

    longitude: '',

    images: [],
};


export default function HotelDashboard() {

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
                'hotel_owner',
        );


    const [
        hotels,
        setHotels,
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
        editingHotel,
        setEditingHotel,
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
        editingHotel
        !==
        null;


    /*
    |--------------------------------------------------------------------------
    | LOAD
    |--------------------------------------------------------------------------
    */

    const loadHotels =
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
                        .getHotels();


                setHotels(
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
                    'Unable to load your Hotels.',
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

            loadHotels();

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


            setEditingHotel(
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
        hotel => {

            setEditingHotel(
                hotel,
            );


            setForm({
                hotel_name:
                    hotel.hotel_name
                    ??
                    '',

                description:
                    hotel.description
                    ??
                    '',

                address:
                    hotel.address
                    ??
                    '',

                contact_number:
                    hotel.contact_number
                    ??
                    '',

                whatsapp_number:
                    hotel.whatsapp_number
                    ??
                    '',

                email:
                    hotel.email
                    ??
                    '',

                budget_tier:
                    hotel.budget_tier
                    ??
                    'mid_range',

                pricing_model:
                    hotel.pricing_model
                    ??
                    'per_room',

                base_price:
                    hotel.base_price
                    ??
                    '',

                max_total_capacity:
                    hotel.max_total_capacity
                    ??
                    '',

                is_wheelchair_accessible:
                    Boolean(
                        hotel.is_wheelchair_accessible,
                    ),

                latitude:
                    hotel.latitude
                    ??
                    '',

                longitude:
                    hotel.longitude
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
                'hotel_name',
                form.hotel_name,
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
                'budget_tier',
                form.budget_tier,
            );


            formData.append(
                'pricing_model',
                form.pricing_model,
            );


            formData.append(
                'base_price',
                form.base_price,
            );


            formData.append(
                'max_total_capacity',
                form.max_total_capacity,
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
                    'Select the Hotel location on the map.',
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
                    'Upload at least one Hotel image.',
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
                            .updateHotel(
                                editingHotel.id,
                                payload,
                            )

                        : await providerApi
                            .createHotel(
                                payload,
                            );


                setSuccess(
                    response.data.message,
                );


                closeForm();

                await loadHotels();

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
                    'Unable to save Hotel.',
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

    const deleteHotel =
        async hotel => {

            const confirmed =
                await confirm({

                    title:
                        'Delete Hotel?',

                    message:
                        `Delete "${hotel.hotel_name}"?\n\nThe Hotel listing, its images and reviews will be deleted. Your Hotel Owner role and BusinessProfile will remain active.`,

                    confirmText:
                        'Delete Hotel',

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
                    hotel.id,
                );

                setError(
                    null,
                );

                setSuccess(
                    null,
                );


                const response =
                    await providerApi
                        .deleteHotel(
                            hotel.id,
                        );


                setSuccess(
                    response.data.message,
                );


                await loadHotels();

            }
            catch (
                requestError
            ) {

                setError(
                    requestError.response?.data?.message
                    ??
                    'Unable to delete Hotel.',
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
                    title="Hotel Management"
                />


                <div className="flex min-h-[65vh] items-center justify-center bg-slate-50">

                    <div className="text-center">

                        <Loader2
                            size={32}
                            className="mx-auto animate-spin text-blue-600"
                        />

                        <p className="mt-3 text-sm font-semibold text-slate-500">
                            Loading Hotels...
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
                title="Hotel Management"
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
                                Hotel Provider
                            </p>

                            <h1 className="mt-1 text-3xl font-black text-slate-900">
                                Hotel Management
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

                                    Add New Hotel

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
                                                        ? 'Edit Hotel'
                                                        : 'Add New Hotel'
                                                }
                                            </h2>

                                            <p className="mt-1 text-sm text-slate-500">
                                                Add the accommodation details travellers will see.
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
                                            label="Hotel Name *"
                                        >

                                            <input
                                                type="text"
                                                value={
                                                    form.hotel_name
                                                }
                                                onChange={
                                                    event =>
                                                        updateField(
                                                            'hotel_name',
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
                                                    placeholder="Enter the official Hotel address"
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
                                            label="Pricing Model *"
                                        >

                                            <select
                                                value={
                                                    form.pricing_model
                                                }
                                                onChange={
                                                    event =>
                                                        updateField(
                                                            'pricing_model',
                                                            event.target.value,
                                                        )
                                                }
                                                className={inputClass}
                                                required
                                            >

                                                <option value="per_room">
                                                    Per Room
                                                </option>

                                                <option value="per_person">
                                                    Per Person
                                                </option>

                                            </select>

                                        </Field>


                                        <Field
                                            label="Base Price (LKR) *"
                                        >

                                            <input
                                                type="number"
                                                min="0"
                                                step="0.01"
                                                value={
                                                    form.base_price
                                                }
                                                onChange={
                                                    event =>
                                                        updateField(
                                                            'base_price',
                                                            event.target.value,
                                                        )
                                                }
                                                className={inputClass}
                                                required
                                            />

                                        </Field>


                                        <Field
                                            label="Maximum Total Capacity *"
                                        >

                                            <input
                                                type="number"
                                                min="1"
                                                value={
                                                    form.max_total_capacity
                                                }
                                                onChange={
                                                    event =>
                                                        updateField(
                                                            'max_total_capacity',
                                                            event.target.value,
                                                        )
                                                }
                                                className={inputClass}
                                                required
                                            />

                                        </Field>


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
                                                        Enable this if the Hotel provides wheelchair-accessible facilities.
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
                                                    placeholder="Describe the Hotel, rooms, facilities and nearby attractions."
                                                />

                                            </Field>

                                        </div>

                                    </div>

                                </div>


                                {/* IMAGES */}

                                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">

                                    <div>

                                        <h2 className="font-black text-slate-900">
                                            Hotel Images
                                        </h2>

                                        <p className="mt-1 text-sm text-slate-500">
                                            {
                                                isEditing
                                                    ? 'Uploading new images replaces the current Hotel image collection.'
                                                    : 'Upload between 1 and 5 images. The first image becomes the primary image.'
                                            }
                                        </p>

                                    </div>


                                    {
                                        isEditing
                                        &&
                                        editingHotel?.images?.length > 0
                                        &&
                                        imagePreviews.length === 0
                                        &&
                                        (

                                            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">

                                                {
                                                    editingHotel.images.map(
                                                        image => (

                                                            <img
                                                                key={
                                                                    image.id
                                                                }
                                                                src={
                                                                    image.image_url
                                                                }
                                                                alt="Hotel"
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
                                                                alt={`Hotel preview ${index + 1}`}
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
                                                Hotel Location
                                            </h2>

                                            <p className="text-sm text-slate-500">
                                                Select the exact Hotel location used by nearby-service discovery.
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
                                        The map-derived location is only a positioning aid. ATHARAMAN keeps the official Hotel address entered above as the human-readable Hotel address.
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
                                                    : 'Create Hotel'
                                        }

                                    </button>

                                </div>

                            </form>
                        )
                    }


                    {/* HOTEL LIST */}

                    {
                        !showingForm
                        &&
                        (

                            <div className="mt-8">

                                {
                                    hotels.length
                                    ===
                                    0
                                        ? (

                                            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">

                                                <Building2
                                                    size={42}
                                                    className="mx-auto text-slate-300"
                                                />

                                                <h2 className="mt-4 text-lg font-black text-slate-800">
                                                    No Hotels yet
                                                </h2>

                                                <p className="mt-2 text-sm text-slate-500">
                                                    Your Hotel Owner role is active, but this BusinessProfile does not have any Hotel listings yet.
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

                                                    Add First Hotel

                                                </button>

                                            </div>
                                        )
                                        : (

                                            <div className="grid items-stretch gap-6 lg:grid-cols-2">

                                                {
                                                    hotels.map(
                                                        hotel => (

                                                            <HotelCard
                                                                key={
                                                                    hotel.id
                                                                }
                                                                hotel={
                                                                    hotel
                                                                }
                                                                deleting={
                                                                    deletingId
                                                                    ===
                                                                    hotel.id
                                                                }
                                                                onEdit={
                                                                    () =>
                                                                        openEdit(
                                                                            hotel,
                                                                        )
                                                                }
                                                                onDelete={
                                                                    () =>
                                                                        deleteHotel(
                                                                            hotel,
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
| Hotel card
|--------------------------------------------------------------------------
*/

function HotelCard({
    hotel,
    deleting,
    onEdit,
    onDelete,
}) {

    const primaryImage =
        useMemo(
            () =>
                hotel.images?.find(
                    image =>
                        image.is_primary,
                )
                ??
                hotel.images?.[0]
                ??
                null,
            [
                hotel.images,
            ],
        );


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
                                    hotel.hotel_name
                                }
                                className="h-full w-full object-cover"
                            />
                        )
                        : (

                            <div className="flex h-full items-center justify-center text-slate-300">

                                <BedDouble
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
                            {hotel.hotel_name}
                        </h2>

                        <div className="mt-2 flex items-start gap-2 text-sm text-slate-500">

                            <MapPin
                                size={16}
                                className="mt-0.5 shrink-0 text-blue-600"
                            />

                            <span className="leading-6">
                                {hotel.address}
                            </span>

                        </div>

                    </div>


                    <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-black capitalize text-blue-700">
                        {hotel.budget_tier?.replaceAll('_', ' ')}
                    </span>

                </div>


                <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">

                    <Info
                        label="Contact Number"
                        value={hotel.contact_number || 'Not provided'}
                    />

                    <Info
                        label="WhatsApp"
                        value={hotel.whatsapp_number || 'Not provided'}
                    />

                    <Info
                        label="Email"
                        value={hotel.email || 'Not provided'}
                    />

                    <Info
                        label="Capacity"
                        value={`${hotel.max_total_capacity} guests`}
                    />

                    <Info
                        label="Pricing Model"
                        value={
                            hotel.pricing_model
                                ?.replaceAll('_', ' ')
                        }
                    />

                    <Info
                        label="Base Price"
                        value={
                            `LKR ${Number(
                                hotel.base_price
                            ).toLocaleString()}`
                        }
                    />

                    <Info
                        label="Wheelchair Accessible"
                        value={
                            hotel.is_wheelchair_accessible
                                ? 'Yes'
                                : 'No'
                        }
                    />

                    <Info
                        label="Rating"
                        value={
                            hotel.reviews_avg_rating
                                ? `${Number(
                                    hotel.reviews_avg_rating
                                ).toFixed(1)} / 5`
                                : 'No ratings yet'
                        }
                    />

                    <Info
                        label="Reviews"
                        value={
                            hotel.reviews_count
                                ?? 0
                        }
                    />

                    <Info
                        label="Coordinates"
                        value={
                            hotel.latitude && hotel.longitude
                                ? `${Number(hotel.latitude).toFixed(6)}, ${Number(hotel.longitude).toFixed(6)}`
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
                            {hotel.description || 'No description provided.'}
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