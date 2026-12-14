import {
    Head,
} from '@inertiajs/react';

import {
    BadgeCheck,
    BriefcaseBusiness,
    CircleAlert,
    Eye,
    Loader2,
    Pencil,
    Plus,
    Search,
    ShieldCheck,
    Trash2,
    UserRound,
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


const BUSINESS_ROLES = [

    {
        value: 'guide',
        label: 'Guide',
    },

    {
        value: 'accommodation_owner',
        label: 'Accommodation Owner',
    },

    {
        value: 'restaurant_owner',
        label: 'Restaurant Owner',
    },

    {
        value: 'shop_owner',
        label: 'Shop Owner',
    },

    {
        value: 'vehicle_owner',
        label: 'Vehicle Owner',
    },
];


const emptyCreateForm = {

    name: '',
    email: '',

    password: '',
    password_confirmation: '',

    phone_number: '',
    nic_passport_number: '',
    residential_address: '',
    date_of_birth: '',
    gender: '',
    country: '',

};


const emptyGrantForm = {

    role: '',

    display_name: '',
    business_email: '',
    contact_number: '',
    whatsapp_number: '',
    description: '',
    qualifications: '',

    document: null,
};


const inputClass =
    'block w-full rounded-xl border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500';


export default function Users() {

    const confirm =
        useConfirm();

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
        systemRole,
        setSystemRole,
    ] =
        useState('');


    const [
        businessRole,
        setBusinessRole,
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
    | CREATE USER
    |--------------------------------------------------------------------------
    */

    const [
        showingCreate,
        setShowingCreate,
    ] =
        useState(false);


    const [
        createForm,
        setCreateForm,
    ] =
        useState(
            emptyCreateForm,
        );


    const [
        creating,
        setCreating,
    ] =
        useState(false);


    /*
    |--------------------------------------------------------------------------
    | SELECTED USER
    |--------------------------------------------------------------------------
    */

    const [
        selectedUser,
        setSelectedUser,
    ] =
        useState(null);


    const [
        selectedUserLoading,
        setSelectedUserLoading,
    ] =
        useState(false);


    const [
        editingUser,
        setEditingUser,
    ] =
        useState(false);


    const [
        editForm,
        setEditForm,
    ] =
        useState(null);


    const [
        updatingUser,
        setUpdatingUser,
    ] =
        useState(false);


    const [
        deletingUser,
        setDeletingUser,
    ] =
        useState(false);


    /*
    |--------------------------------------------------------------------------
    | BUSINESS ROLE
    |--------------------------------------------------------------------------
    */

    const [
        showingGrantRole,
        setShowingGrantRole,
    ] =
        useState(false);


    const [
        grantForm,
        setGrantForm,
    ] =
        useState(
            emptyGrantForm,
        );


    const [
        grantingRole,
        setGrantingRole,
    ] =
        useState(false);


    const [
        grantError,
        setGrantError,
    ] =
        useState(null);


    const [
        revokingRole,
        setRevokingRole,
    ] =
        useState(null);


    /*
    |--------------------------------------------------------------------------
    | LOAD USERS
    |--------------------------------------------------------------------------
    */

    const loadUsers =
        async () => {

            try {

                setLoading(
                    true,
                );


                const {
                    data,
                } =
                    await adminApi
                        .users({

                            page,

                            search:
                                search.trim()
                                ||
                                undefined,

                            system_role:
                                systemRole
                                ||
                                undefined,

                            business_role:
                                businessRole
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
                    requestError.response?.data?.message
                    ??
                    'Unable to load users.',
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

            const timer =
                setTimeout(
                    loadUsers,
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
            systemRole,
            businessRole,
        ],
    );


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


    const roleLabel =
        roleName =>
            BUSINESS_ROLES.find(
                role =>
                    role.value
                    ===
                    roleName,
            )?.label
            ??
            roleName?.replaceAll(
                '_',
                ' ',
            );


    const hasRole =
        (
            user,
            roleName,
        ) =>
            user?.roles?.some(
                role =>
                    role.name
                    ===
                    roleName,
            );


    /*
    |--------------------------------------------------------------------------
    | VIEW USER
    |--------------------------------------------------------------------------
    */

    const loadUserDetails =
        async userId => {

            try {

                setSelectedUserLoading(
                    true,
                );

                setError(
                    null,
                );


                const {
                    data,
                } =
                    await adminApi
                        .user(
                            userId,
                        );


                setSelectedUser(
                    data,
                );

                return data;

            }
            catch (
                requestError
            ) {

                setError(
                    messageFromError(
                        requestError,
                    ),
                );

                return null;

            }
            finally {

                setSelectedUserLoading(
                    false,
                );
            }
        };


    const openUser =
        async user => {

            setSuccess(
                null,
            );

            setError(
                null,
            );

            setGrantError(
                null,
            );

            setEditingUser(
                false,
            );

            setShowingGrantRole(
                false,
            );


            await loadUserDetails(
                user.id,
            );
        };


    const closeUser =
        () => {

            setSelectedUser(
                null,
            );

            setEditingUser(
                false,
            );

            setShowingGrantRole(
                false,
            );

            setGrantError(
                null,
            );

            setGrantForm(
                emptyGrantForm,
            );
        };


    /*
    |--------------------------------------------------------------------------
    | CREATE USER
    |--------------------------------------------------------------------------
    */

    const updateCreateField =
        (
            field,
            value,
        ) => {

            setCreateForm(
                previous => ({
                    ...previous,
                    [field]: value,
                }),
            );
        };


    const submitCreate =
        async event => {

            event.preventDefault();


            try {

                setCreating(
                    true,
                );

                setError(
                    null,
                );

                setSuccess(
                    null,
                );


                const payload = {

                    ...createForm,

                };


                [
                    'phone_number',
                    'nic_passport_number',
                    'residential_address',
                    'date_of_birth',
                    'gender',
                    'country',
                ].forEach(
                    field => {

                        if (
                            payload[field]
                            ===
                            ''
                        ) {

                            payload[field] =
                                null;
                        }
                    },
                );


                await adminApi
                    .createUser(
                        payload,
                    );


                setSuccess(
                    'User created successfully.',
                );

                setCreateForm(
                    emptyCreateForm,
                );

                setShowingCreate(
                    false,
                );

                setPage(
                    1,
                );

                await loadUsers();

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

                setCreating(
                    false,
                );
            }
        };


    /*
    |--------------------------------------------------------------------------
    | EDIT USER
    |--------------------------------------------------------------------------
    */

    const openEditUser =
        () => {

            const user =
                selectedUser?.user;


            if (
                !user
            ) {

                return;
            }


            setGrantError(
                null,
            );

            setEditForm({

                name:
                    user.name
                    ??
                    '',

                email:
                    user.email
                    ??
                    '',

                phone_number:
                    user.phone_number
                    ??
                    '',

                nic_passport_number:
                    user.nic_passport_number
                    ??
                    '',

                residential_address:
                    user.residential_address
                    ??
                    '',

                date_of_birth:
                    user.date_of_birth
                        ? String(
                            user.date_of_birth,
                        ).slice(
                            0,
                            10,
                        )
                        : '',

                gender:
                    user.gender
                    ??
                    '',

                country:
                    user.country
                    ??
                    '',

            });


            setEditingUser(
                true,
            );

            setShowingGrantRole(
                false,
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
                    [field]: value,
                }),
            );
        };


    const submitEditUser =
        async event => {

            event.preventDefault();


            const user =
                selectedUser?.user;


            if (
                !user
            ) {

                return;
            }


            try {

                setUpdatingUser(
                    true,
                );

                setError(
                    null,
                );


                const payload = {

                    ...editForm,

                };


                [
                    'phone_number',
                    'nic_passport_number',
                    'residential_address',
                    'date_of_birth',
                    'gender',
                    'country',
                ].forEach(
                    field => {

                        if (
                            payload[field]
                            ===
                            ''
                        ) {

                            payload[field] =
                                null;
                        }
                    },
                );


                await adminApi
                    .updateUser(
                        user.id,
                        payload,
                    );


                setSuccess(
                    'User updated successfully.',
                );

                setEditingUser(
                    false,
                );


                await loadUserDetails(
                    user.id,
                );

                await loadUsers();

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

                setUpdatingUser(
                    false,
                );
            }
        };


    /*
    |--------------------------------------------------------------------------
    | DELETE USER
    |--------------------------------------------------------------------------
    */

    const deleteSelectedUser =
        async () => {

            const user =
                selectedUser?.user;


            if (
                !user
            ) {

                return;
            }


            const confirmed =
                await confirm({

                    title:
                        'Delete User Account?',

                    message:
                        `Delete "${user.name}" permanently?\n\nThis will also delete every BusinessProfile and provider listing belonging to this user.`,

                    confirmText:
                        'Delete User',

                    variant:
                        'danger',
                });


            if (
                !confirmed
            ) {

                return;
            }


            try {

                setDeletingUser(
                    true,
                );

                setError(
                    null,
                );


                await adminApi
                    .deleteUser(
                        user.id,
                    );


                closeUser();


                setSuccess(
                    'User deleted successfully.',
                );


                await loadUsers();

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

                setDeletingUser(
                    false,
                );
            }
        };


    /*
    |--------------------------------------------------------------------------
    | GRANT BUSINESS ROLE
    |--------------------------------------------------------------------------
    */

    const openGrantRole =
        () => {

            const user =
                selectedUser?.user;


            setGrantError(
                null,
            );

            setError(
                null,
            );

            setGrantForm({

                ...emptyGrantForm,

                business_email:
                    user?.email
                    ??
                    '',

                contact_number:
                    user?.phone_number
                    ??
                    '',
            });


            setShowingGrantRole(
                true,
            );

            setEditingUser(
                false,
            );
        };


    const closeGrantRole =
        () => {

            setGrantError(
                null,
            );

            setGrantForm(
                emptyGrantForm,
            );

            setShowingGrantRole(
                false,
            );
        };


    const updateGrantField =
        (
            field,
            value,
        ) => {

            setGrantForm(
                previous => ({
                    ...previous,
                    [field]: value,
                }),
            );
        };


    const submitGrantRole =
        async event => {

            event.preventDefault();


            const user =
                selectedUser?.user;


            if (
                !user
            ) {

                return;
            }


            try {

                setGrantingRole(
                    true,
                );

                setGrantError(
                    null,
                );

                setError(
                    null,
                );


                const formData =
                    new FormData();


                formData.append(
                    'role',
                    grantForm.role,
                );


                formData.append(
                    'business_profile[display_name]',
                    grantForm.display_name,
                );


                formData.append(
                    'business_profile[description]',
                    grantForm.description,
                );


                if (
                    grantForm.business_email
                ) {

                    formData.append(
                        'business_profile[business_email]',
                        grantForm.business_email,
                    );
                }


                if (
                    grantForm.contact_number
                ) {

                    formData.append(
                        'business_profile[contact_number]',
                        grantForm.contact_number,
                    );
                }


                if (
                    grantForm.whatsapp_number
                ) {

                    formData.append(
                        'business_profile[whatsapp_number]',
                        grantForm.whatsapp_number,
                    );
                }


                if (
                    grantForm.qualifications
                ) {

                    formData.append(
                        'business_profile[qualifications]',
                        grantForm.qualifications,
                    );
                }


                if (
                    grantForm.document
                ) {

                    formData.append(
                        'document',
                        grantForm.document,
                    );
                }


                await adminApi
                    .grantBusinessRole(
                        user.id,
                        formData,
                    );


                setSuccess(
                    'Business role granted successfully.',
                );

                setGrantError(
                    null,
                );

                setShowingGrantRole(
                    false,
                );

                setGrantForm(
                    emptyGrantForm,
                );


                await loadUserDetails(
                    user.id,
                );

                await loadUsers();

            }
            catch (
                requestError
            ) {

                setGrantError(
                    messageFromError(
                        requestError,
                    ),
                );

            }
            finally {

                setGrantingRole(
                    false,
                );
            }
        };


    /*
    |--------------------------------------------------------------------------
    | REVOKE ROLE
    |--------------------------------------------------------------------------
    */

    const revokeRole =
        async roleName => {

            const user =
                selectedUser?.user;


            if (
                !user
            ) {

                return;
            }


            const confirmed =
                await confirm({

                    title:
                        'Revoke Business Role?',

                    message:
                        `Revoke the ${roleLabel(roleName)} role from ${user.name}?\n\nThe BusinessProfile and every listing belonging to this role will be permanently deleted.`,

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

                setRevokingRole(
                    roleName,
                );

                setError(
                    null,
                );


                await adminApi
                    .revokeBusinessRole(
                        user.id,
                        roleName,
                    );


                setSuccess(
                    `${roleLabel(roleName)} role revoked successfully.`,
                );


                await loadUserDetails(
                    user.id,
                );


                await loadUsers();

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

                setRevokingRole(
                    null,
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
            key: 'name',
            label: 'User',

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
                                row.email
                            }
                        </p>

                    </div>
                ),
        },


        {
            key: 'role',
            label: 'System Role',

            render:
                value => (

                    <span
                        className={
                            `rounded-full px-2.5 py-1 text-xs font-black capitalize ${
                                value === 'admin'
                                    ? 'bg-purple-50 text-purple-700'
                                    : 'bg-slate-100 text-slate-700'
                            }`
                        }
                    >
                        {
                            value
                        }
                    </span>
                ),
        },


        {
            key: 'roles',
            label: 'Business Roles',

            render:
                value => (

                    <div className="flex max-w-sm flex-wrap gap-1.5">

                        {
                            value?.length
                                ? value.map(
                                    role => (

                                        <span
                                            key={
                                                role.id
                                            }
                                            className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700"
                                        >
                                            {
                                                role.display_name
                                                ??
                                                roleLabel(
                                                    role.name,
                                                )
                                            }
                                        </span>
                                    )
                                )
                                : (

                                    <span className="text-xs text-slate-400">
                                        None
                                    </span>
                                )
                        }

                    </div>
                ),
        },


        {
            key: 'country',
            label: 'Country',

            render:
                value =>
                    value
                    ||
                    '—',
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
                                openUser(
                                    row,
                                )
                        }
                        className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-3 py-2 text-xs font-bold text-white transition hover:bg-slate-800"
                    >

                        <Eye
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
                title="Manage Users"
            />


            {/* HEADER */}

            <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

                <div>

                    <h1 className="text-2xl font-black text-slate-950">
                        Users
                    </h1>

                </div>


                <button
                    type="button"
                    onClick={
                        () => {

                            setCreateForm(
                                emptyCreateForm,
                            );

                            setShowingCreate(
                                true,
                            );

                            setSuccess(
                                null,
                            );

                            setError(
                                null,
                            );
                        }
                    }
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-700"
                >

                    <Plus
                        size={17}
                    />

                    Add User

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

            <div className="mb-5 grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:grid-cols-[1fr_190px_220px]">

                <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3">

                    <Search
                        size={18}
                        className="shrink-0 text-slate-400"
                    />

                    <input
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
                        placeholder="Search name, email, phone, NIC/passport or country..."
                        className="w-full border-0 bg-transparent py-3 text-sm focus:ring-0"
                    />

                </div>


                <select
                    value={
                        systemRole
                    }
                    onChange={
                        event => {

                            setSystemRole(
                                event.target.value,
                            );

                            setPage(
                                1,
                            );
                        }
                    }
                    className={inputClass}
                >

                    <option value="">
                        All system roles
                    </option>

                    <option value="user">
                        Users
                    </option>

                    <option value="admin">
                        Administrators
                    </option>

                </select>


                <select
                    value={
                        businessRole
                    }
                    onChange={
                        event => {

                            setBusinessRole(
                                event.target.value,
                            );

                            setPage(
                                1,
                            );
                        }
                    }
                    className={inputClass}
                >

                    <option value="">
                        All business roles
                    </option>

                    {
                        BUSINESS_ROLES.map(
                            role => (

                                <option
                                    key={
                                        role.value
                                    }
                                    value={
                                        role.value
                                    }
                                >
                                    {
                                        role.label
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


            {/* CREATE USER MODAL */}

            {
                showingCreate
                &&
                (

                    <Modal
                        title="Add User"
                        onClose={
                            () =>
                                setShowingCreate(
                                    false,
                                )
                        }
                    >

                        <form
                            onSubmit={
                                submitCreate
                            }
                            className="space-y-6"
                        >

                            <UserIdentityFields
                                form={
                                    createForm
                                }
                                updateField={
                                    updateCreateField
                                }
                            />


                            <div className="grid gap-5 md:grid-cols-2">

                                <Field
                                    label="Password *"
                                >

                                    <input
                                        type="password"
                                        minLength={8}
                                        value={
                                            createForm.password
                                        }
                                        onChange={
                                            event =>
                                                updateCreateField(
                                                    'password',
                                                    event.target.value,
                                                )
                                        }
                                        className={inputClass}
                                        required
                                    />

                                </Field>


                                <Field
                                    label="Confirm Password *"
                                >

                                    <input
                                        type="password"
                                        minLength={8}
                                        value={
                                            createForm.password_confirmation
                                        }
                                        onChange={
                                            event =>
                                                updateCreateField(
                                                    'password_confirmation',
                                                    event.target.value,
                                                )
                                        }
                                        className={inputClass}
                                        required
                                    />

                                </Field>

                            </div>


                            <FormActions
                                saving={
                                    creating
                                }
                                saveText="Create User"
                                onCancel={
                                    () =>
                                        setShowingCreate(
                                            false,
                                        )
                                }
                            />

                        </form>

                    </Modal>
                )
            }


            {/* USER DETAILS */}

            {
                selectedUser
                &&
                (

                    <Modal
                        title="Manage User"
                        wide
                        onClose={
                            closeUser
                        }
                    >

                        {
                            selectedUserLoading
                                ? (

                                    <div className="py-16 text-center">

                                        <Loader2
                                            size={30}
                                            className="mx-auto animate-spin text-blue-600"
                                        />

                                    </div>
                                )
                                : (

                                    <UserManager
                                        data={
                                            selectedUser
                                        }
                                        editingUser={
                                            editingUser
                                        }
                                        editForm={
                                            editForm
                                        }
                                        updatingUser={
                                            updatingUser
                                        }
                                        deletingUser={
                                            deletingUser
                                        }
                                        showingGrantRole={
                                            showingGrantRole
                                        }
                                        grantForm={
                                            grantForm
                                        }
                                        grantingRole={
                                            grantingRole
                                        }
                                        grantError={
                                            grantError
                                        }
                                        revokingRole={
                                            revokingRole
                                        }
                                        roleLabel={
                                            roleLabel
                                        }
                                        hasRole={
                                            hasRole
                                        }
                                        openEditUser={
                                            openEditUser
                                        }
                                        setEditingUser={
                                            setEditingUser
                                        }
                                        updateEditField={
                                            updateEditField
                                        }
                                        submitEditUser={
                                            submitEditUser
                                        }
                                        deleteSelectedUser={
                                            deleteSelectedUser
                                        }
                                        openGrantRole={
                                            openGrantRole
                                        }
                                        closeGrantRole={
                                            closeGrantRole
                                        }
                                        updateGrantField={
                                            updateGrantField
                                        }
                                        submitGrantRole={
                                            submitGrantRole
                                        }
                                        revokeRole={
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
| USER MANAGER
|--------------------------------------------------------------------------
*/

function UserManager({
    data,
    editingUser,
    editForm,
    updatingUser,
    deletingUser,
    showingGrantRole,
    grantForm,
    grantingRole,
    grantError,
    revokingRole,
    roleLabel,
    hasRole,
    openEditUser,
    setEditingUser,
    updateEditField,
    submitEditUser,
    deleteSelectedUser,
    openGrantRole,
    closeGrantRole,
    updateGrantField,
    submitGrantRole,
    revokeRole,
}) {

    const user =
        data.user;


    if (
        editingUser
        &&
        editForm
    ) {

        return (

            <form
                onSubmit={
                    submitEditUser
                }
                className="space-y-6"
            >

                <UserIdentityFields
                    form={
                        editForm
                    }
                    updateField={
                        updateEditField
                    }
                />


                <FormActions
                    saving={
                        updatingUser
                    }
                    saveText="Save Changes"
                    onCancel={
                        () =>
                            setEditingUser(
                                false,
                            )
                    }
                />

            </form>
        );
    }


    if (
        showingGrantRole
    ) {

        return (

            <GrantRoleForm
                user={
                    user
                }
                form={
                    grantForm
                }
                saving={
                    grantingRole
                }
                error={
                    grantError
                }
                hasRole={
                    hasRole
                }
                updateField={
                    updateGrantField
                }
                onSubmit={
                    submitGrantRole
                }
                onCancel={
                    closeGrantRole
                }
            />
        );
    }


    return (

        <div>


            {/* ACCOUNT */}

            <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-6 sm:flex-row sm:items-start">

                <div>

                    <div className="flex items-center gap-3">

                        <div className="rounded-xl bg-slate-100 p-3 text-slate-600">

                            <UserRound
                                size={22}
                            />

                        </div>


                        <div>

                            <h2 className="text-xl font-black text-slate-950">
                                {
                                    user.name
                                }
                            </h2>

                            <p className="text-sm text-slate-500">
                                {
                                    user.email
                                }
                            </p>

                        </div>

                    </div>

                </div>


                <span
                    className={
                        `w-fit rounded-full px-3 py-1.5 text-xs font-black uppercase ${
                            user.role === 'admin'
                                ? 'bg-purple-50 text-purple-700'
                                : 'bg-slate-100 text-slate-700'
                        }`
                    }
                >
                    {
                        user.role
                    }
                </span>

            </div>


            {/* IDENTITY */}

            <section className="py-6">

                <div className="mb-4 flex items-center justify-between gap-4">

                    <h3 className="font-black text-slate-900">
                        User Details
                    </h3>


                    <button
                        type="button"
                        onClick={
                            openEditUser
                        }
                        className="inline-flex items-center gap-2 rounded-xl bg-blue-50 px-3 py-2 text-sm font-bold text-blue-700 transition hover:bg-blue-100"
                    >

                        <Pencil
                            size={15}
                        />

                        Edit

                    </button>

                </div>


                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

                    <Info
                        label="Phone"
                        value={
                            user.phone_number
                        }
                    />

                    <Info
                        label="NIC / Passport"
                        value={
                            user.nic_passport_number
                        }
                    />

                    <Info
                        label="Date of Birth"
                        value={
                            user.date_of_birth
                        }
                    />

                    <Info
                        label="Gender"
                        value={
                            user.gender
                                ?.replaceAll(
                                    '_',
                                    ' ',
                                )
                        }
                    />

                    <Info
                        label="Country"
                        value={
                            user.country
                        }
                    />

                </div>


                <div className="mt-5">

                    <Info
                        label="Residential Address"
                        value={
                            user.residential_address
                        }
                    />

                </div>


                <div className="mt-5">

                    {
                        data.business_identity_complete
                            ? (

                                <span className="inline-flex items-center gap-2 rounded-xl bg-green-50 px-3 py-2 text-sm font-bold text-green-700">

                                    <BadgeCheck
                                        size={16}
                                    />

                                    Business identity complete

                                </span>
                            )
                            : (

                                <div>

                                    <span className="inline-flex items-center gap-2 rounded-xl bg-amber-50 px-3 py-2 text-sm font-bold text-amber-700">

                                        <CircleAlert
                                            size={16}
                                        />

                                        Business identity incomplete

                                    </span>


                                    {
                                        data.missing_business_identity_fields?.length > 0
                                        &&
                                        (

                                            <p className="mt-2 text-xs text-slate-500">
                                                Missing: {
                                                    data
                                                        .missing_business_identity_fields
                                                        .map(
                                                            field =>
                                                                field.replaceAll(
                                                                    '_',
                                                                    ' ',
                                                                ),
                                                        )
                                                        .join(', ')
                                                }
                                            </p>
                                        )
                                    }

                                </div>
                            )
                    }

                </div>

            </section>


            {/* BUSINESS ROLES */}

            {
                user.role !== 'admin'
                &&
                (

                    <section className="border-t border-slate-100 py-6">

                        <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">

                            <div>

                                <h3 className="font-black text-slate-900">
                                    Business Roles
                                </h3>

                                <p className="mt-1 text-xs text-slate-500">
                                    Each role has its own BusinessProfile and listings.
                                </p>

                            </div>


                            <button
                                type="button"
                                onClick={
                                    openGrantRole
                                }
                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-slate-800"
                            >

                                <BriefcaseBusiness
                                    size={16}
                                />

                                Grant Business Role

                            </button>

                        </div>


                        {
                            user.business_profiles?.length
                                ? (

                                    <div className="space-y-3">

                                        {
                                            user.business_profiles.map(
                                                profile => (

                                                    <div
                                                        key={
                                                            profile.id
                                                        }
                                                        className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center"
                                                    >

                                                        <div>

                                                            <p className="font-bold text-slate-900">
                                                                {
                                                                    profile.role?.display_name
                                                                    ??
                                                                    roleLabel(
                                                                        profile.role?.name,
                                                                    )
                                                                }
                                                            </p>

                                                            <p className="mt-1 text-sm text-slate-600">
                                                                {
                                                                    profile.display_name
                                                                }
                                                            </p>

                                                        </div>


                                                        <button
                                                            type="button"
                                                            disabled={
                                                                revokingRole
                                                                ===
                                                                profile.role?.name
                                                            }
                                                            onClick={
                                                                () =>
                                                                    revokeRole(
                                                                        profile.role?.name,
                                                                    )
                                                            }
                                                            className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 px-4 py-2.5 text-sm font-bold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                                                        >

                                                            {
                                                                revokingRole
                                                                ===
                                                                profile.role?.name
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

                                                            Revoke Role

                                                        </button>

                                                    </div>
                                                )
                                            )
                                        }

                                    </div>
                                )
                                : (

                                    <div className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
                                        This user does not currently hold a business role.
                                    </div>
                                )
                        }

                    </section>
                )
            }


            {/* DELETE */}

            {
                user.role !== 'admin'
                &&
                (

                    <section className="border-t border-slate-100 pt-6">

                        <button
                            type="button"
                            disabled={
                                deletingUser
                            }
                            onClick={
                                deleteSelectedUser
                            }
                            className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 px-4 py-3 text-sm font-bold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                        >

                            {
                                deletingUser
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

                            Delete User

                        </button>

                    </section>
                )
            }

        </div>
    );
}


/*
|--------------------------------------------------------------------------
| GRANT ROLE FORM
|--------------------------------------------------------------------------
*/

function GrantRoleForm({
    user,
    form,
    saving,
    error,
    hasRole,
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

                <h3 className="text-lg font-black text-slate-900">
                    Grant Business Role
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                    Grant a new business capability to {user.name}.
                </p>

            </div>


            {
                error
                &&
                (

                    <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700">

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


            <Field
                label="Business Role *"
            >

                <select
                    value={
                        form.role
                    }
                    onChange={
                        event =>
                            updateField(
                                'role',
                                event.target.value,
                            )
                    }
                    className={inputClass}
                    required
                >

                    <option value="">
                        Select role
                    </option>

                    {
                        BUSINESS_ROLES.map(
                            role => (

                                <option
                                    key={
                                        role.value
                                    }
                                    value={
                                        role.value
                                    }
                                    disabled={
                                        hasRole(
                                            user,
                                            role.value,
                                        )
                                    }
                                >
                                    {
                                        role.label
                                    }
                                    {
                                        hasRole(
                                            user,
                                            role.value,
                                        )
                                            ? ' — already held'
                                            : ''
                                    }
                                </option>
                            )
                        )
                    }

                </select>

            </Field>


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
                        className={inputClass}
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
                        className={inputClass}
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
                        className={inputClass}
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
                    className={inputClass}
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
                    className={inputClass}
                />

            </Field>


            <Field
                label="Supporting Document"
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


            <FormActions
                saving={
                    saving
                }
                saveText="Grant Role"
                onCancel={
                    onCancel
                }
            />

        </form>
    );
}


/*
|--------------------------------------------------------------------------
| USER FIELDS
|--------------------------------------------------------------------------
*/

function UserIdentityFields({
    form,
    updateField,
}) {

    return (

        <>

            <div className="grid gap-5 md:grid-cols-2">

                <Field
                    label="Name *"
                >

                    <input
                        type="text"
                        value={
                            form.name
                        }
                        onChange={
                            event =>
                                updateField(
                                    'name',
                                    event.target.value,
                                )
                        }
                        className={inputClass}
                        required
                    />

                </Field>


                <Field
                    label="Email *"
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
                        required
                    />

                </Field>


                <Field
                    label="Phone Number"
                >

                    <input
                        type="text"
                        value={
                            form.phone_number
                        }
                        onChange={
                            event =>
                                updateField(
                                    'phone_number',
                                    event.target.value,
                                )
                        }
                        className={inputClass}
                    />

                </Field>


                <Field
                    label="NIC / Passport Number"
                >

                    <input
                        type="text"
                        value={
                            form.nic_passport_number
                        }
                        onChange={
                            event =>
                                updateField(
                                    'nic_passport_number',
                                    event.target.value,
                                )
                        }
                        className={inputClass}
                    />

                </Field>


                <Field
                    label="Date of Birth"
                >

                    <input
                        type="date"
                        value={
                            form.date_of_birth
                        }
                        onChange={
                            event =>
                                updateField(
                                    'date_of_birth',
                                    event.target.value,
                                )
                        }
                        className={inputClass}
                    />

                </Field>


                <Field
                    label="Gender"
                >

                    <select
                        value={
                            form.gender
                        }
                        onChange={
                            event =>
                                updateField(
                                    'gender',
                                    event.target.value,
                                )
                        }
                        className={inputClass}
                    >

                        <option value="">
                            Not specified
                        </option>

                        <option value="male">
                            Male
                        </option>

                        <option value="female">
                            Female
                        </option>

                        <option value="other">
                            Other
                        </option>

                        <option value="prefer_not_to_say">
                            Prefer not to say
                        </option>

                    </select>

                </Field>


                <Field
                    label="Country"
                >

                    <input
                        type="text"
                        value={
                            form.country
                        }
                        onChange={
                            event =>
                                updateField(
                                    'country',
                                    event.target.value,
                                )
                        }
                        className={inputClass}
                    />

                </Field>



            </div>


            <Field
                label="Residential Address"
            >

                <textarea
                    rows={3}
                    value={
                        form.residential_address
                    }
                    onChange={
                        event =>
                            updateField(
                                'residential_address',
                                event.target.value,
                            )
                    }
                    className={inputClass}
                />

            </Field>

        </>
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
    wide = false,
}) {

    return (

        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-4">

            <div
                className={
                    `max-h-[92vh] w-full overflow-y-auto rounded-2xl bg-white shadow-2xl ${
                        wide
                            ? 'max-w-5xl'
                            : 'max-w-3xl'
                    }`
                }
            >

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


function FormActions({
    saving,
    saveText,
    onCancel,
}) {

    return (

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
                    saveText
                }

            </button>

        </div>
    );
}