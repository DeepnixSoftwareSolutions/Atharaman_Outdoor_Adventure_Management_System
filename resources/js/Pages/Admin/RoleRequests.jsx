import {
    Head,
} from '@inertiajs/react';

import {
    BadgeCheck,
    CheckCircle2,
    CircleAlert,
    ExternalLink,
    Eye,
    FileText,
    Loader2,
    Search,
    UserRound,
    X,
    XCircle,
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


const STATUS_OPTIONS = [
    {
        value: 'pending',
        label: 'Pending',
    },
    {
        value: 'approved',
        label: 'Approved',
    },
    {
        value: 'declined',
        label: 'Declined',
    },
    {
        value: 'all',
        label: 'All',
    },
];


export default function RoleRequests() {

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
        status,
        setStatus,
    ] =
        useState('pending');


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
    | REVIEW STATE
    |--------------------------------------------------------------------------
    */

    const [
        selectedRequest,
        setSelectedRequest,
    ] =
        useState(null);


    const [
        adminNotes,
        setAdminNotes,
    ] =
        useState('');


    const [
        reviewError,
        setReviewError,
    ] =
        useState(null);


    const [
        reviewing,
        setReviewing,
    ] =
        useState(false);


    /*
    |--------------------------------------------------------------------------
    | LOAD REQUESTS
    |--------------------------------------------------------------------------
    */

    const loadRequests =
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
                    await adminApi
                        .roleRequests({

                            page,

                            status,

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

            const timer =
                setTimeout(
                    loadRequests,
                    250,
                );


            return () =>
                clearTimeout(
                    timer,
                );

        },
        [
            page,
            status,
            search,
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
        request =>
            request?.role?.display_name
            ??
            request?.role?.name
                ?.replaceAll(
                    '_',
                    ' ',
                )
            ??
            'Unknown role';


    /*
    |--------------------------------------------------------------------------
    | OPEN / CLOSE REVIEW
    |--------------------------------------------------------------------------
    */

    const openRequest =
        request => {

            setSelectedRequest(
                request,
            );

            setAdminNotes(
                request.admin_notes
                ??
                '',
            );

            setReviewError(
                null,
            );

            setError(
                null,
            );

            setSuccess(
                null,
            );
        };


    const closeRequest =
        () => {

            setSelectedRequest(
                null,
            );

            setAdminNotes(
                '',
            );

            setReviewError(
                null,
            );
        };


    /*
    |--------------------------------------------------------------------------
    | REVIEW REQUEST
    |--------------------------------------------------------------------------
    */

    const reviewRequest =
        async decision => {

            if (
                !selectedRequest
            ) {

                return;
            }


            const approving =
                decision === 'approved';


            const confirmed =
                await confirm({

                    title:
                        approving
                            ? 'Approve Role Request?'
                            : 'Decline Role Request?',

                    message:
                        approving
                            ? `Approve this ${roleLabel(selectedRequest)} request?\n\nThe business role and BusinessProfile will be created for this user.`
                            : `Decline this ${roleLabel(selectedRequest)} request?\n\nThe user will not receive this business role.`,

                    confirmText:
                        approving
                            ? 'Approve Request'
                            : 'Decline Request',

                    variant:
                        approving
                            ? 'default'
                            : 'warning',
                });


            if (
                !confirmed
            ) {

                return;
            }


            try {

                setReviewing(
                    true,
                );

                setReviewError(
                    null,
                );


                const {
                    data,
                } =
                    await adminApi
                        .reviewRequest(
                            selectedRequest.id,
                            {
                                status:
                                    decision,

                                admin_notes:
                                    adminNotes.trim()
                                    ||
                                    null,
                            },
                        );


                setSuccess(
                    data.message
                    ??
                    `Role request ${decision} successfully.`,
                );


                closeReview();


                await load();

            }
            catch (
                requestError
            ) {

                setReviewError(
                    messageFromError(
                        requestError,
                    ),
                );

            }
            finally {

                setReviewing(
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
            key: 'user',
            label: 'Applicant',

            render:
                user => (

                    <div>

                        <p className="font-bold text-slate-900">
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
            key: 'role',
            label: 'Business Role',

            render:
                role => (

                    <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-bold capitalize text-blue-700">
                        {
                            role?.display_name
                            ??
                            role?.name
                                ?.replaceAll(
                                    '_',
                                    ' ',
                                )
                            ??
                            '—'
                        }
                    </span>
                ),
        },


        {
            key: 'display_name',
            label: 'Display Name',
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
            key: 'status',
            label: 'Status',

            render:
                value => (

                    <StatusBadge
                        status={
                            value
                        }
                    />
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
                                openRequest(
                                    row,
                                )
                        }
                        className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-3 py-2 text-xs font-bold text-white transition hover:bg-slate-800"
                    >

                        <Eye
                            size={14}
                        />

                        View

                    </button>
                ),
        },
    ];


    return (

        <AdminLayout>

            <Head
                title="Role Requests"
            />


            {/* HEADER */}

            <div className="mb-6">

                <h1 className="text-2xl font-black text-slate-950">
                    Role Requests
                </h1>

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

            <div className="mb-5 grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:grid-cols-[1fr_220px]">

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
                        placeholder="Search applicant, email, display name or role..."
                        className="w-full border-0 bg-transparent py-3 text-sm focus:ring-0"
                    />

                </div>


                <select
                    value={
                        status
                    }
                    onChange={
                        event => {

                            setStatus(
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

                    {
                        STATUS_OPTIONS.map(
                            option => (

                                <option
                                    key={
                                        option.value
                                    }
                                    value={
                                        option.value
                                    }
                                >
                                    {
                                        option.label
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


            {/* REVIEW MODAL */}

            {
                selectedRequest
                &&
                (

                    <Modal
                        title="Role Request Details"
                        onClose={
                            closeRequest
                        }
                    >

                        <RequestDetails
                            request={
                                selectedRequest
                            }
                            adminNotes={
                                adminNotes
                            }
                            setAdminNotes={
                                setAdminNotes
                            }
                            reviewError={
                                reviewError
                            }
                            reviewing={
                                reviewing
                            }
                            roleLabel={
                                roleLabel
                            }
                            onApprove={
                                () =>
                                    reviewRequest(
                                        'approved',
                                    )
                            }
                            onDecline={
                                () =>
                                    reviewRequest(
                                        'declined',
                                    )
                            }
                        />

                    </Modal>
                )
            }

        </AdminLayout>
    );
}


/*
|--------------------------------------------------------------------------
| REQUEST DETAILS
|--------------------------------------------------------------------------
*/

function RequestDetails({
    request,
    adminNotes,
    setAdminNotes,
    reviewError,
    reviewing,
    roleLabel,
    onApprove,
    onDecline,
}) {

    const user =
        request.user;


    const pending =
        request.status
        ===
        'pending';


    return (

        <div className="space-y-7">


            {/* APPLICANT */}

            <section>

                <div className="mb-4 flex items-center gap-3">

                    <div className="rounded-xl bg-slate-100 p-3 text-slate-600">

                        <UserRound
                            size={21}
                        />

                    </div>


                    <div>

                        <h3 className="font-black text-slate-950">
                            {
                                user?.name
                                ??
                                'Unknown Applicant'
                            }
                        </h3>

                        <p className="text-sm text-slate-500">
                            {
                                user?.email
                                ??
                                '—'
                            }
                        </p>

                    </div>

                </div>


                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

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

                    <Info
                        label="Requested Role"
                        value={
                            roleLabel(
                                request,
                            )
                        }
                    />

                </div>


                <div className="mt-5">

                    <Info
                        label="Residential Address"
                        value={
                            user?.residential_address
                        }
                    />

                </div>

            </section>


            {/* APPLICATION */}

            <section className="border-t border-slate-100 pt-6">

                <div className="mb-4 flex items-center justify-between gap-4">

                    <h3 className="font-black text-slate-900">
                        Application Details
                    </h3>


                    <StatusBadge
                        status={
                            request.status
                        }
                    />

                </div>


                <div className="grid gap-5 sm:grid-cols-2">

                    <Info
                        label="Display Name"
                        value={
                            request.display_name
                        }
                    />

                    <Info
                        label="Business Email"
                        value={
                            request.business_email
                        }
                    />

                    <Info
                        label="Contact Number"
                        value={
                            request.contact_number
                        }
                    />

                    <Info
                        label="WhatsApp Number"
                        value={
                            request.whatsapp_number
                        }
                    />

                </div>


                <div className="mt-5">

                    <Info
                        label="Description"
                        value={
                            request.description
                        }
                        preserveCase
                    />

                </div>


                <div className="mt-5">

                    <Info
                        label="Qualifications"
                        value={
                            request.qualifications
                        }
                        preserveCase
                    />

                </div>


                <div className="mt-5">

                    <p className="text-xs font-black uppercase tracking-wide text-slate-400">
                        Supporting Document
                    </p>


                    {
                        request.document_url
                            ? (

                                <a
                                    href={
                                        request.document_url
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
                                    No document available.
                                </p>
                            )
                    }

                </div>

            </section>


            {/* ADMIN REVIEW */}

            <section className="border-t border-slate-100 pt-6">

                <h3 className="font-black text-slate-900">
                    Admin Review
                </h3>


                {
                    reviewError
                    &&
                    (

                        <div className="mt-4 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700">

                            <CircleAlert
                                size={18}
                                className="mt-0.5 shrink-0"
                            />

                            <span>
                                {
                                    reviewError
                                }
                            </span>

                        </div>
                    )
                }


                <div className="mt-4">

                    <label className="block">

                        <span className="text-sm font-black text-slate-700">
                            Admin Notes
                        </span>

                        <textarea
                            rows={4}
                            value={
                                adminNotes
                            }
                            onChange={
                                event =>
                                    setAdminNotes(
                                        event.target.value,
                                    )
                            }
                            disabled={
                                !pending
                                ||
                                reviewing
                            }
                            placeholder="Optional note about the decision..."
                            className={`${inputClass} mt-2 disabled:bg-slate-50 disabled:text-slate-500`}
                        />

                    </label>

                </div>


                {
                    pending
                        ? (

                            <div className="mt-6 grid gap-3 border-t border-slate-100 pt-6 sm:grid-cols-2">

                                <button
                                    type="button"
                                    disabled={
                                        reviewing
                                    }
                                    onClick={
                                        onApprove
                                    }
                                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                                >

                                    {
                                        reviewing
                                            ? (

                                                <Loader2
                                                    size={17}
                                                    className="animate-spin"
                                                />
                                            )
                                            : (

                                                <CheckCircle2
                                                    size={17}
                                                />
                                            )
                                    }

                                    Approve Request

                                </button>


                                <button
                                    type="button"
                                    disabled={
                                        reviewing
                                    }
                                    onClick={
                                        onDecline
                                    }
                                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 px-5 py-3 text-sm font-bold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                                >

                                    <XCircle
                                        size={17}
                                    />

                                    Decline Request

                                </button>

                            </div>
                        )
                        : (

                            <div className="mt-5 rounded-xl bg-slate-50 p-4">

                                <p className="text-sm font-bold text-slate-700">
                                    This request has already been {
                                        request.status
                                    }.
                                </p>


                                {
                                    request.admin_notes
                                    &&
                                    (

                                        <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                                            {
                                                request.admin_notes
                                            }
                                        </p>
                                    )
                                }

                            </div>
                        )
                }

            </section>

        </div>
    );
}


/*
|--------------------------------------------------------------------------
| STATUS
|--------------------------------------------------------------------------
*/

function StatusBadge({
    status,
}) {

    const styles = {

        pending:
            'bg-amber-50 text-amber-700',

        approved:
            'bg-emerald-50 text-emerald-700',

        declined:
            'bg-red-50 text-red-700',
    };


    return (

        <span
            className={
                `inline-flex w-fit rounded-full px-2.5 py-1 text-xs font-black capitalize ${
                    styles[status]
                    ??
                    'bg-slate-100 text-slate-700'
                }`
            }
        >
            {
                status
                ??
                'unknown'
            }
        </span>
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