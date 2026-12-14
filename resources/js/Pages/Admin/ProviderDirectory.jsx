import {
    Head,
    Link,
} from '@inertiajs/react';

import {
    BadgeCheck,
    BriefcaseBusiness,
    Building2,
    Car,
    CircleAlert,
    ExternalLink,
    FileText,
    Hotel,
    Loader2,
    UtensilsCrossed,
    Pencil,
    Search,
    Store,
    Trash2,
    UserRound,
    UsersRound,
    X,
} from 'lucide-react';

import {
    useEffect,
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


const inputClass =
    'block w-full rounded-xl border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500';


const PROVIDER_CONFIG = {

    guides: {

        title:
            'Guide Providers',

        roleName:
            'guide',

        icon:
            UsersRound,

        load:
            params =>
                adminApi.guideProviders(
                    params,
                ),

        listingLabel:
            'Guide Listing',

        listingRoute:
            '/admin/guides',

        count:
            profile =>
                profile.guide
                    ? 1
                    : 0,
    },


    accommodation_owners: {

        title:
            'Accommodation Owners',

        roleName:
            'accommodation_owner',

        icon:
            Hotel,

        load:
            params =>
                adminApi.accommodationOwners(
                    params,
                ),

        listingLabel:
            'Accommodations',

        listingRoute:
            '/admin/accommodations',

        count:
            profile =>
                profile.accommodations_count
                ??
                profile.accommodations?.length
                ??
                0,
    },


    restaurant_owners: {

        title:
            'Restaurant Owners',

        roleName:
            'restaurant_owner',

        icon:
            UtensilsCrossed,

        load:
            params =>
                adminApi.restaurantOwners(
                    params,
                ),

        listingLabel:
            'Restaurants & Cafes',

        listingRoute:
            '/admin/restaurants',

        count:
            profile =>
                profile.restaurants_count
                ??
                profile.restaurants?.length
                ??
                0,
    },


    shop_owners: {

        title:
            'Shop Owners',

        roleName:
            'shop_owner',

        icon:
            Store,

        load:
            params =>
                adminApi.shopOwners(
                    params,
                ),

        listingLabel:
            'Shops',

        listingRoute:
            '/admin/shops',

        count:
            profile =>
                profile.shops_count
                ??
                profile.shops?.length
                ??
                0,
    },


    vehicle_owners: {

        title:
            'Vehicle Owners',

        roleName:
            'vehicle_owner',

        icon:
            Car,

        load:
            params =>
                adminApi.vehicleOwners(
                    params,
                ),

        listingLabel:
            'Vehicles',

        listingRoute:
            '/admin/vehicles',

        count:
            profile =>
                profile.vehicles_count
                ??
                profile.vehicles?.length
                ??
                0,
    },
};


const emptyEditForm = {

    display_name: '',
    business_email: '',
    contact_number: '',
    whatsapp_number: '',
    description: '',
    qualifications: '',

    document: null,
};


export default function ProviderDirectory({
    providerType,
}) {

    const confirm =
        useConfirm();

    const config =
        PROVIDER_CONFIG[
            providerType
        ]
        ??
        PROVIDER_CONFIG.guides;


    const ProviderIcon =
        config.icon;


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
    | PROFILE STATE
    |--------------------------------------------------------------------------
    */

    const [
        selectedProfile,
        setSelectedProfile,
    ] =
        useState(null);


    const [
        profileLoading,
        setProfileLoading,
    ] =
        useState(false);


    const [
        editing,
        setEditing,
    ] =
        useState(false);


    const [
        editForm,
        setEditForm,
    ] =
        useState(
            emptyEditForm,
        );


    const [
        updating,
        setUpdating,
    ] =
        useState(false);


    const [
        revoking,
        setRevoking,
    ] =
        useState(false);


    const [
        modalError,
        setModalError,
    ] =
        useState(null);


    const [
        modalSuccess,
        setModalSuccess,
    ] =
        useState(null);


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


    const formatDate =
        value => {

            if (
                !value
            ) {

                return 'Not available';
            }


            return new Date(
                value,
            ).toLocaleDateString();
        };


    /*
    |--------------------------------------------------------------------------
    | LOAD PROVIDERS
    |--------------------------------------------------------------------------
    */

    const loadProviders =
        async () => {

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
                    await config.load({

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

            setSelectedProfile(
                null,
            );

        },
        [
            providerType,
        ],
    );


    useEffect(
        () => {

            const timer =
                setTimeout(
                    loadProviders,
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
            providerType,
        ],
    );


    /*
    |--------------------------------------------------------------------------
    | PROFILE DETAILS
    |--------------------------------------------------------------------------
    */

    const loadProfile =
        async profileId => {

            try {

                setProfileLoading(
                    true,
                );

                setModalError(
                    null,
                );


                const {
                    data,
                } =
                    await adminApi
                        .businessProfile(
                            profileId,
                        );


                setSelectedProfile(
                    data,
                );


                return data;

            }
            catch (
                requestError
            ) {

                setModalError(
                    messageFromError(
                        requestError,
                    ),
                );

                return null;

            }
            finally {

                setProfileLoading(
                    false,
                );
            }
        };


    const openProfile =
        async profile => {

            setSuccess(
                null,
            );

            setError(
                null,
            );

            setModalError(
                null,
            );

            setModalSuccess(
                null,
            );

            setEditing(
                false,
            );


            await loadProfile(
                profile.id,
            );
        };


    const closeProfile =
        () => {

            setSelectedProfile(
                null,
            );

            setEditing(
                false,
            );

            setModalError(
                null,
            );

            setModalSuccess(
                null,
            );

            setEditForm(
                emptyEditForm,
            );
        };


    /*
    |--------------------------------------------------------------------------
    | EDIT BUSINESS PROFILE
    |--------------------------------------------------------------------------
    */

    const openEdit =
        () => {

            if (
                !selectedProfile
            ) {

                return;
            }


            setModalError(
                null,
            );

            setModalSuccess(
                null,
            );


            setEditForm({

                display_name:
                    selectedProfile.display_name
                    ??
                    '',

                business_email:
                    selectedProfile.business_email
                    ??
                    '',

                contact_number:
                    selectedProfile.contact_number
                    ??
                    '',

                whatsapp_number:
                    selectedProfile.whatsapp_number
                    ??
                    '',

                description:
                    selectedProfile.description
                    ??
                    '',

                qualifications:
                    selectedProfile.qualifications
                    ??
                    '',

                document:
                    null,
            });


            setEditing(
                true,
            );
        };


    const updateEditField =
        (
            field,
            value,
        ) => {

            setEditForm(
                previous => ({
                    ...previous,
                    [field]:
                        value,
                }),
            );
        };


    const submitEdit =
        async event => {

            event.preventDefault();


            if (
                !selectedProfile
            ) {

                return;
            }


            try {

                setUpdating(
                    true,
                );

                setModalError(
                    null,
                );

                setModalSuccess(
                    null,
                );


                const formData =
                    new FormData();


                formData.append(
                    'display_name',
                    editForm.display_name,
                );


                formData.append(
                    'business_email',
                    editForm.business_email,
                );


                formData.append(
                    'contact_number',
                    editForm.contact_number,
                );


                formData.append(
                    'whatsapp_number',
                    editForm.whatsapp_number,
                );


                formData.append(
                    'description',
                    editForm.description,
                );


                formData.append(
                    'qualifications',
                    editForm.qualifications,
                );


                if (
                    editForm.document
                ) {

                    formData.append(
                        'document',
                        editForm.document,
                    );
                }


                const {
                    data,
                } =
                    await adminApi
                        .updateBusinessProfile(
                            selectedProfile.id,
                            formData,
                        );


                setModalSuccess(
                    data.message
                    ??
                    'Business profile updated successfully.',
                );


                setEditing(
                    false,
                );


                await loadProfile(
                    selectedProfile.id,
                );

                await loadProviders();

            }
            catch (
                requestError
            ) {

                setModalError(
                    messageFromError(
                        requestError,
                    ),
                );

            }
            finally {

                setUpdating(
                    false,
                );
            }
        };


    /*
    |--------------------------------------------------------------------------
    | REVOKE BUSINESS ROLE
    |--------------------------------------------------------------------------
    */

    const revokeRole =
        async () => {

            if (
                !selectedProfile
            ) {

                return;
            }


            const confirmed =
                await confirm({

                    title:
                        'Revoke Provider Role?',

                    message:
                        `Revoke the ${selectedProfile.role?.display_name ?? config.title} role from ${selectedProfile.user?.name}?\n\nThe BusinessProfile and all listings belonging to this role will be permanently deleted.`,

                    confirmText:
                        'Revoke Role',

                    variant:
                        'danger',
                });


            if (
                !confirmed
            ) {

                return;
            }


            try {

                setRevoking(
                    true,
                );

                setModalError(
                    null,
                );


                const {
                    data,
                } =
                    await adminApi
                        .revokeBusinessRole(
                            selectedProfile.user.id,
                            selectedProfile.role.name,
                        );


                setSuccess(
                    data.message
                    ??
                    'Business role revoked successfully.',
                );


                closeProfile();


                await loadProviders();

            }
            catch (
                requestError
            ) {

                setModalError(
                    messageFromError(
                        requestError,
                    ),
                );

            }
            finally {

                setRevoking(
                    false,
                );
            }
        };


    /*
    |--------------------------------------------------------------------------
    | TABLE
    |--------------------------------------------------------------------------
    */

    const columns = [

        {
            key: 'display_name',
            label: 'Provider',

            render:
                (
                    value,
                    row,
                ) => (

                    <div>

                        <p className="font-bold text-slate-900">
                            {
                                value
                            }
                        </p>

                        <p className="mt-0.5 text-xs text-slate-500">
                            {
                                row.business_email
                                ??
                                'No business email'
                            }
                        </p>

                    </div>
                ),
        },


        {
            key: 'user',
            label: 'Account',

            render:
                user => (

                    <div>

                        <p className="font-semibold text-slate-800">
                            {
                                user?.name
                                ??
                                'Unknown'
                            }
                        </p>

                        <p className="mt-0.5 text-xs text-slate-500">
                            {
                                user?.email
                                ??
                                '—'
                            }
                        </p>

                    </div>
                ),
        },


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
            key: 'id',
            label: config.listingLabel,

            render:
                (
                    _,
                    row,
                ) => (

                    <span className="inline-flex min-w-9 items-center justify-center rounded-full bg-blue-50 px-2.5 py-1 text-xs font-black text-blue-700">
                        {
                            config.count(
                                row,
                            )
                        }
                    </span>
                ),
        },


        {
            key: 'approved_at',
            label: 'Approved',

            render:
                value =>
                    formatDate(
                        value,
                    ),
        },


        {
            key: 'id',
            label: 'Manage',

            render:
                (
                    _,
                    row,
                ) => (

                    <button
                        type="button"
                        onClick={
                            () =>
                                openProfile(
                                    row,
                                )
                        }
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-950 px-3 py-2 text-xs font-bold text-white transition hover:bg-slate-800"
                    >

                        <BriefcaseBusiness
                            size={14}
                        />

                        Manage

                    </button>
                ),
        },
    ];


    return (

        <AdminLayout>

            <Head
                title={
                    config.title
                }
            />


            {/* HEADER */}

            <div className="mb-6 flex items-center gap-3">

                <div className="rounded-xl bg-blue-50 p-3 text-blue-600">

                    <ProviderIcon
                        size={22}
                    />

                </div>


                <h1 className="text-2xl font-black text-slate-950">
                    {
                        config.title
                    }
                </h1>

            </div>


            {/* PAGE MESSAGES */}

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
                        placeholder="Search provider, account name or email..."
                        className="w-full border-0 bg-transparent py-3 text-sm focus:ring-0"
                    />

                </div>

            </div>


            {/* PROVIDER TABLE */}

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


            {/* PROFILE MODAL */}

            {
                selectedProfile
                &&
                (

                    <Modal
                        title={
                            config.title
                        }
                        onClose={
                            closeProfile
                        }
                    >

                        {
                            profileLoading
                                ? (

                                    <div className="py-16 text-center">

                                        <Loader2
                                            size={30}
                                            className="mx-auto animate-spin text-blue-600"
                                        />

                                    </div>
                                )
                                : editing
                                    ? (

                                        <EditBusinessProfile
                                            form={
                                                editForm
                                            }
                                            updating={
                                                updating
                                            }
                                            error={
                                                modalError
                                            }
                                            updateField={
                                                updateEditField
                                            }
                                            onSubmit={
                                                submitEdit
                                            }
                                            onCancel={
                                                () => {

                                                    setEditing(
                                                        false,
                                                    );

                                                    setModalError(
                                                        null,
                                                    );
                                                }
                                            }
                                        />
                                    )
                                    : (

                                        <BusinessProfileDetails
                                            profile={
                                                selectedProfile
                                            }
                                            config={
                                                config
                                            }
                                            success={
                                                modalSuccess
                                            }
                                            error={
                                                modalError
                                            }
                                            revoking={
                                                revoking
                                            }
                                            formatDate={
                                                formatDate
                                            }
                                            onEdit={
                                                openEdit
                                            }
                                            onRevoke={
                                                revokeRole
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
| BUSINESS PROFILE DETAILS
|--------------------------------------------------------------------------
*/

function BusinessProfileDetails({
    profile,
    config,
    success,
    error,
    revoking,
    formatDate,
    onEdit,
    onRevoke,
}) {

    const user =
        profile.user;


    return (

        <div className="space-y-7">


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


            {/* PROFILE HEADER */}

            <section className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-6 sm:flex-row sm:items-start">

                <div className="flex items-center gap-3">

                    <div className="rounded-xl bg-blue-50 p-3 text-blue-600">

                        <Building2
                            size={22}
                        />

                    </div>


                    <div>

                        <h2 className="text-xl font-black text-slate-950">
                            {
                                profile.display_name
                            }
                        </h2>

                        <p className="mt-1 text-sm font-semibold text-blue-600">
                            {
                                profile.role?.display_name
                                ??
                                profile.role?.name
                            }
                        </p>

                    </div>

                </div>


                <span className="inline-flex w-fit items-center gap-2 rounded-xl bg-green-50 px-3 py-2 text-sm font-bold text-green-700">

                    <BadgeCheck
                        size={16}
                    />

                    Approved

                </span>

            </section>


            {/* ACCOUNT OWNER */}

            <section>

                <div className="mb-4 flex items-center gap-2">

                    <UserRound
                        size={18}
                        className="text-slate-500"
                    />

                    <h3 className="font-black text-slate-900">
                        Account Owner
                    </h3>

                </div>


                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

                    <Info
                        label="Name"
                        value={
                            user?.name
                        }
                    />

                    <Info
                        label="Email"
                        value={
                            user?.email
                        }
                        preserveCase
                    />

                    <Info
                        label="Phone"
                        value={
                            user?.phone_number
                        }
                    />

                    <Info
                        label="NIC / Passport"
                        value={
                            user?.nic_passport_number
                        }
                    />

                    <Info
                        label="Date of Birth"
                        value={
                            user?.date_of_birth
                        }
                    />

                    <Info
                        label="Gender"
                        value={
                            user?.gender
                                ?.replaceAll(
                                    '_',
                                    ' ',
                                )
                        }
                    />

                    <Info
                        label="Country"
                        value={
                            user?.country
                        }
                    />

                </div>


                <div className="mt-5">

                    <Info
                        label="Residential Address"
                        value={
                            user?.residential_address
                        }
                        preserveCase
                    />

                </div>

            </section>


            {/* BUSINESS PROFILE */}

            <section className="border-t border-slate-100 pt-6">

                <div className="mb-4 flex items-center justify-between gap-4">

                    <h3 className="font-black text-slate-900">
                        Business Profile
                    </h3>


                    <button
                        type="button"
                        onClick={
                            onEdit
                        }
                        className="inline-flex items-center gap-2 rounded-xl bg-blue-50 px-4 py-2.5 text-sm font-bold text-blue-700 transition hover:bg-blue-100"
                    >

                        <Pencil
                            size={15}
                        />

                        Edit Profile

                    </button>

                </div>


                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

                    <Info
                        label="Display Name"
                        value={
                            profile.display_name
                        }
                        preserveCase
                    />

                    <Info
                        label="Business Email"
                        value={
                            profile.business_email
                        }
                        preserveCase
                    />

                    <Info
                        label="Contact Number"
                        value={
                            profile.contact_number
                        }
                    />

                    <Info
                        label="WhatsApp Number"
                        value={
                            profile.whatsapp_number
                        }
                    />

                    <Info
                        label="Approved At"
                        value={
                            formatDate(
                                profile.approved_at,
                            )
                        }
                    />

                </div>


                <div className="mt-5">

                    <Info
                        label="Description"
                        value={
                            profile.description
                        }
                        preserveCase
                    />

                </div>


                <div className="mt-5">

                    <Info
                        label="Qualifications"
                        value={
                            profile.qualifications
                        }
                        preserveCase
                    />

                </div>


                <div className="mt-5">

                    <p className="text-xs font-black uppercase tracking-wide text-slate-400">
                        Supporting Document
                    </p>


                    {
                        profile.document_url
                            ? (

                                <a
                                    href={
                                        profile.document_url
                                    }
                                    target="_blank"
                                    rel="noreferrer"
                                    className="mt-2 inline-flex items-center gap-2 rounded-xl bg-blue-50 px-4 py-2.5 text-sm font-bold text-blue-700 transition hover:bg-blue-100"
                                >

                                    <FileText
                                        size={16}
                                    />

                                    Open Document

                                    <ExternalLink
                                        size={14}
                                    />

                                </a>
                            )
                            : (

                                <p className="mt-2 text-sm text-slate-500">
                                    No supporting document.
                                </p>
                            )
                    }

                </div>

            </section>


            {/* LISTING SUMMARY */}

            <section className="border-t border-slate-100 pt-6">

                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

                    <div>

                        <h3 className="font-black text-slate-900">
                            Listings
                        </h3>

                        <p className="mt-1 text-sm text-slate-500">
                            {
                                config.count(
                                    profile,
                                )
                            } {
                                config.listingLabel
                            }
                        </p>

                    </div>


                    <Link
                        href={
                            config.listingRoute
                        }
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-slate-800"
                    >

                        View {
                            config.listingLabel
                        }

                        <ExternalLink
                            size={15}
                        />

                    </Link>

                </div>


                <ListingPreview
                    profile={
                        profile
                    }
                    roleName={
                        config.roleName
                    }
                />

            </section>


            {/* REVOKE */}

            <section className="border-t border-slate-100 pt-6">

                <div className="rounded-xl border border-red-100 bg-red-50/50 p-4">

                    <p className="font-bold text-slate-900">
                        Revoke Business Role
                    </p>

                    <p className="mt-1 text-sm leading-6 text-slate-600">
                        Revoking this role permanently deletes this BusinessProfile and all listings belonging to this role.
                    </p>


                    <button
                        type="button"
                        disabled={
                            revoking
                        }
                        onClick={
                            onRevoke
                        }
                        className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-3 text-sm font-bold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                    >

                        {
                            revoking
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

                        Revoke {
                            profile.role?.display_name
                            ??
                            'Role'
                        }

                    </button>

                </div>

            </section>

        </div>
    );
}


/*
|--------------------------------------------------------------------------
| LISTING PREVIEW
|--------------------------------------------------------------------------
*/

function ListingPreview({
    profile,
    roleName,
}) {

    let listings = [];


    if (
        roleName
        ===
        'guide'
    ) {

        listings =
            profile.guide
                ? [
                    profile.guide,
                ]
                : [];
    }


    if (
        roleName
        ===
        'accommodation_owner'
    ) {

        listings =
            profile.accommodations
            ??
            [];
    }


    if (
        roleName
        ===
        'restaurant_owner'
    ) {

        listings =
            profile.restaurants
            ??
            [];
    }


    if (
        roleName
        ===
        'shop_owner'
    ) {

        listings =
            profile.shops
            ??
            [];
    }


    if (
        roleName
        ===
        'vehicle_owner'
    ) {

        listings =
            profile.vehicles
            ??
            [];
    }


    if (
        listings.length
        ===
        0
    ) {

        return (

            <div className="mt-4 rounded-xl border border-dashed border-slate-300 p-5 text-center text-sm text-slate-500">
                No listings have been created for this provider yet.
            </div>
        );
    }


    return (

        <div className="mt-4 grid gap-3 md:grid-cols-2">

            {
                listings
                    .slice(
                        0,
                        4,
                    )
                    .map(
                        listing => (

                            <div
                                key={
                                    listing.id
                                }
                                className="rounded-xl border border-slate-200 bg-slate-50 p-4"
                            >

                                <p className="font-bold text-slate-900">
                                    {
                                        listingName(
                                            listing,
                                            roleName,
                                        )
                                    }
                                </p>


                                <p className="mt-1 text-xs text-slate-500">
                                    {
                                        listingSubtitle(
                                            listing,
                                            roleName,
                                        )
                                    }
                                </p>

                            </div>
                        )
                    )
            }


            {
                listings.length > 4
                &&
                (

                    <div className="rounded-xl border border-dashed border-slate-300 p-4 text-sm font-semibold text-slate-500">
                        + {
                            listings.length - 4
                        } more listings
                    </div>
                )
            }

        </div>
    );
}


function listingName(
    listing,
    roleName,
) {

    if (
        roleName
        ===
        'guide'
    ) {

        return listing.specialty
            ??
            'Guide Listing';
    }


    if (
        roleName
        ===
        'accommodation_owner'
    ) {

        return listing.accommodation_name
            ??
            'Accommodation';
    }


    if (
        roleName
        ===
        'restaurant_owner'
    ) {

        return listing.restaurant_name
            ??
            'Restaurant';
    }


    if (
        roleName
        ===
        'shop_owner'
    ) {

        return listing.shop_name
            ??
            'Shop';
    }


    if (
        roleName
        ===
        'vehicle_owner'
    ) {

        return listing.vehicle_make_model
            ??
            'Vehicle';
    }


    return 'Listing';
}


function listingSubtitle(
    listing,
    roleName,
) {

    if (
        roleName
        ===
        'guide'
    ) {

        return listing.location_label
            ??
            'No base location';
    }


    if (
        roleName
        ===
        'accommodation_owner'
        ||
        roleName
        ===
        'restaurant_owner'
    ) {

        return listing.address
            ??
            'No address';
    }


    if (
        roleName
        ===
        'shop_owner'
    ) {

        const count =
            listing.items_count
            ??
            listing.items?.length
            ??
            0;


        return `${count} shop item${count === 1 ? '' : 's'}`;
    }


    if (
        roleName
        ===
        'vehicle_owner'
    ) {

        return listing.registration_number
            ??
            listing.location_label
            ??
            'Vehicle listing';
    }


    return '';
}


/*
|--------------------------------------------------------------------------
| EDIT BUSINESS PROFILE
|--------------------------------------------------------------------------
*/

function EditBusinessProfile({
    form,
    updating,
    error,
    updateField,
    onSubmit,
    onCancel,
}) {

    return (

        <form
            onSubmit={
                onSubmit
            }
            className="space-y-6"
        >

            <div>

                <h3 className="text-lg font-black text-slate-950">
                    Edit Business Profile
                </h3>

            </div>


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


            <div className="grid gap-5 md:grid-cols-2">

                <Field
                    label="Display Name *"
                >

                    <input
                        type="text"
                        value={
                            form.display_name
                        }
                        onChange={
                            event =>
                                updateField(
                                    'display_name',
                                    event.target.value,
                                )
                        }
                        className={
                            inputClass
                        }
                        required
                    />

                </Field>


                <Field
                    label="Business Email"
                >

                    <input
                        type="email"
                        value={
                            form.business_email
                        }
                        onChange={
                            event =>
                                updateField(
                                    'business_email',
                                    event.target.value,
                                )
                        }
                        className={
                            inputClass
                        }
                    />

                </Field>


                <Field
                    label="Contact Number"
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
                        className={
                            inputClass
                        }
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
                        className={
                            inputClass
                        }
                    />

                </Field>

            </div>


            <Field
                label="Description *"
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
                    className={
                        inputClass
                    }
                    required
                />

            </Field>


            <Field
                label="Qualifications"
            >

                <textarea
                    rows={3}
                    value={
                        form.qualifications
                    }
                    onChange={
                        event =>
                            updateField(
                                'qualifications',
                                event.target.value,
                            )
                    }
                    className={
                        inputClass
                    }
                />

            </Field>


            <Field
                label="Replace Supporting Document"
            >

                <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={
                        event =>
                            updateField(
                                'document',
                                event.target.files?.[0]
                                ??
                                null,
                            )
                    }
                    className="block w-full rounded-xl border border-slate-300 bg-white p-2.5 text-sm"
                />

            </Field>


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
                        updating
                    }
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-blue-700 disabled:opacity-50"
                >

                    {
                        updating
                        &&
                        (

                            <Loader2
                                size={17}
                                className="animate-spin"
                            />
                        )
                    }

                    Save Changes

                </button>

            </div>

        </form>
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
    label,
    value,
    preserveCase = false,
}) {

    return (

        <div>

            <p className="text-xs font-black uppercase tracking-wide text-slate-400">
                {
                    label
                }
            </p>


            <p
                className={
                    `mt-1 whitespace-pre-wrap text-sm font-semibold leading-6 text-slate-700 ${
                        preserveCase
                            ? ''
                            : 'capitalize'
                    }`
                }
            >
                {
                    value
                    ||
                    'Not provided'
                }
            </p>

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