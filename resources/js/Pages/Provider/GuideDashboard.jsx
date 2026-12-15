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
    CircleAlert,
    DollarSign,
    Languages,
    Loader2,
    MapPin,
    Pencil,
    Save,
    Trash2,
    UserRound,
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

import GuidePortfolioManager from '@/Components/Provider/GuidePortfolioManager';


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


const emptyForm = {

    contact_number: '',

    whatsapp_number: '',

    bio: '',

    specialty: '',

    languages_spoken: [],

    daily_rate: '',

    experience_years: '',

    availability_status: 'available',

    max_group_size: '6',

    sltda_license_number: '',

    certifications_text: '',

    included_services_text: '',

    latitude: '',

    longitude: '',

    location_label: '',

    location_ids: [],

    profile_picture: null,
};


export default function GuideDashboard() {

    const confirm =
        useConfirm();

    const [
        locationSearch,
        setLocationSearch,
    ] =
        useState('');

    const {
        auth,
    } = usePage().props;


    const businessProfile =
        auth?.business_profiles?.find(
            profile =>
                profile.role?.name
                ===
                'guide',
        );


    const [
        guide,
        setGuide,
    ] =
        useState(null);


    const [
        locations,
        setLocations,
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
        loading,
        setLoading,
    ] =
        useState(true);


    const [
        editing,
        setEditing,
    ] =
        useState(false);


    const [
        saving,
        setSaving,
    ] =
        useState(false);


    const [
        deleting,
        setDeleting,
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


    const [
        imagePreview,
        setImagePreview,
    ] =
        useState(null);


    const isCreating =
        guide
        ===
        null;


    /*
    |--------------------------------------------------------------------------
    | LOAD
    |--------------------------------------------------------------------------
    */

    const loadData =
        async () => {

            try {

                setLoading(
                    true,
                );

                setError(
                    null,
                );


                const [
                    guideResponse,
                    locationsResponse,
                ] =
                    await Promise.all([
                        providerApi.getGuide(),
                        providerApi.publicLocations(),
                    ]);


                const guideData =
                    guideResponse.data;


                const locationData =
                    locationsResponse.data?.data
                    ??
                    locationsResponse.data
                    ??
                    [];


                setLocations(
                    locationData,
                );


                if (
                    guideData
                    &&
                    guideData.id
                ) {

                    setGuide(
                        guideData,
                    );


                    setForm({
                        contact_number:
                            guideData.contact_number
                            ??
                            '',

                        whatsapp_number:
                            guideData.whatsapp_number
                            ??
                            '',

                        bio:
                            guideData.bio
                            ??
                            '',

                        specialty:
                            guideData.specialty
                            ??
                            '',

                        languages_spoken:
                            Array.isArray(
                                guideData.languages_spoken,
                            )
                                ? guideData.languages_spoken
                                : [],

                        daily_rate:
                            guideData.daily_rate
                            ??
                            '',

                        experience_years:
                            guideData.experience_years
                            ??
                            '',

                        availability_status:
                            guideData.availability_status
                            ??
                            'available',

                        max_group_size:
                            guideData.max_group_size
                            ??
                            '6',

                        sltda_license_number:
                            guideData.sltda_license_number
                            ??
                            '',

                        certifications_text:
                            Array.isArray(guideData.certifications)
                                ? guideData.certifications.join(', ')
                                : '',

                        included_services_text:
                            Array.isArray(guideData.included_services)
                                ? guideData.included_services.join(', ')
                                : '',

                        latitude:
                            guideData.latitude
                            ??
                            '',

                        longitude:
                            guideData.longitude
                            ??
                            '',

                        location_label:
                            guideData.location_label
                            ??
                            '',

                        location_ids:
                            Array.isArray(
                                guideData.locations,
                            )
                                ? guideData.locations.map(
                                    location =>
                                        location.id,
                                )
                                : [],

                        profile_picture:
                            null,
                    });


                    setEditing(
                        false,
                    );

                }
                else {

                    setGuide(
                        null,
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
                    });


                    setEditing(
                        true,
                    );
                }

            }
            catch (
                requestError
            ) {

                setError(
                    requestError.response?.data?.message
                    ??
                    'Unable to load Guide information.',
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

            loadData();

        },
        [],
    );


    /*
    |--------------------------------------------------------------------------
    | HELPERS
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


    const toggleLanguage =
        language => {

            const selected =
                form.languages_spoken.includes(
                    language,
                );


            updateField(
                'languages_spoken',

                selected
                    ? form.languages_spoken.filter(
                        item =>
                            item
                            !==
                            language,
                    )
                    : [
                        ...form.languages_spoken,
                        language,
                    ],
            );
        };


    const toggleLocation =
        locationId => {

            const selected =
                form.location_ids.includes(
                    locationId,
                );


            updateField(
                'location_ids',

                selected
                    ? form.location_ids.filter(
                        id =>
                            id
                            !==
                            locationId,
                    )
                    : [
                        ...form.location_ids,
                        locationId,
                    ],
            );
        };


    const currentImage =
        useMemo(
            () => {

                if (
                    imagePreview
                ) {
                    return imagePreview;
                }


                const primary =
                    guide?.images?.find(
                        image =>
                            image.is_primary,
                    );


                return primary?.image_url
                    ??
                    guide?.images?.[0]?.image_url
                    ??
                    null;
            },
            [
                guide,
                imagePreview,
            ],
        );


    /*
    |--------------------------------------------------------------------------
    | IMAGE
    |--------------------------------------------------------------------------
    */

    const selectImage =
        event => {

            const file =
                event.target.files?.[0]
                ??
                null;


            updateField(
                'profile_picture',
                file,
            );


            if (
                !file
            ) {

                setImagePreview(
                    null,
                );

                return;
            }


            setImagePreview(
                URL.createObjectURL(
                    file,
                ),
            );
        };


    /*
    |--------------------------------------------------------------------------
    | SAVE
    |--------------------------------------------------------------------------
    */

    const buildFormData =
        () => {

            const formData =
                new FormData();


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
                form.bio
            ) {

                formData.append(
                    'bio',
                    form.bio,
                );
            }


            formData.append(
                'specialty',
                form.specialty,
            );


            form.languages_spoken.forEach(
                (
                    language,
                    index,
                ) => {

                    formData.append(
                        `languages_spoken[${index}]`,
                        language,
                    );
                },
            );


            formData.append(
                'daily_rate',
                form.daily_rate,
            );


            formData.append(
                'experience_years',
                form.experience_years,
            );

            formData.append(
                'availability_status',
                form.availability_status || 'available',
            );

            if (form.max_group_size) {
                formData.append(
                    'max_group_size',
                    form.max_group_size,
                );
            }

            if (form.sltda_license_number?.trim()) {
                formData.append(
                    'sltda_license_number',
                    form.sltda_license_number.trim(),
                );
            }

            const certs = String(form.certifications_text ?? '')
                .split(',')
                .map(s => s.trim())
                .filter(Boolean);
            certs.forEach((cert, idx) => {
                formData.append(`certifications[${idx}]`, cert);
            });

            const services = String(form.included_services_text ?? '')
                .split(',')
                .map(s => s.trim())
                .filter(Boolean);
            services.forEach((srv, idx) => {
                formData.append(`included_services[${idx}]`, srv);
            });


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


            form.location_ids.forEach(
                (
                    locationId,
                    index,
                ) => {

                    formData.append(
                        `location_ids[${index}]`,
                        locationId,
                    );
                },
            );


            if (
                form.profile_picture
            ) {

                formData.append(
                    'profile_picture',
                    form.profile_picture,
                );
            }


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
                form.languages_spoken.length
                ===
                0
            ) {

                setError(
                    'Select at least one language.',
                );

                return;
            }


            if (
                isCreating
                &&
                !form.profile_picture
            ) {

                setError(
                    'A Guide profile picture is required.',
                );

                return;
            }


            try {

                setSaving(
                    true,
                );


                const formData =
                    buildFormData();


                const response =
                    isCreating
                        ? await providerApi
                            .createGuide(
                                formData,
                            )

                        : await providerApi
                            .updateGuide(
                                guide.id,
                                formData,
                            );


                setSuccess(
                    response.data.message,
                );


                setImagePreview(
                    null,
                );


                await loadData();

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
                    'Unable to save Guide listing.',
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

    const deleteGuide =
        async () => {

            if (
                !guide
            ) {
                return;
            }


            const confirmed =
                await confirm({

                    title:
                        'Delete Guide Listing?',

                    message:
                        'Your Guide listing, its reviews and images will be permanently deleted.\n\nYour Guide business role and BusinessProfile will remain active.',

                    confirmText:
                        'Delete Guide',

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

                setSuccess(
                    null,
                );


                const response =
                    await providerApi
                        .deleteGuide(
                            guide.id,
                        );


                setSuccess(
                    response.data.message,
                );


                setGuide(
                    null,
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
                });


                setEditing(
                    true,
                );

            }
            catch (
                requestError
            ) {

                setError(
                    requestError.response?.data?.message
                    ??
                    'Unable to delete Guide listing.',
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
    | LOADING
    |--------------------------------------------------------------------------
    */

    if (
        loading
    ) {

        return (

            <PublicLayout>

                <Head
                    title="Guide Management"
                />


                <div className="flex min-h-[65vh] items-center justify-center bg-slate-50">

                    <div className="text-center">

                        <Loader2
                            className="mx-auto animate-spin text-blue-600"
                            size={32}
                        />

                        <p className="mt-3 text-sm font-semibold text-slate-500">
                            Loading Guide listing...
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
                title="Guide Management"
            />


            <div className="min-h-[70vh] bg-slate-50 py-10">

                <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">


                    <Link
                        href="/provider"
                        className="inline-flex items-center gap-2 text-sm font-bold text-slate-600 transition hover:text-blue-600"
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
                                Guide Provider
                            </p>

                            <h1 className="mt-1 text-3xl font-black text-slate-900">
                                Guide Management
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


                    {/* VIEW MODE */}

                    {
                        guide
                        &&
                        !editing
                        &&
                        (

                            <div className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

                                <div className="grid lg:grid-cols-[360px_1fr]">


                                    {/* GUIDE IMAGE */}

                                    <div className="h-80 bg-slate-100 lg:h-auto lg:min-h-[650px]">

                                        {
                                            currentImage
                                                ? (

                                                    <img
                                                        src={
                                                            currentImage
                                                        }
                                                        alt={
                                                            businessProfile?.display_name
                                                            ??
                                                            'Guide'
                                                        }
                                                        className="h-full w-full object-cover"
                                                    />
                                                )
                                                : (

                                                    <div className="flex h-full min-h-80 items-center justify-center text-slate-400">

                                                        <UserRound
                                                            size={64}
                                                        />

                                                    </div>
                                                )
                                        }

                                    </div>


                                    {/* GUIDE DETAILS */}

                                    <div className="flex min-h-[650px] flex-col p-6 sm:p-8">


                                        {/* IDENTITY */}

                                        <div className="border-b border-slate-100 pb-6">

                                            <p className="text-xs font-black uppercase tracking-wider text-blue-600">
                                                Guide Profile
                                            </p>


                                            <h2 className="mt-1 text-2xl font-black text-slate-900">
                                                {
                                                    businessProfile?.display_name
                                                    ??
                                                    'Guide'
                                                }
                                            </h2>


                                            <p className="mt-2 text-sm font-semibold text-slate-500">
                                                {
                                                    guide.specialty
                                                    ||
                                                    'No specialty provided'
                                                }
                                            </p>

                                        </div>


                                        {/* MAIN DETAILS */}

                                        <div className="mt-6 grid gap-x-8 gap-y-5 sm:grid-cols-2">


                                            <Detail
                                                label="Contact Number"
                                                value={
                                                    guide.contact_number
                                                    ||
                                                    'Not provided'
                                                }
                                            />


                                            <Detail
                                                label="WhatsApp"
                                                value={
                                                    guide.whatsapp_number
                                                    ||
                                                    'Not provided'
                                                }
                                            />


                                            <Detail
                                                label="Daily Rate"
                                                value={
                                                    guide.daily_rate
                                                        ? `LKR ${Number(
                                                            guide.daily_rate,
                                                        ).toLocaleString()}`
                                                        : 'Not provided'
                                                }
                                                icon={
                                                    DollarSign
                                                }
                                            />


                                            <Detail
                                                label="Experience"
                                                value={
                                                    guide.experience_years
                                                    !==
                                                    null
                                                    &&
                                                    guide.experience_years
                                                    !==
                                                    undefined
                                                        ? `${guide.experience_years} years`
                                                        : 'Not provided'
                                                }
                                            />


                                            <Detail
                                                label="Rating"
                                                value={
                                                    guide.reviews_avg_rating
                                                        ? `${Number(
                                                            guide.reviews_avg_rating,
                                                        ).toFixed(1)} / 5`
                                                        : 'No ratings yet'
                                                }
                                            />


                                            <Detail
                                                label="Reviews"
                                                value={
                                                    guide.reviews_count
                                                    ??
                                                    0
                                                }
                                            />

                                        </div>


                                        {/* BASE LOCATION */}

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
                                                            guide.location_label
                                                            ||
                                                            'Location label not available.'
                                                        }
                                                    </p>


                                                    {
                                                        guide.latitude
                                                        &&
                                                        guide.longitude
                                                        &&
                                                        (

                                                            <p className="mt-1 text-xs font-medium text-slate-400">
                                                                {
                                                                    Number(
                                                                        guide.latitude,
                                                                    ).toFixed(
                                                                        6,
                                                                    )
                                                                }, {
                                                                    Number(
                                                                        guide.longitude,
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


                                        {/* LANGUAGES */}

                                        <div className="mt-7">

                                            <p className="text-xs font-black uppercase tracking-wide text-slate-400">
                                                Languages Spoken
                                            </p>


                                            {
                                                guide.languages_spoken?.length > 0
                                                    ? (

                                                        <div className="mt-2 flex flex-wrap gap-2">

                                                            {
                                                                guide.languages_spoken.map(
                                                                    language => (

                                                                        <span
                                                                            key={
                                                                                language
                                                                            }
                                                                            className="rounded-full bg-blue-50 px-3 py-1.5 text-sm font-bold text-blue-700"
                                                                        >
                                                                            {
                                                                                language
                                                                            }
                                                                        </span>
                                                                    )
                                                                )
                                                            }

                                                        </div>
                                                    )
                                                    : (

                                                        <p className="mt-2 text-sm text-slate-500">
                                                            No languages specified.
                                                        </p>
                                                    )
                                            }

                                        </div>


                                        {/* BIO */}

                                        <div className="mt-7">

                                            <p className="text-xs font-black uppercase tracking-wide text-slate-400">
                                                Bio
                                            </p>


                                            <div className="mt-2 max-h-32 overflow-y-auto rounded-xl bg-slate-50 p-4">

                                                <p className="whitespace-pre-line text-sm leading-6 text-slate-600">
                                                    {
                                                        guide.bio
                                                        ||
                                                        'No bio provided.'
                                                    }
                                                </p>

                                            </div>

                                        </div>


                                        {/* SERVED LOCATIONS */}

                                        <div className="mt-7">

                                            <p className="text-xs font-black uppercase tracking-wide text-slate-400">
                                                Locations Served
                                            </p>


                                            {
                                                guide.locations?.length > 0
                                                    ? (

                                                        <div className="mt-2 flex flex-wrap gap-2">

                                                            {
                                                                guide.locations.map(
                                                                    location => (

                                                                        <span
                                                                            key={
                                                                                location.id
                                                                            }
                                                                            className="rounded-full bg-slate-100 px-3 py-1.5 text-sm font-semibold text-slate-700"
                                                                        >
                                                                            {
                                                                                location.name
                                                                            }
                                                                        </span>
                                                                    )
                                                                )
                                                            }

                                                        </div>
                                                    )
                                                    : (

                                                        <p className="mt-2 text-sm text-slate-500">
                                                            No specific ATHARAMAN locations assigned yet.
                                                        </p>
                                                    )
                                            }

                                        </div>


                                        {/* ACTIONS */}

                                        <div className="mt-auto flex flex-col gap-3 border-t border-slate-100 pt-6 sm:flex-row">


                                            <button
                                                type="button"
                                                onClick={
                                                    () =>
                                                        setEditing(
                                                            true,
                                                        )
                                                }
                                                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-700 sm:flex-1"
                                            >

                                                <Pencil
                                                    size={17}
                                                />

                                                Edit Guide

                                            </button>


                                            <button
                                                type="button"
                                                disabled={
                                                    deleting
                                                }
                                                onClick={
                                                    deleteGuide
                                                }
                                                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 px-5 py-3 text-sm font-bold text-red-600 transition hover:bg-red-50 disabled:opacity-50 sm:flex-1"
                                            >

                                                {
                                                    deleting
                                                        ? (

                                                            <Loader2
                                                                size={17}
                                                                className="animate-spin"
                                                            />
                                                        )
                                                        : (

                                                            <Trash2
                                                                size={17}
                                                            />
                                                        )
                                                }

                                                Delete

                                            </button>

                                        </div>

                                    </div>

                                </div>

                            </div>
                        )
                    }


                    {/* PORTFOLIO MANAGER: BOOKING REQUESTS, CALENDAR, HISTORY & GALLERY */}

                    {
                        guide
                        &&
                        !editing
                        &&
                        (
                            <GuidePortfolioManager
                                locations={locations}
                            />
                        )
                    }


                    {/* FORM */}

                    {
                        editing
                        &&
                        (

                            <form
                                onSubmit={
                                    submit
                                }
                                className="mt-8 space-y-6"
                            >


                                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">

                                    <div className="flex items-center justify-between gap-4">

                                        <div>

                                            <h2 className="text-xl font-black text-slate-900">
                                                {
                                                    isCreating
                                                        ? 'Create Guide Listing'
                                                        : 'Edit Guide Listing'
                                                }
                                            </h2>

                                            <p className="mt-1 text-sm text-slate-500">
                                                This information appears on your public Guide listing.
                                            </p>

                                        </div>


                                        {
                                            guide
                                            &&
                                            (

                                                <button
                                                    type="button"
                                                    onClick={
                                                        () => {

                                                            setEditing(
                                                                false,
                                                            );

                                                            setImagePreview(
                                                                null,
                                                            );

                                                            loadData();
                                                        }
                                                    }
                                                    className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                                                >

                                                    <X
                                                        size={20}
                                                    />

                                                </button>
                                            )
                                        }

                                    </div>


                                    {/* IMAGE */}

                                    <div className="mt-8">

                                        <p className="text-sm font-black text-slate-800">
                                            Profile Picture
                                        </p>


                                        <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-center">

                                            <div className="h-32 w-32 overflow-hidden rounded-2xl bg-slate-100">

                                                {
                                                    currentImage
                                                        ? (

                                                            <img
                                                                src={
                                                                    currentImage
                                                                }
                                                                alt="Guide preview"
                                                                className="h-full w-full object-cover"
                                                            />
                                                        )
                                                        : (

                                                            <div className="flex h-full items-center justify-center text-slate-400">

                                                                <UserRound
                                                                    size={42}
                                                                />

                                                            </div>
                                                        )
                                                }

                                            </div>


                                            <label className="inline-flex w-fit cursor-pointer items-center gap-2 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-50">

                                                <Camera
                                                    size={17}
                                                />

                                                {
                                                    guide
                                                        ? 'Replace Image'
                                                        : 'Choose Image'
                                                }


                                                <input
                                                    type="file"
                                                    accept=".jpg,.jpeg,.png,.webp"
                                                    className="hidden"
                                                    onChange={
                                                        selectImage
                                                    }
                                                />

                                            </label>

                                        </div>

                                    </div>


                                    {/* BASIC */}

                                    <div className="mt-8 grid gap-5 md:grid-cols-2">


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
                                                className="block w-full rounded-xl border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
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
                                                className="block w-full rounded-xl border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                                            />

                                        </Field>


                                        <Field
                                            label="Specialty *"
                                        >

                                            <input
                                                type="text"
                                                value={
                                                    form.specialty
                                                }
                                                onChange={
                                                    event =>
                                                        updateField(
                                                            'specialty',
                                                            event.target.value,
                                                        )
                                                }
                                                placeholder="e.g. Hiking and Trekking"
                                                className="block w-full rounded-xl border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                                                required
                                            />

                                        </Field>


                                        <Field
                                            label="Experience (years) *"
                                        >

                                            <input
                                                type="number"
                                                min="0"
                                                max="80"
                                                value={
                                                    form.experience_years
                                                }
                                                onChange={
                                                    event =>
                                                        updateField(
                                                            'experience_years',
                                                            event.target.value,
                                                        )
                                                }
                                                className="block w-full rounded-xl border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                                                required
                                            />

                                        </Field>


                                        <Field
                                            label="Daily Rate (LKR) *"
                                        >

                                            <input
                                                type="number"
                                                min="0"
                                                step="0.01"
                                                value={
                                                    form.daily_rate
                                                }
                                                onChange={
                                                    event =>
                                                        updateField(
                                                            'daily_rate',
                                                            event.target.value,
                                                        )
                                                }
                                                className="block w-full rounded-xl border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                                                required
                                            />

                                        </Field>

                                    </div>


                                    <div className="mt-5">

                                        <Field
                                            label="Bio"
                                        >

                                            <textarea
                                                rows={5}
                                                value={
                                                    form.bio
                                                }
                                                onChange={
                                                    event =>
                                                        updateField(
                                                            'bio',
                                                            event.target.value,
                                                        )
                                                }
                                                className="block w-full rounded-xl border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                                                placeholder="Describe your guiding experience and services."
                                            />

                                        </Field>

                                    </div>

                                </div>


                                {/* LANGUAGES */}

                                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">

                                    <div className="flex items-center gap-3">

                                        <Languages
                                            className="text-blue-600"
                                        />

                                        <div>

                                            <h2 className="font-black text-slate-900">
                                                Languages Spoken
                                            </h2>

                                            <p className="text-sm text-slate-500">
                                                Select every language you can use while guiding travellers.
                                            </p>

                                        </div>

                                    </div>


                                    <div className="mt-5 flex flex-wrap gap-2">

                                        {
                                            LANGUAGE_OPTIONS.map(
                                                language => {

                                                    const selected =
                                                        form.languages_spoken.includes(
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


                                {/* LOCATION */}

                                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">

                                    <div className="flex items-center gap-3">

                                        <MapPin
                                            className="text-blue-600"
                                        />

                                        <div>

                                            <h2 className="font-black text-slate-900">
                                                Base Location
                                            </h2>

                                            <p className="text-sm text-slate-500">
                                                Coordinates are used by ATHARAMAN's PostGIS nearby search.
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
                                                            latitude.toFixed(6),

                                                        longitude:
                                                            longitude.toFixed(6),

                                                        location_label:
                                                            locationLabel
                                                            ??
                                                            '',
                                                    }),
                                                );
                                            }}
                                        />

                                    </div>


                                    <div className="mt-8">

                                        {/* PORTFOLIO & AVAILABILITY FIELDS */}

                                        <div className="mb-8 grid gap-5 rounded-2xl border border-slate-200 bg-slate-50/70 p-5 md:grid-cols-3">
                                            <label className="block">
                                                <span className="text-xs font-black uppercase tracking-wider text-slate-600">
                                                    Availability Status
                                                </span>
                                                <select
                                                    value={form.availability_status || 'available'}
                                                    onChange={e => updateField('availability_status', e.target.value)}
                                                    className="mt-1.5 block w-full rounded-xl border-slate-300 text-sm shadow-sm focus:border-blue-500 focus:ring-blue-500"
                                                >
                                                    <option value="available">Available Now</option>
                                                    <option value="on_tour">Currently on a Tour</option>
                                                    <option value="unavailable">Unavailable</option>
                                                </select>
                                            </label>

                                            <label className="block">
                                                <span className="text-xs font-black uppercase tracking-wider text-slate-600">
                                                    Max Group Size
                                                </span>
                                                <input
                                                    type="number"
                                                    min="1"
                                                    max="50"
                                                    value={form.max_group_size}
                                                    onChange={e => updateField('max_group_size', e.target.value)}
                                                    className="mt-1.5 block w-full rounded-xl border-slate-300 text-sm shadow-sm focus:border-blue-500 focus:ring-blue-500"
                                                />
                                            </label>

                                            <label className="block">
                                                <span className="text-xs font-black uppercase tracking-wider text-slate-600">
                                                    SLTDA License No. (Optional)
                                                </span>
                                                <input
                                                    type="text"
                                                    placeholder="e.g. SLTDA-G-1024"
                                                    value={form.sltda_license_number}
                                                    onChange={e => updateField('sltda_license_number', e.target.value)}
                                                    className="mt-1.5 block w-full rounded-xl border-slate-300 text-sm shadow-sm focus:border-blue-500 focus:ring-blue-500"
                                                />
                                            </label>

                                            <label className="block md:col-span-3">
                                                <span className="text-xs font-black uppercase tracking-wider text-slate-600">
                                                    Certifications (comma-separated)
                                                </span>
                                                <input
                                                    type="text"
                                                    placeholder="SLTDA Licensed Guide, Wilderness First Aid, Wildlife Tracker"
                                                    value={form.certifications_text}
                                                    onChange={e => updateField('certifications_text', e.target.value)}
                                                    className="mt-1.5 block w-full rounded-xl border-slate-300 text-sm shadow-sm focus:border-blue-500 focus:ring-blue-500"
                                                />
                                            </label>

                                            <label className="block md:col-span-3">
                                                <span className="text-xs font-black uppercase tracking-wider text-slate-600">
                                                    Included Services (comma-separated)
                                                </span>
                                                <input
                                                    type="text"
                                                    placeholder="Custom Route Planning, First Aid Kit, Trail Photography, Camp Setup"
                                                    value={form.included_services_text}
                                                    onChange={e => updateField('included_services_text', e.target.value)}
                                                    className="mt-1.5 block w-full rounded-xl border-slate-300 text-sm shadow-sm focus:border-blue-500 focus:ring-blue-500"
                                                />
                                            </label>
                                        </div>

                                        <p className="font-black text-slate-900">
                                            Locations You Serve ({form.location_ids.length} selected)
                                        </p>

                                        <p className="mt-1 text-sm text-slate-500">
                                            Select all destinations you guide. Your profile will be suggested to travellers on each of these destination pages.
                                        </p>

                                        {locations.length > 0 && (
                                            <div className="mt-3">
                                                <input
                                                    type="text"
                                                    value={locationSearch}
                                                    onChange={e => setLocationSearch(e.target.value)}
                                                    placeholder="Search destinations by name or district..."
                                                    className="w-full max-w-md rounded-xl border-slate-300 text-sm shadow-sm focus:border-blue-500 focus:ring-blue-500"
                                                />
                                            </div>
                                        )}


                                        {
                                            locations.length
                                            ===
                                            0
                                                ? (

                                                    <div className="mt-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 text-sm text-slate-500">
                                                        No ATHARAMAN locations have been created yet. You can save the Guide without selecting any.
                                                    </div>
                                                )
                                                : (

                                                    <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">

                                                        {
                                                            locations
                                                                .filter(loc => {
                                                                    const q = locationSearch.trim().toLowerCase();
                                                                    if (!q) return true;
                                                                    return (
                                                                        (loc.name ?? '').toLowerCase().includes(q)
                                                                        || (loc.district ?? '').toLowerCase().includes(q)
                                                                        || (loc.province ?? '').toLowerCase().includes(q)
                                                                    );
                                                                })
                                                                .map(
                                                                location => {

                                                                    const selected =
                                                                        form.location_ids.includes(
                                                                            location.id,
                                                                        );


                                                                    return (

                                                                        <button
                                                                            key={
                                                                                location.id
                                                                            }
                                                                            type="button"
                                                                            onClick={
                                                                                () =>
                                                                                    toggleLocation(
                                                                                        location.id,
                                                                                    )
                                                                            }
                                                                            className={
                                                                                `rounded-xl border p-4 text-left transition ${
                                                                                    selected
                                                                                        ? 'border-blue-500 bg-blue-50'
                                                                                        : 'border-slate-200 bg-white hover:border-blue-300'
                                                                                }`
                                                                            }
                                                                        >

                                                                            <p className="font-bold text-slate-800">
                                                                                {
                                                                                    location.name
                                                                                }
                                                                            </p>


                                                                            {
                                                                                location.district
                                                                                &&
                                                                                (

                                                                                    <p className="mt-1 text-xs text-slate-500">
                                                                                        {
                                                                                            location.district
                                                                                        }
                                                                                    </p>
                                                                                )
                                                                            }

                                                                        </button>
                                                                    );
                                                                }
                                                            )
                                                        }

                                                    </div>
                                                )
                                        }

                                    </div>

                                </div>


                                {/* SUBMIT */}

                                <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">

                                    {
                                        guide
                                        &&
                                        (

                                            <button
                                                type="button"
                                                onClick={
                                                    () => {

                                                        setEditing(
                                                            false,
                                                        );

                                                        setImagePreview(
                                                            null,
                                                        );

                                                        loadData();
                                                    }
                                                }
                                                className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-bold text-slate-700"
                                            >
                                                Cancel
                                            </button>
                                        )
                                    }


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
                                                : isCreating
                                                    ? 'Create Guide'
                                                    : 'Save Changes'
                                        }

                                    </button>

                                </div>

                            </form>
                        )
                    }

                </div>

            </div>

        </PublicLayout>
    );
}


/*
|--------------------------------------------------------------------------
| Small UI helpers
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


function Detail({
    label,
    value,
    icon: Icon = null,
}) {

    return (

        <div>

            <p className="text-xs font-black uppercase tracking-wide text-slate-400">
                {
                    label
                }
            </p>


            <div className="mt-1 flex items-center gap-2 text-sm font-semibold text-slate-700">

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