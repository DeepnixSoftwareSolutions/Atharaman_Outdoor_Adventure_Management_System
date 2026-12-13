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
    Camera,
    Car,
    CircleAlert,
    Edit3,
    Gauge,
    Loader2,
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


const VEHICLE_TYPES = [
    {
        value: 'scooter',
        label: 'Scooter',
    },
    {
        value: 'motorbike',
        label: 'Motorbike',
    },
    {
        value: 'tuk_tuk',
        label: 'Tuk Tuk',
    },
    {
        value: 'sedan_car',
        label: 'Sedan Car',
    },
    {
        value: 'safari_jeep',
        label: 'Safari Jeep',
    },
    {
        value: 'suv_4x4',
        label: 'SUV / 4x4',
    },
    {
        value: 'passenger_van',
        label: 'Passenger Van',
    },
    {
        value: 'mini_bus',
        label: 'Mini Bus',
    },
];


const emptyForm = {

    vehicle_make_model: '',

    registration_number: '',

    rental_type: 'with_driver',

    driver_name: '',

    contact_number: '',

    whatsapp_number: '',

    vehicle_type: 'sedan_car',

    terrain_capability: 'standard_road',

    pricing_model: 'per_day',

    rate_per_day: '',

    rate_per_km: '',

    passenger_capacity: '',

    latitude: '',

    longitude: '',

    location_label: '',

    images: [],
};


const inputClass =
    'block w-full rounded-xl border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500';


