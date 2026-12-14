import {
    useEffect,
    useMemo,
    useState,
} from 'react';

import {
    BadgeCheck,
    Building2,
    Car,
    CircleAlert,
    Clock3,
    MapPinned,
    Pencil,
    Store,
    Trash2,
    Upload,
    UserRoundCheck,
    UtensilsCrossed,
} from 'lucide-react';

import {
    accountApi,
} from '@/Services/accountApi';

import {
    useConfirm,
} from '@/Contexts/ConfirmContext';


const ROLE_OPTIONS = [

    {
        name: 'guide',
        label: 'Guide',
        description:
            'Offer professional guiding services to travellers.',
        icon: MapPinned,
    },

    {
        name: 'accommodation_owner',
        label: 'Accommodation Owner',
        description:
            'List and manage accommodation properties.',
        icon: Building2,
    },

    {
        name: 'restaurant_owner',
        label: 'Restaurant Owner',
        description:
            'List and manage restaurants, cafes, and local eateries.',
        icon: UtensilsCrossed,
    },

    {
        name: 'shop_owner',
        label: 'Shop Owner',
        description:
            'Manage rental shops and travel equipment.',
        icon: Store,
    },

    {
        name: 'vehicle_owner',
        label: 'Vehicle Owner',
        description:
            'Offer transport and rental vehicles.',
        icon: Car,
    },
];


const emptyApplication = {

    role: '',

    display_name: '',

    business_email: '',

    contact_number: '',

    whatsapp_number: '',

    description: '',

    qualifications: '',

    document: null,
};


