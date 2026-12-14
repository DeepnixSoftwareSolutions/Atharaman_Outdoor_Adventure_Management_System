import {
    Head,
} from '@inertiajs/react';

import {
    CircleAlert,
    Eye,
    Loader2,
    MessageSquareText,
    Search,
    Star,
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


const inputClass =
    'block w-full rounded-xl border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500';


const ENTITY_OPTIONS = [
    [
        '',
        'All Entity Types',
    ],
    [
        'location',
        'Location',
    ],
    [
        'guide',
        'Guide',
    ],
    [
        'accommodation',
        'Accommodation',
    ],
    [
        'restaurant',
        'Restaurant & Cafe',
    ],
    [
        'vehicle',
        'Vehicle',
    ],
    [
        'shop_item',
        'Shop Item',
    ],
];


const RATING_OPTIONS = [
    [
        '',
        'All Ratings',
    ],
    [
        '5',
        '5 Stars',
    ],
    [
        '4',
        '4 Stars',
    ],
    [
        '3',
        '3 Stars',
    ],
    [
        '2',
        '2 Stars',
    ],
    [
        '1',
        '1 Star',
    ],
];


export default function Reviews() {

    const confirm =
        useConfirm();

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
        entityType,
        setEntityType,
    ] =
        useState('');


    const [
        rating,
        setRating,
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


    const load =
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
                        .reviews({

                            page,

                            search:
                                search.trim()
                                ||
                                undefined,

                            entity_type:
                                entityType
                                ||
                                undefined,

                            rating:
                                rating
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
            entityType,
            rating,
        ],
    );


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
                        .review(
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


    const remove =
        async review => {

            const confirmed =
                await confirm({

                    title:
                        'Delete Review?',

                    message:
                        `This review will be permanently removed.\n\nReviewer: ${review.user?.name ?? 'Unknown'}\nRating: ${review.rating}/5`,

                    confirmText:
                        'Delete Review',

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
                    await adminApi
                        .deleteReview(
                            review.id,
                        );


                setViewing(
                    null,
                );


                setSuccess(
                    data.message
                    ??
                    'Review deleted successfully.',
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


    const columns =
        useMemo(
            () => [

                {
                    key:
                        'user',

                    label:
                        'Reviewer',

                    render:
                        user => (

                            <div>

                                <p className="font-semibold text-slate-900">
                                    {
                                        user?.name
                                        ??
                                        'Unknown User'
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
                    key:
                        'reviewable',

                    label:
                        'Listing',

                    render:
                        (
                            entity,
                            row,
                        ) => (

                            <p className="max-w-56 truncate font-semibold text-slate-800">
                                {
                                    reviewableName(
                                        entity,
                                        row.reviewable_type,
                                    )
                                }
                            </p>
                        ),
                },


                {
                    key:
                        'reviewable_type',

                    label:
                        'Entity Type',

                    render:
                        value => (

                            <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700">
                                {
                                    reviewableTypeLabel(
                                        value,
                                    )
                                }
                            </span>
                        ),
                },


                {
                    key:
                        'rating',

                    label:
                        'Rating',

                    render:
                        value => (

                            <div className="flex items-center gap-1.5">

                                <Star
                                    size={15}
                                    className="fill-current text-amber-500"
                                />

                                <span className="font-bold text-slate-800">
                                    {
                                        value
                                    } / 5
                                </span>

                            </div>
                        ),
                },


                {
                    key:
                        'created_at',

                    label:
                        'Created',

                    render:
                        value =>
                            formatDate(
                                value,
                            ),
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

                            <div className="flex gap-2">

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
                                            remove(
                                                row,
                                            )
                                    }
                                    className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-2 text-xs font-bold text-red-600 transition hover:bg-red-50"
                                >

                                    <Trash2
                                        size={14}
                                    />

                                    Delete

                                </button>

                            </div>
                        ),
                },
            ],
            [],
        );


    return (

        <AdminLayout>

            <Head
                title="Reviews"
            />


            <div className="mb-6 flex items-center gap-3">

                <div className="rounded-xl bg-blue-50 p-3 text-blue-600">

                    <MessageSquareText
                        size={22}
                    />

                </div>


                <h1 className="text-2xl font-black text-slate-950">
                    Reviews
                </h1>

            </div>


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


            <div className="mb-5 grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:grid-cols-[1fr_220px_180px]">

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
                        placeholder="Search reviewer or comment..."
                        className="w-full border-0 bg-transparent py-3 text-sm focus:ring-0"
                    />

                </div>


                <select
                    value={
                        entityType
                    }
                    onChange={
                        event => {

                            setEntityType(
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
                        ENTITY_OPTIONS.map(
                            ([
                                value,
                                label,
                            ]) => (

                                <option
                                    key={
                                        value
                                    }
                                    value={
                                        value
                                    }
                                >
                                    {
                                        label
                                    }
                                </option>
                            )
                        )
                    }

                </select>


                <select
                    value={
                        rating
                    }
                    onChange={
                        event => {

                            setRating(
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
                        RATING_OPTIONS.map(
                            ([
                                value,
                                label,
                            ]) => (

                                <option
                                    key={
                                        value
                                    }
                                    value={
                                        value
                                    }
                                >
                                    {
                                        label
                                    }
                                </option>
                            )
                        )
                    }

                </select>

            </div>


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


            {
                viewing
                &&
                (

                    <Modal
                        title="Review Details"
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

                                    <ReviewDetails
                                        review={
                                            viewing
                                        }
                                        deleting={
                                            deleting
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


function ReviewDetails({
    review,
    deleting,
    onDelete,
}) {

    return (

        <div className="space-y-7">

            <DetailSection
                title="Review"
            >

                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

                    <Info
                        label="Rating"
                        value={`${review.rating} / 5`}
                    />

                    <Info
                        label="Listing Type"
                        value={
                            reviewableTypeLabel(
                                review.reviewable_type,
                            )
                        }
                    />

                    <Info
                        label="Listing"
                        value={
                            reviewableName(
                                review.reviewable,
                                review.reviewable_type,
                            )
                        }
                    />

                </div>

            </DetailSection>


            <DetailSection
                title="Comment"
            >

                <LongText
                    value={
                        review.comment
                    }
                />

            </DetailSection>


            <DetailSection
                title="Reviewer"
            >

                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

                    <Info
                        label="Name"
                        value={
                            review.user?.name
                        }
                    />

                    <Info
                        label="Email"
                        value={
                            review.user?.email
                        }
                    />

                    <Info
                        label="Phone"
                        value={
                            review.user?.phone_number
                        }
                    />

                </div>

            </DetailSection>


            <DetailSection
                title="Record Information"
            >

                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

                    <Info
                        label="Review ID"
                        value={
                            review.id
                        }
                    />

                    <Info
                        label="Created"
                        value={
                            formatDateTime(
                                review.created_at,
                            )
                        }
                    />

                    <Info
                        label="Last Updated"
                        value={
                            formatDateTime(
                                review.updated_at,
                            )
                        }
                    />

                </div>

            </DetailSection>


            <div className="border-t border-slate-100 pt-6">

                <button
                    type="button"
                    disabled={
                        deleting
                    }
                    onClick={
                        onDelete
                    }
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 px-4 py-3 text-sm font-bold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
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

                    Delete Review

                </button>

            </div>

        </div>
    );
}


function reviewableTypeLabel(
    value,
) {

    const type =
        String(
            value
            ??
            '',
        )
            .split('\\')
            .pop();


    return {
        Location:
            'Location',

        Guide:
            'Guide',

        Accommodation:
            'Accommodation',

        Restaurant:
            'Restaurant & Cafe',

        Vehicle:
            'Vehicle',

        ShopItem:
            'Shop Item',
    }[
        type
    ]
        ??
        type
        ??
        'Unknown';
}


function reviewableName(
    entity,
    type,
) {

    if (
        !entity
    ) {

        return 'Deleted / unavailable entity';
    }


    const normalized =
        reviewableTypeLabel(
            type,
        );


    if (
        normalized === 'Location'
    ) {

        return entity.name
            ??
            `Location #${entity.id}`;
    }


    if (
        normalized === 'Guide'
    ) {

        return entity.business_profile?.display_name
            ??
            `Guide #${entity.id}`;
    }


    if (
        normalized === 'Accommodation'
    ) {

        return entity.accommodation_name
            ??
            `Accommodation #${entity.id}`;
    }


    if (
        normalized === 'Restaurant'
    ) {

        return entity.restaurant_name
            ??
            `Restaurant #${entity.id}`;
    }


    if (
        normalized === 'Vehicle'
    ) {

        return entity.vehicle_make_model
            ??
            `Vehicle #${entity.id}`;
    }


    if (
        normalized === 'Shop Item'
    ) {

        return entity.item_name
            ??
            `Shop Item #${entity.id}`;
    }


    return `Entity #${entity.id}`;
}


function formatDate(
    value,
) {

    if (
        !value
    ) {

        return '—';
    }


    const date =
        new Date(
            value,
        );


    return Number.isNaN(
        date.getTime(),
    )
        ? value
        : date.toLocaleDateString();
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
                            No comment provided.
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

            <CircleAlert
                size={18}
                className="shrink-0"
            />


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

            <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white shadow-2xl">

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