export default function VehicleDashboard() {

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
                'vehicle_owner',
        );


    const [
        vehicles,
        setVehicles,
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
        editingVehicle,
        setEditingVehicle,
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
        editingVehicle
        !==
        null;


    /*
    |--------------------------------------------------------------------------
    | LOAD VEHICLES
    |--------------------------------------------------------------------------
    */

    const loadVehicles =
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
                        .getVehicles();


                setVehicles(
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
                    'Unable to load your Vehicles.',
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

            loadVehicles();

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


    const clearPreviewUrls =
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
        };


    const resetForm =
        () => {

            clearPreviewUrls();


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
            });


            setEditingVehicle(
                null,
            );

            setImagePreviews(
                [],
            );
        };


    const openCreate =
        () => {

            resetForm();

            setError(
                null,
            );

            setSuccess(
                null,
            );

            setShowingForm(
                true,
            );
        };


    const openEdit =
        vehicle => {

            clearPreviewUrls();


            setEditingVehicle(
                vehicle,
            );


            setForm({

                vehicle_make_model:
                    vehicle.vehicle_make_model
                    ??
                    '',

                registration_number:
                    vehicle.registration_number
                    ??
                    '',

                rental_type:
                    vehicle.rental_type
                    ??
                    'with_driver',

                driver_name:
                    vehicle.driver_name
                    ??
                    '',

                contact_number:
                    vehicle.contact_number
                    ??
                    '',

                whatsapp_number:
                    vehicle.whatsapp_number
                    ??
                    '',

                vehicle_type:
                    vehicle.vehicle_type
                    ??
                    'sedan_car',

                terrain_capability:
                    vehicle.terrain_capability
                    ??
                    'standard_road',

                pricing_model:
                    vehicle.pricing_model
                    ??
                    'per_day',

                rate_per_day:
                    vehicle.rate_per_day
                    ??
                    '',

                rate_per_km:
                    vehicle.rate_per_km
                    ??
                    '',

                passenger_capacity:
                    vehicle.passenger_capacity
                    ??
                    '',

                latitude:
                    vehicle.latitude
                    ??
                    '',

                longitude:
                    vehicle.longitude
                    ??
                    '',

                location_label:
                    vehicle.location_label
                    ??
                    '',

                images:
                    [],
            });


            setImagePreviews(
                [],
            );

            setError(
                null,
            );

            setSuccess(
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
                files.length > 4
            ) {

                setError(
                    'You can upload a maximum of 4 Vehicle images.',
                );

                return;
            }


            clearPreviewUrls();


            setForm(
                previous => ({
                    ...previous,

                    images:
                        files,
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
    | BUILD PAYLOAD
    |--------------------------------------------------------------------------
    */

    const buildFormData =
        () => {

            const formData =
                new FormData();


            formData.append(
                'vehicle_make_model',
                form.vehicle_make_model,
            );


            formData.append(
                'registration_number',
                form.registration_number,
            );


            formData.append(
                'rental_type',
                form.rental_type,
            );


            if (
                form.rental_type
                ===
                'with_driver'
                &&
                form.driver_name
            ) {

                formData.append(
                    'driver_name',
                    form.driver_name,
                );
            }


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


            formData.append(
                'vehicle_type',
                form.vehicle_type,
            );


            formData.append(
                'terrain_capability',
                form.terrain_capability,
            );


            formData.append(
                'pricing_model',
                form.pricing_model,
            );


            if (
                form.rate_per_day !== ''
            ) {

                formData.append(
                    'rate_per_day',
                    form.rate_per_day,
                );
            }


            if (
                form.rate_per_km !== ''
            ) {

                formData.append(
                    'rate_per_km',
                    form.rate_per_km,
                );
            }


            formData.append(
                'passenger_capacity',
                form.passenger_capacity,
            );


            formData.append(
                'latitude',
                form.latitude,
            );


            formData.append(
                'longitude',
                form.longitude,
            );


            if (
                form.location_label
            ) {

                formData.append(
                    'location_label',
                    form.location_label,
                );
            }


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


    /*
    |--------------------------------------------------------------------------
    | SAVE
    |--------------------------------------------------------------------------
    */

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
                    'Select the Vehicle base location on the map.',
                );

                return;
            }


            if (
                form.rental_type
                ===
                'with_driver'
                &&
                !form.driver_name.trim()
            ) {

                setError(
                    'Enter the driver name for a Vehicle rented with a driver.',
                );

                return;
            }


            if (
                !form.pricing_model
            ) {

                setError(
                    'Select at least one pricing option.',
                );

                return;
            }


            if (
                (
                    form.pricing_model
                    ===
                    'per_day'
                    ||
                    form.pricing_model
                    ===
                    'both'
                )
                &&
                (
                    form.rate_per_day
                    ===
                    ''
                )
            ) {

                setError(
                    'Enter the rate per day for this pricing model.',
                );

                return;
            }


            if (
                (
                    form.pricing_model
                    ===
                    'per_km'
                    ||
                    form.pricing_model
                    ===
                    'both'
                )
                &&
                (
                    form.rate_per_km
                    ===
                    ''
                )
            ) {

                setError(
                    'Enter the rate per kilometre for this pricing model.',
                );

                return;
            }


            if (
                !isEditing
                &&
                form.images.length === 0
            ) {

                setError(
                    'Upload at least one Vehicle image.',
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
                            .updateVehicle(
                                editingVehicle.id,
                                payload,
                            )

                        : await providerApi
                            .createVehicle(
                                payload,
                            );


                setSuccess(
                    response.data.message,
                );


                closeForm();

                await loadVehicles();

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
                    'Unable to save Vehicle.',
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

    const deleteVehicle =
        async vehicle => {

            const confirmed =
                await confirm({

                    title:
                        'Delete Vehicle?',

                    message:
                        `Delete "${vehicle.vehicle_make_model}" (${vehicle.registration_number})?\n\nIts images and reviews will also be deleted. Your Vehicle Owner role and BusinessProfile will remain active.`,

                    confirmText:
                        'Delete Vehicle',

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
                    vehicle.id,
                );

                setError(
                    null,
                );

                setSuccess(
                    null,
                );


                const response =
                    await providerApi
                        .deleteVehicle(
                            vehicle.id,
                        );


                setSuccess(
                    response.data.message,
                );


                await loadVehicles();

            }
            catch (
                requestError
            ) {

                setError(
                    requestError.response?.data?.message
                    ??
                    'Unable to delete Vehicle.',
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
                    title="Vehicle Management"
                />


                <div className="flex min-h-[65vh] items-center justify-center bg-slate-50">

                    <div className="text-center">

                        <Loader2
                            size={32}
                            className="mx-auto animate-spin text-blue-600"
                        />

                        <p className="mt-3 text-sm font-semibold text-slate-500">
                            Loading Vehicles...
                        </p>

                    </div>

                </div>

            </PublicLayout>
        );
    }


    return (

        <PublicLayout>

            <Head
                title="Vehicle Management"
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
                                Vehicle Provider
                            </p>

                            <h1 className="mt-1 text-3xl font-black text-slate-900">
                                Vehicle Management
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
                                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white hover:bg-blue-700"
                                >

                                    <Plus
                                        size={18}
                                    />

                                    Add New Vehicle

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


                    {/* FORM */}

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

                                {/* VEHICLE DETAILS */}

                                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">

                                    <div className="flex items-start justify-between gap-4">

                                        <div>

                                            <h2 className="text-xl font-black text-slate-900">
                                                {
                                                    isEditing
                                                        ? 'Edit Vehicle'
                                                        : 'Add New Vehicle'
                                                }
                                            </h2>

                                            <p className="mt-1 text-sm text-slate-500">
                                                Enter the transport details travellers will see.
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
                                            label="Vehicle Make / Model *"
                                        >

                                            <input
                                                type="text"
                                                value={
                                                    form.vehicle_make_model
                                                }
                                                onChange={
                                                    event =>
                                                        updateField(
                                                            'vehicle_make_model',
                                                            event.target.value,
                                                        )
                                                }
                                                placeholder="e.g. Toyota Hiace"
                                                className={inputClass}
                                                required
                                            />

                                        </Field>


                                        <Field
                                            label="Registration Number *"
                                        >

                                            <input
                                                type="text"
                                                value={
                                                    form.registration_number
                                                }
                                                onChange={
                                                    event =>
                                                        updateField(
                                                            'registration_number',
                                                            event.target.value,
                                                        )
                                                }
                                                placeholder="e.g. WP CAB-1234"
                                                className={inputClass}
                                                required
                                            />

                                        </Field>


                                        <Field
                                            label="Vehicle Type *"
                                        >

                                            <select
                                                value={
                                                    form.vehicle_type
                                                }
                                                onChange={
                                                    event =>
                                                        updateField(
                                                            'vehicle_type',
                                                            event.target.value,
                                                        )
                                                }
                                                className={inputClass}
                                                required
                                            >

                                                {
                                                    VEHICLE_TYPES.map(
                                                        type => (

                                                            <option
                                                                key={
                                                                    type.value
                                                                }
                                                                value={
                                                                    type.value
                                                                }
                                                            >
                                                                {
                                                                    type.label
                                                                }
                                                            </option>
                                                        )
                                                    )
                                                }

                                            </select>

                                        </Field>


                                        <Field
                                            label="Passenger Capacity *"
                                        >

                                            <input
                                                type="number"
                                                min="1"
                                                value={
                                                    form.passenger_capacity
                                                }
                                                onChange={
                                                    event =>
                                                        updateField(
                                                            'passenger_capacity',
                                                            event.target.value,
                                                        )
                                                }
                                                className={inputClass}
                                                required
                                            />

                                        </Field>


                                        <Field
                                            label="Rental Type *"
                                        >

                                            <select
                                                value={
                                                    form.rental_type
                                                }
                                                onChange={
                                                    event => {

                                                        const value =
                                                            event.target.value;


                                                        setForm(
                                                            previous => ({
                                                                ...previous,

                                                                rental_type:
                                                                    value,

                                                                driver_name:
                                                                    value === 'self_drive'
                                                                        ? ''
                                                                        : previous.driver_name,
                                                            }),
                                                        );
                                                    }
                                                }
                                                className={inputClass}
                                                required
                                            >

                                                <option value="self_drive">
                                                    Self Drive
                                                </option>

                                                <option value="with_driver">
                                                    With Driver
                                                </option>

                                            </select>

                                        </Field>


                                        {
                                            form.rental_type
                                            ===
                                            'with_driver'
                                            &&
                                            (

                                                <Field
                                                    label="Driver Name *"
                                                >

                                                    <input
                                                        type="text"
                                                        value={
                                                            form.driver_name
                                                        }
                                                        onChange={
                                                            event =>
                                                                updateField(
                                                                    'driver_name',
                                                                    event.target.value,
                                                                )
                                                        }
                                                        className={inputClass}
                                                        required
                                                    />

                                                </Field>
                                            )
                                        }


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


                                        <Field
                                            label="Terrain Capability *"
                                        >

                                            <select
                                                value={
                                                    form.terrain_capability
                                                }
                                                onChange={
                                                    event =>
                                                        updateField(
                                                            'terrain_capability',
                                                            event.target.value,
                                                        )
                                                }
                                                className={inputClass}
                                                required
                                            >

                                                <option value="standard_road">
                                                    Standard Road
                                                </option>

                                                <option value="off_road_4x4">
                                                    Off-road / 4x4
                                                </option>

                                            </select>

                                        </Field>

                                    </div>

                                </div>


                                {/* PRICING */}

                                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">

                                    <div className="flex items-center gap-3">

                                        <Gauge
                                            className="text-blue-600"
                                        />

                                        <div>

                                            <h2 className="font-black text-slate-900">
                                                Rental Pricing
                                            </h2>

                                            <p className="text-sm text-slate-500">
                                                Select how travellers are charged for this Vehicle.
                                            </p>

                                        </div>

                                    </div>


                                    <div className="mt-6 space-y-6">


                                        {/* PRICING OPTIONS */}

                                        <div>

                                            <p className="text-sm font-black text-slate-700">
                                                Pricing Options *
                                            </p>


                                            <div className="mt-3 grid gap-3 sm:grid-cols-2">


                                                {/* PER DAY */}

                                                <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">

                                                    <input
                                                        type="checkbox"
                                                        checked={
                                                            form.pricing_model === 'per_day'
                                                            ||
                                                            form.pricing_model === 'both'
                                                        }
                                                        onChange={
                                                            event => {

                                                                const perDay =
                                                                    event.target.checked;

                                                                const perKm =
                                                                    form.pricing_model === 'per_km'
                                                                    ||
                                                                    form.pricing_model === 'both';


                                                                let pricingModel =
                                                                    '';


                                                                if (
                                                                    perDay
                                                                    &&
                                                                    perKm
                                                                ) {

                                                                    pricingModel =
                                                                        'both';

                                                                }
                                                                else if (
                                                                    perDay
                                                                ) {

                                                                    pricingModel =
                                                                        'per_day';

                                                                }
                                                                else if (
                                                                    perKm
                                                                ) {

                                                                    pricingModel =
                                                                        'per_km';
                                                                }


                                                                updateField(
                                                                    'pricing_model',
                                                                    pricingModel,
                                                                );
                                                            }
                                                        }
                                                        className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                                                    />


                                                    <div>

                                                        <p className="font-bold text-slate-800">
                                                            Per Day
                                                        </p>

                                                        <p className="text-xs text-slate-500">
                                                            Charge a fixed rental amount for each day.
                                                        </p>

                                                    </div>

                                                </label>


                                                {/* PER KM */}

                                                <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">

                                                    <input
                                                        type="checkbox"
                                                        checked={
                                                            form.pricing_model === 'per_km'
                                                            ||
                                                            form.pricing_model === 'both'
                                                        }
                                                        onChange={
                                                            event => {

                                                                const perKm =
                                                                    event.target.checked;

                                                                const perDay =
                                                                    form.pricing_model === 'per_day'
                                                                    ||
                                                                    form.pricing_model === 'both';


                                                                let pricingModel =
                                                                    '';


                                                                if (
                                                                    perDay
                                                                    &&
                                                                    perKm
                                                                ) {

                                                                    pricingModel =
                                                                        'both';

                                                                }
                                                                else if (
                                                                    perDay
                                                                ) {

                                                                    pricingModel =
                                                                        'per_day';

                                                                }
                                                                else if (
                                                                    perKm
                                                                ) {

                                                                    pricingModel =
                                                                        'per_km';
                                                                }


                                                                updateField(
                                                                    'pricing_model',
                                                                    pricingModel,
                                                                );
                                                            }
                                                        }
                                                        className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                                                    />


                                                    <div>

                                                        <p className="font-bold text-slate-800">
                                                            Per Kilometre
                                                        </p>

                                                        <p className="text-xs text-slate-500">
                                                            Charge according to the distance travelled.
                                                        </p>

                                                    </div>

                                                </label>

                                            </div>

                                        </div>


                                        {/* PRICE INPUTS */}

                                        <div className="grid gap-5 md:grid-cols-2">

                                            {
                                                (
                                                    form.pricing_model === 'per_day'
                                                    ||
                                                    form.pricing_model === 'both'
                                                )
                                                &&
                                                (

                                                    <Field
                                                        label="Rate per Day (LKR) *"
                                                    >

                                                        <input
                                                            type="number"
                                                            min="0"
                                                            step="0.01"
                                                            value={
                                                                form.rate_per_day
                                                            }
                                                            onChange={
                                                                event =>
                                                                    updateField(
                                                                        'rate_per_day',
                                                                        event.target.value,
                                                                    )
                                                            }
                                                            className={inputClass}
                                                            required
                                                        />

                                                    </Field>
                                                )
                                            }


                                            {
                                                (
                                                    form.pricing_model === 'per_km'
                                                    ||
                                                    form.pricing_model === 'both'
                                                )
                                                &&
                                                (

                                                    <Field
                                                        label="Rate per Kilometre (LKR) *"
                                                    >

                                                        <input
                                                            type="number"
                                                            min="0"
                                                            step="0.01"
                                                            value={
                                                                form.rate_per_km
                                                            }
                                                            onChange={
                                                                event =>
                                                                    updateField(
                                                                        'rate_per_km',
                                                                        event.target.value,
                                                                    )
                                                            }
                                                            className={inputClass}
                                                            required
                                                        />

                                                    </Field>
                                                )
                                            }

                                        </div>

                                    </div>

                                </div>


                                {/* IMAGES */}

                                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">

                                    <h2 className="font-black text-slate-900">
                                        Vehicle Images
                                    </h2>

                                    <p className="mt-1 text-sm text-slate-500">
                                        {
                                            isEditing
                                                ? 'Select new images only if you want to replace the current image collection.'
                                                : 'Upload between 1 and 4 images. The first image becomes the primary image.'
                                        }
                                    </p>


                                    {
                                        isEditing
                                        &&
                                        editingVehicle?.images?.length > 0
                                        &&
                                        imagePreviews.length === 0
                                        &&
                                        (

                                            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">

                                                {
                                                    editingVehicle.images.map(
                                                        image => (

                                                            <img
                                                                key={
                                                                    image.id
                                                                }
                                                                src={
                                                                    image.image_url
                                                                }
                                                                alt="Vehicle"
                                                                className="h-36 w-full rounded-xl object-cover"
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

                                            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">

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
                                                                alt={`Vehicle preview ${index + 1}`}
                                                                className="h-36 w-full rounded-xl object-cover"
                                                            />
                                                        )
                                                    )
                                                }

                                            </div>
                                        )
                                    }


                                    <label className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-300 px-4 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50">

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


                                {/* LOCATION */}

                                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">

                                    <div className="flex items-center gap-3">

                                        <MapPin
                                            className="text-blue-600"
                                        />

                                        <div>

                                            <h2 className="font-black text-slate-900">
                                                Vehicle Base Location
                                            </h2>

                                            <p className="text-sm text-slate-500">
                                                Select where this Vehicle is normally based or available from.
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
                                                form.location_label
                                            }
                                            onChange={({
                                                latitude,
                                                longitude,
                                                locationLabel,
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

                                                        location_label:
                                                            locationLabel
                                                            ??
                                                            '',
                                                    }),
                                                );
                                            }}
                                        />

                                    </div>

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
                                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-black text-white hover:bg-blue-700 disabled:opacity-50"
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
                                                    : 'Create Vehicle'
                                        }

                                    </button>

                                </div>

                            </form>
                        )
                    }


                    {/* VEHICLE LIST */}

                    {
                        !showingForm
                        &&
                        (

                            <div className="mt-8">

                                {
                                    vehicles.length === 0
                                        ? (

                                            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">

                                                <Car
                                                    size={46}
                                                    className="mx-auto text-slate-300"
                                                />

                                                <h2 className="mt-4 text-lg font-black text-slate-800">
                                                    No Vehicles yet
                                                </h2>

                                                <p className="mt-2 text-sm text-slate-500">
                                                    Your Vehicle Owner role is active, but this BusinessProfile does not have any Vehicle listings yet.
                                                </p>


                                                <button
                                                    type="button"
                                                    onClick={
                                                        openCreate
                                                    }
                                                    className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white hover:bg-blue-700"
                                                >

                                                    <Plus
                                                        size={17}
                                                    />

                                                    Add First Vehicle

                                                </button>

                                            </div>
                                        )
                                        : (

                                            <div className="grid items-stretch gap-6 lg:grid-cols-2">

                                                {
                                                    vehicles.map(
                                                        vehicle => (

                                                            <VehicleCard
                                                                key={
                                                                    vehicle.id
                                                                }
                                                                vehicle={
                                                                    vehicle
                                                                }
                                                                deleting={
                                                                    deletingId
                                                                    ===
                                                                    vehicle.id
                                                                }
                                                                onEdit={
                                                                    () =>
                                                                        openEdit(
                                                                            vehicle,
                                                                        )
                                                                }
                                                                onDelete={
                                                                    () =>
                                                                        deleteVehicle(
                                                                            vehicle,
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
| VEHICLE CARD
|--------------------------------------------------------------------------
*/

function VehicleCard({
    vehicle,
    deleting,
    onEdit,
    onDelete,
}) {

    const primaryImage =
        useMemo(
            () =>
                vehicle.images?.find(
                    image =>
                        image.is_primary,
                )
                ??
                vehicle.images?.[0]
                ??
                null,
            [
                vehicle.images,
            ],
        );


    const formatLabel =
        value =>
            value
                ? value
                    .replaceAll(
                        '_',
                        ' ',
                    )
                : 'Not provided';


    const hasDailyRate =
        vehicle.rate_per_day
        !==
        null
        &&
        vehicle.rate_per_day
        !==
        undefined;


    const hasKmRate =
        vehicle.rate_per_km
        !==
        null
        &&
        vehicle.rate_per_km
        !==
        undefined;


    return (

        <div className="flex h-full min-h-[820px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">


            {/* FIXED IMAGE AREA */}

            <div className="h-64 shrink-0 overflow-hidden bg-slate-100">

                {
                    primaryImage
                        ? (

                            <img
                                src={
                                    primaryImage.image_url
                                }
                                alt={
                                    vehicle.vehicle_make_model
                                }
                                className="h-full w-full object-cover"
                            />
                        )
                        : (

                            <div className="flex h-full items-center justify-center text-slate-300">

                                <Car
                                    size={58}
                                />

                            </div>
                        )
                }

            </div>


            <div className="flex flex-1 flex-col p-6">


                {/* TITLE */}

                <div className="flex items-start justify-between gap-4">

                    <div>

                        <h2 className="text-xl font-black text-slate-900">
                            {
                                vehicle.vehicle_make_model
                            }
                        </h2>

                        <p className="mt-1 text-sm font-bold text-slate-500">
                            {
                                vehicle.registration_number
                            }
                        </p>

                    </div>


                    <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-black capitalize text-blue-700">
                        {
                            formatLabel(
                                vehicle.vehicle_type,
                            )
                        }
                    </span>

                </div>


                {/* DETAILS */}

                <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">

                    <Info
                        label="Rental Type"
                        value={
                            formatLabel(
                                vehicle.rental_type,
                            )
                        }
                    />


                    <Info
                        icon={
                            Users
                        }
                        label="Capacity"
                        value={
                            `${vehicle.passenger_capacity} passengers`
                        }
                    />


                    <Info
                        label="Driver"
                        value={
                            vehicle.rental_type
                            ===
                            'with_driver'
                                ? vehicle.driver_name
                                    ||
                                    'Not provided'
                                : 'Self drive'
                        }
                    />


                    <Info
                        label="Terrain"
                        value={
                            formatLabel(
                                vehicle.terrain_capability,
                            )
                        }
                    />


                    <Info
                        label="Pricing Model"
                        value={
                            formatLabel(
                                vehicle.pricing_model,
                            )
                        }
                    />


                    {
                        hasDailyRate
                        &&
                        (

                            <Info
                                label="Rate / Day"
                                value={
                                    `LKR ${Number(
                                        vehicle.rate_per_day,
                                    ).toLocaleString()}`
                                }
                            />
                        )
                    }


                    {
                        hasKmRate
                        &&
                        (

                            <Info
                                label="Rate / Km"
                                value={
                                    `LKR ${Number(
                                        vehicle.rate_per_km,
                                    ).toLocaleString()}`
                                }
                            />
                        )
                    }


                    <Info
                        label="Contact Number"
                        value={
                            vehicle.contact_number
                            ||
                            'Not provided'
                        }
                    />


                    <Info
                        label="WhatsApp"
                        value={
                            vehicle.whatsapp_number
                            ||
                            'Not provided'
                        }
                    />


                    <Info
                        label="Rating"
                        value={
                            vehicle.reviews_avg_rating
                                ? `${Number(
                                    vehicle.reviews_avg_rating,
                                ).toFixed(1)} / 5`
                                : 'No ratings yet'
                        }
                    />


                    <Info
                        label="Reviews"
                        value={
                            vehicle.reviews_count
                            ??
                            0
                        }
                    />

                </div>


                {/* LOCATION */}

                <div className="mt-7">

                    <p className="text-xs font-black uppercase tracking-wide text-slate-400">
                        Base Location
                    </p>


                    <div className="mt-2 flex items-start gap-2">

                        <MapPin
                            size={16}
                            className="mt-0.5 shrink-0 text-blue-600"
                        />


                        <div>

                            <p className="text-sm font-semibold leading-6 text-slate-700">
                                {
                                    vehicle.location_label
                                    ||
                                    'Location label not available.'
                                }
                            </p>


                            {
                                vehicle.latitude
                                &&
                                vehicle.longitude
                                &&
                                (

                                    <p className="mt-1 text-xs font-medium text-slate-400">
                                        {
                                            Number(
                                                vehicle.latitude,
                                            ).toFixed(
                                                6,
                                            )
                                        }, {
                                            Number(
                                                vehicle.longitude,
                                            ).toFixed(
                                                6,
                                            )
                                        }
                                    </p>
                                )
                            }

                        </div>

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


/*
|--------------------------------------------------------------------------
| SMALL COMPONENTS
|--------------------------------------------------------------------------
*/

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