export default function BusinessRolesSection({
    businessIdentityComplete,
}) {

    const confirm =
        useConfirm();

    const [
        profiles,
        setProfiles,
    ] =
        useState([]);


    const [
        requests,
        setRequests,
    ] =
        useState([]);


    const [
        application,
        setApplication,
    ] =
        useState(
            emptyApplication,
        );


    const [
        editingProfile,
        setEditingProfile,
    ] =
        useState(null);


    const [
        loading,
        setLoading,
    ] =
        useState(true);


    const [
        submitting,
        setSubmitting,
    ] =
        useState(false);


    const [
        message,
        setMessage,
    ] =
        useState(null);


    const [
        error,
        setError,
    ] =
        useState(null);


    const heldRoles =
        useMemo(
            () =>
                profiles.map(
                    profile =>
                        profile.role?.name,
                ),
            [
                profiles,
            ],
        );


    const pendingRoles =
        useMemo(
            () =>
                requests
                    .filter(
                        request =>
                            request.status
                            ===
                            'pending',
                    )
                    .map(
                        request =>
                            request.role?.name,
                    ),
            [
                requests,
            ],
        );


    const loadData =
        async () => {

            try {

                setLoading(
                    true,
                );


                const [
                    profilesResponse,
                    requestsResponse,
                ] =
                    await Promise.all([
                        accountApi.businessProfiles(),
                        accountApi.myRoleRequests(),
                    ]);


                setProfiles(
                    profilesResponse.data,
                );

                setRequests(
                    requestsResponse.data,
                );

            }
            catch (
                requestError
            ) {

                setError(
                    requestError.response?.data?.message
                    ??
                    'Unable to load business-role information.',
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


    const updateApplication =
        (
            field,
            value,
        ) => {

            setApplication(
                previous => ({
                    ...previous,
                    [field]: value,
                }),
            );
        };


    const submitApplication =
        async (
            event,
        ) => {

            event.preventDefault();


            setMessage(
                null,
            );

            setError(
                null,
            );


            if (
                !businessIdentityComplete
            ) {

                setError(
                    'Complete the Identity Information section above before applying for a business role.',
                );

                return;
            }


            try {

                setSubmitting(
                    true,
                );


                const formData =
                    new FormData();


                Object.entries(
                    application,
                ).forEach(
                    ([
                        key,
                        value,
                    ]) => {

                        if (
                            value
                            !==
                            null
                            &&
                            value
                            !==
                            ''
                        ) {

                            formData.append(
                                key,
                                value,
                            );
                        }
                    }
                );


                const response =
                    await accountApi
                        .submitRoleRequest(
                            formData,
                        );


                setMessage(
                    response.data.message,
                );


                setApplication(
                    emptyApplication,
                );


                await loadData();

            }
            catch (
                requestError
            ) {

                const response =
                    requestError.response?.data;


                if (
                    response?.missing_fields
                ) {

                    setError(
                        `Complete these fields first: ${response.missing_fields.join(', ')}`,
                    );

                    return;
                }


                const validationErrors =
                    response?.errors;


                if (
                    validationErrors
                ) {

                    setError(
                        Object.values(
                            validationErrors,
                        )
                            .flat()
                            .join(' '),
                    );

                    return;
                }


                setError(
                    response?.message
                    ??
                    'Unable to submit role request.',
                );
            }
            finally {

                setSubmitting(
                    false,
                );
            }
        };


    const startEditing =
        profile => {

            setEditingProfile({
                ...profile,

                document:
                    null,
            });


            setMessage(
                null,
            );

            setError(
                null,
            );
        };


    const saveBusinessProfile =
        async (
            event,
        ) => {

            event.preventDefault();


            try {

                setSubmitting(
                    true,
                );

                setError(
                    null,
                );


                const formData =
                    new FormData();


                [
                    'display_name',
                    'business_email',
                    'contact_number',
                    'whatsapp_number',
                    'description',
                    'qualifications',
                ].forEach(
                    field => {

                        formData.append(
                            field,
                            editingProfile[field]
                            ??
                            '',
                        );
                    }
                );


                if (
                    editingProfile.document
                ) {

                    formData.append(
                        'document',
                        editingProfile.document,
                    );
                }


                const response =
                    await accountApi
                        .updateBusinessProfile(
                            editingProfile.role.name,
                            formData,
                        );


                setMessage(
                    response.data.message,
                );


                setEditingProfile(
                    null,
                );


                await loadData();

            }
            catch (
                requestError
            ) {

                const response =
                    requestError.response?.data;


                const validationErrors =
                    response?.errors;


                setError(
                    validationErrors
                        ? Object.values(
                            validationErrors,
                        )
                            .flat()
                            .join(' ')
                        : response?.message
                            ??
                            'Unable to update business profile.',
                );
            }
            finally {

                setSubmitting(
                    false,
                );
            }
        };


    const resignRole =
        async (
            profile,
        ) => {

            const confirmed =
                await confirm({

                    title:
                        `Resign from ${profile.role.display_name}?`,

                    message:
                        'This permanently removes this BusinessProfile and every listing belonging to this business role.\n\nYour normal ATHARAMAN user account will remain active.',

                    confirmText:
                        'Resign Role',

                    variant:
                        'danger',
                });


            if (
                !confirmed
            ) {
                return;
            }


            try {

                setSubmitting(
                    true,
                );

                setError(
                    null,
                );


                const response =
                    await accountApi
                        .resignRole(
                            profile.role.name,
                        );


                setMessage(
                    response.data.message,
                );


                await loadData();

            }
            catch (
                requestError
            ) {

                setError(
                    requestError.response?.data?.message
                    ??
                    'Unable to resign from this role.',
                );
            }
            finally {

                setSubmitting(
                    false,
                );
            }
        };


    if (
        loading
    ) {

        return (

            <section>

                <h2 className="text-xl font-black text-slate-900">
                    Business Roles
                </h2>

                <p className="mt-4 text-sm text-slate-500">
                    Loading business information...
                </p>

            </section>
        );
    }


    return (

        <section>

            <div>

                <h2 className="text-xl font-black text-slate-900">
                    Business Roles & Profiles
                </h2>

                <p className="mt-1 text-sm leading-6 text-slate-500">
                    Apply to provide services on ATHARAMAN and manage your approved provider identities.
                </p>

            </div>


            {
                message
                &&
                (

                    <div className="mt-6 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-semibold text-green-700">
                        {
                            message
                        }
                    </div>
                )
            }


            {
                error
                &&
                (

                    <div className="mt-6 flex gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">

                        <CircleAlert
                            size={18}
                            className="mt-0.5 shrink-0"
                        />

                        <span>
                            {
                                error
                            }
                        </span>

                    </div>
                )
            }


            {/* CURRENT ROLES */}

            <div className="mt-8">

                <h3 className="font-black text-slate-900">
                    Approved Roles
                </h3>


                {
                    profiles.length
                    ===
                    0
                    ? (

                        <p className="mt-3 rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
                            You do not currently hold a business role.
                        </p>
                    )
                    : (

                        <div className="mt-4 grid gap-4 lg:grid-cols-2">

                            {
                                profiles.map(
                                    profile => (

                                        <div
                                            key={
                                                profile.id
                                            }
                                            className="rounded-2xl border border-slate-200 p-5"
                                        >

                                            <div className="flex items-start justify-between gap-4">

                                                <div>

                                                    <div className="flex items-center gap-2 text-green-700">

                                                        <BadgeCheck
                                                            size={18}
                                                        />

                                                        <span className="text-xs font-black uppercase tracking-wider">
                                                            Approved
                                                        </span>

                                                    </div>


                                                    <h4 className="mt-2 text-lg font-black text-slate-900">
                                                        {
                                                            profile.role?.display_name
                                                        }
                                                    </h4>


                                                    <p className="mt-1 text-sm font-semibold text-slate-600">
                                                        {
                                                            profile.display_name
                                                        }
                                                    </p>

                                                </div>


                                                <button
                                                    type="button"
                                                    onClick={
                                                        () =>
                                                            startEditing(
                                                                profile,
                                                            )
                                                    }
                                                    className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
                                                >

                                                    <Pencil
                                                        size={17}
                                                    />

                                                </button>

                                            </div>


                                            <div className="mt-4 space-y-1 text-sm text-slate-500">

                                                {
                                                    profile.business_email
                                                    &&
                                                    (
                                                        <p>
                                                            {
                                                                profile.business_email
                                                            }
                                                        </p>
                                                    )
                                                }

                                                {
                                                    profile.contact_number
                                                    &&
                                                    (
                                                        <p>
                                                            {
                                                                profile.contact_number
                                                            }
                                                        </p>
                                                    )
                                                }

                                            </div>


                                            <button
                                                type="button"
                                                disabled={
                                                    submitting
                                                }
                                                onClick={
                                                    () =>
                                                        resignRole(
                                                            profile,
                                                        )
                                                }
                                                className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-red-600 hover:text-red-700"
                                            >

                                                <Trash2
                                                    size={16}
                                                />

                                                Resign from role

                                            </button>

                                        </div>
                                    )
                                )
                            }

                        </div>
                    )
                }

            </div>


            {/* EDIT PROFILE */}

            {
                editingProfile
                &&
                (

                    <form
                        onSubmit={
                            saveBusinessProfile
                        }
                        className="mt-8 rounded-2xl border border-blue-200 bg-orange-50/40 p-6"
                    >

                        <h3 className="text-lg font-black text-slate-900">
                            Edit {
                                editingProfile.role?.display_name
                            } Profile
                        </h3>


                        <div className="mt-5 grid gap-4 md:grid-cols-2">

                            <input
                                type="text"
                                value={
                                    editingProfile.display_name
                                    ??
                                    ''
                                }
                                onChange={
                                    event =>
                                        setEditingProfile(
                                            previous => ({
                                                ...previous,
                                                display_name:
                                                    event.target.value,
                                            }),
                                        )
                                }
                                placeholder="Display name"
                                className="rounded-xl border-slate-300"
                                required
                            />


                            <input
                                type="email"
                                value={
                                    editingProfile.business_email
                                    ??
                                    ''
                                }
                                onChange={
                                    event =>
                                        setEditingProfile(
                                            previous => ({
                                                ...previous,
                                                business_email:
                                                    event.target.value,
                                            }),
                                        )
                                }
                                placeholder="Business email"
                                className="rounded-xl border-slate-300"
                            />


                            <input
                                type="text"
                                value={
                                    editingProfile.contact_number
                                    ??
                                    ''
                                }
                                onChange={
                                    event =>
                                        setEditingProfile(
                                            previous => ({
                                                ...previous,
                                                contact_number:
                                                    event.target.value,
                                            }),
                                        )
                                }
                                placeholder="Contact number"
                                className="rounded-xl border-slate-300"
                            />


                            <input
                                type="text"
                                value={
                                    editingProfile.whatsapp_number
                                    ??
                                    ''
                                }
                                onChange={
                                    event =>
                                        setEditingProfile(
                                            previous => ({
                                                ...previous,
                                                whatsapp_number:
                                                    event.target.value,
                                            }),
                                        )
                                }
                                placeholder="WhatsApp number"
                                className="rounded-xl border-slate-300"
                            />


                            <textarea
                                rows={4}
                                value={
                                    editingProfile.description
                                    ??
                                    ''
                                }
                                onChange={
                                    event =>
                                        setEditingProfile(
                                            previous => ({
                                                ...previous,
                                                description:
                                                    event.target.value,
                                            }),
                                        )
                                }
                                placeholder="Description"
                                className="rounded-xl border-slate-300 md:col-span-2"
                                required
                            />


                            <textarea
                                rows={3}
                                value={
                                    editingProfile.qualifications
                                    ??
                                    ''
                                }
                                onChange={
                                    event =>
                                        setEditingProfile(
                                            previous => ({
                                                ...previous,
                                                qualifications:
                                                    event.target.value,
                                            }),
                                        )
                                }
                                placeholder="Qualifications / experience"
                                className="rounded-xl border-slate-300 md:col-span-2"
                            />


                            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-slate-300 bg-white p-4 md:col-span-2">

                                <Upload
                                    size={20}
                                    className="text-slate-500"
                                />

                                <div>

                                    <p className="text-sm font-bold text-slate-700">
                                        Replace verification document
                                    </p>

                                    <p className="text-xs text-slate-500">
                                        PDF, JPG or PNG
                                    </p>

                                </div>


                                <input
                                    type="file"
                                    accept=".pdf,.jpg,.jpeg,.png"
                                    className="hidden"
                                    onChange={
                                        event =>
                                            setEditingProfile(
                                                previous => ({
                                                    ...previous,
                                                    document:
                                                        event.target.files?.[0]
                                                        ??
                                                        null,
                                                }),
                                            )
                                    }
                                />

                            </label>

                        </div>


                        <div className="mt-5 flex gap-3">

                            <button
                                type="submit"
                                disabled={
                                    submitting
                                }
                                className="rounded-xl bg-orange-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-orange-700 disabled:opacity-50"
                            >
                                Save Business Profile
                            </button>


                            <button
                                type="button"
                                onClick={
                                    () =>
                                        setEditingProfile(
                                            null,
                                        )
                                }
                                className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-bold text-slate-700"
                            >
                                Cancel
                            </button>

                        </div>

                    </form>
                )
            }


            {/* REQUEST HISTORY */}

            <div className="mt-10">

                <h3 className="font-black text-slate-900">
                    Application History
                </h3>


                {
                    requests.length
                    ===
                    0
                    ? (

                        <p className="mt-3 text-sm text-slate-500">
                            No business-role applications yet.
                        </p>
                    )
                    : (

                        <div className="mt-4 space-y-3">

                            {
                                requests.map(
                                    request => (

                                        <div
                                            key={
                                                request.id
                                            }
                                            className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 p-4 sm:flex-row sm:items-center"
                                        >

                                            <div>

                                                <p className="font-bold text-slate-900">
                                                    {
                                                        request.role?.display_name
                                                    }
                                                </p>

                                                <p className="text-sm text-slate-500">
                                                    {
                                                        request.display_name
                                                    }
                                                </p>

                                            </div>


                                            <span
                                                className={
                                                    `inline-flex w-fit items-center gap-2 rounded-full px-3 py-1 text-xs font-black uppercase ${
                                                        request.status
                                                        ===
                                                        'approved'
                                                            ? 'bg-green-100 text-green-700'
                                                            : request.status
                                                                ===
                                                                'declined'
                                                                ? 'bg-red-100 text-red-700'
                                                                : 'bg-amber-100 text-amber-700'
                                                    }`
                                                }
                                            >

                                                {
                                                    request.status
                                                    ===
                                                    'pending'
                                                    &&
                                                    (
                                                        <Clock3
                                                            size={13}
                                                        />
                                                    )
                                                }

                                                {
                                                    request.status
                                                }

                                            </span>

                                        </div>
                                    )
                                )
                            }

                        </div>
                    )
                }

            </div>


            {/* NEW APPLICATION */}

            <div className="mt-10 border-t border-slate-100 pt-8">

                <div className="flex items-center gap-3">

                    <UserRoundCheck
                        className="text-orange-600"
                    />

                    <div>

                        <h3 className="font-black text-slate-900">
                            Apply for another business role
                        </h3>

                        <p className="text-sm text-slate-500">
                            Each approved role receives its own independent BusinessProfile.
                        </p>

                    </div>

                </div>


                {
                    !businessIdentityComplete
                    &&
                    (

                        <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm font-semibold text-amber-800">
                            Complete your phone number, NIC/passport, residential
                            address, date of birth and gender above before applying.
                        </div>
                    )
                }


                <form
                    onSubmit={
                        submitApplication
                    }
                    className="mt-6 space-y-5"
                >

                    <div className="grid gap-4 md:grid-cols-2">

                        {
                            ROLE_OPTIONS.map(
                                role => {

                                    const Icon =
                                        role.icon;


                                    const held =
                                        heldRoles.includes(
                                            role.name,
                                        );


                                    const pending =
                                        pendingRoles.includes(
                                            role.name,
                                        );


                                    const unavailable =
                                        held
                                        ||
                                        pending;


                                    return (

                                        <button
                                            key={
                                                role.name
                                            }
                                            type="button"
                                            disabled={
                                                unavailable
                                            }
                                            onClick={
                                                () =>
                                                    updateApplication(
                                                        'role',
                                                        role.name,
                                                    )
                                            }
                                            className={
                                                `rounded-2xl border p-5 text-left transition ${
                                                    application.role
                                                    ===
                                                    role.name
                                                        ? 'border-orange-500 bg-orange-50 ring-2 ring-orange-100'
                                                        : 'border-slate-200 bg-white'
                                                } ${
                                                    unavailable
                                                        ? 'cursor-not-allowed opacity-50'
                                                        : 'hover:border-orange-300'
                                                }`
                                            }
                                        >

                                            <Icon
                                                size={22}
                                                className="text-orange-600"
                                            />

                                            <p className="mt-3 font-black text-slate-900">
                                                {
                                                    role.label
                                                }
                                            </p>

                                            <p className="mt-1 text-xs leading-5 text-slate-500">
                                                {
                                                    role.description
                                                }
                                            </p>


                                            {
                                                held
                                                &&
                                                (
                                                    <p className="mt-2 text-xs font-bold text-green-600">
                                                        Already approved
                                                    </p>
                                                )
                                            }


                                            {
                                                pending
                                                &&
                                                (
                                                    <p className="mt-2 text-xs font-bold text-amber-600">
                                                        Application pending
                                                    </p>
                                                )
                                            }

                                        </button>
                                    );
                                }
                            )
                        }

                    </div>


                    {
                        application.role
                        &&
                        (

                            <div className="grid gap-4 rounded-2xl bg-slate-50 p-5 md:grid-cols-2">

                                <input
                                    type="text"
                                    value={
                                        application.display_name
                                    }
                                    onChange={
                                        event =>
                                            updateApplication(
                                                'display_name',
                                                event.target.value,
                                            )
                                    }
                                    placeholder="Public / business display name"
                                    className="rounded-xl border-slate-300"
                                    required
                                />


                                <input
                                    type="email"
                                    value={
                                        application.business_email
                                    }
                                    onChange={
                                        event =>
                                            updateApplication(
                                                'business_email',
                                                event.target.value,
                                            )
                                    }
                                    placeholder="Business email"
                                    className="rounded-xl border-slate-300"
                                />


                                <input
                                    type="text"
                                    value={
                                        application.contact_number
                                    }
                                    onChange={
                                        event =>
                                            updateApplication(
                                                'contact_number',
                                                event.target.value,
                                            )
                                    }
                                    placeholder="Business contact number"
                                    className="rounded-xl border-slate-300"
                                />


                                <input
                                    type="text"
                                    value={
                                        application.whatsapp_number
                                    }
                                    onChange={
                                        event =>
                                            updateApplication(
                                                'whatsapp_number',
                                                event.target.value,
                                            )
                                    }
                                    placeholder="WhatsApp number"
                                    className="rounded-xl border-slate-300"
                                />


                                <textarea
                                    rows={4}
                                    value={
                                        application.description
                                    }
                                    onChange={
                                        event =>
                                            updateApplication(
                                                'description',
                                                event.target.value,
                                            )
                                    }
                                    placeholder="Describe your service"
                                    className="rounded-xl border-slate-300 md:col-span-2"
                                    required
                                />


                                <textarea
                                    rows={3}
                                    value={
                                        application.qualifications
                                    }
                                    onChange={
                                        event =>
                                            updateApplication(
                                                'qualifications',
                                                event.target.value,
                                            )
                                    }
                                    placeholder="Qualifications / experience"
                                    className="rounded-xl border-slate-300 md:col-span-2"
                                />


                                <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-slate-300 bg-white p-4 md:col-span-2">

                                    <Upload
                                        size={20}
                                        className="text-orange-600"
                                    />

                                    <div>

                                        <p className="text-sm font-bold text-slate-700">
                                            Verification document *
                                        </p>

                                        <p className="text-xs text-slate-500">
                                            PDF, JPG or PNG — maximum 5 MB
                                        </p>

                                        {
                                            application.document
                                            &&
                                            (

                                                <p className="mt-1 text-xs font-semibold text-orange-600">
                                                    {
                                                        application.document.name
                                                    }
                                                </p>
                                            )
                                        }

                                    </div>


                                    <input
                                        type="file"
                                        accept=".pdf,.jpg,.jpeg,.png"
                                        className="hidden"
                                        required
                                        onChange={
                                            event =>
                                                updateApplication(
                                                    'document',
                                                    event.target.files?.[0]
                                                    ??
                                                    null,
                                                )
                                        }
                                    />

                                </label>

                            </div>
                        )
                    }


                    {
                        application.role
                        &&
                        (

                            <button
                                type="submit"
                                disabled={
                                    submitting
                                    ||
                                    !businessIdentityComplete
                                }
                                className="rounded-xl bg-orange-600 px-6 py-3 text-sm font-black text-white transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {
                                    submitting
                                        ? 'Submitting...'
                                        : 'Submit Application'
                                }
                            </button>
                        )
                    }

                </form>

            </div>

        </section>
    );
}