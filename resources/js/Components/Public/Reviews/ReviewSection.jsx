import {
    Loader2,
    MessageSquare,
    Star,
} from 'lucide-react';

import axios from 'axios';

import {
    useEffect,
    useMemo,
    useState,
} from 'react';


function RatingStars({
    value,
    onChange = null,
    size = 20,
}) {

    return (

        <div className="flex gap-1">

            {
                [
                    1,
                    2,
                    3,
                    4,
                    5,
                ].map(
                    number => (

                        <button
                            key={
                                number
                            }
                            type="button"
                            disabled={
                                !onChange
                            }
                            onClick={
                                () =>
                                    onChange?.(
                                        number
                                    )
                            }
                            className={
                                onChange
                                    ? 'transition hover:scale-110'
                                    : 'cursor-default'
                            }
                        >

                            <Star
                                size={
                                    size
                                }
                                className={
                                    number <=
                                    value
                                        ? 'fill-orange-400 text-orange-400'
                                        : 'text-slate-300'
                                }
                            />

                        </button>
                    )
                )
            }

        </div>
    );
}


export default function ReviewSection({
    entityType = 'location',
    entityId,
    locationId = null,
    reviews = [],
    averageRating = 0,
    reviewCount = 0,
    user,
    onSaved,
}) {

    /*
     * locationId remains temporarily supported so LocationDetails
     * does not break while we normalize calls.
     */
    const resolvedEntityId =
        entityId
        ??
        locationId;


    const myExistingReview =
        useMemo(
            () =>
                user
                    ? reviews.find(
                        review =>
                            review.user_id
                            ===
                            user.id
                    )
                    : null,
            [
                reviews,
                user,
            ]
        );


    const [
        rating,
        setRating,
    ] =
        useState(
            myExistingReview?.rating
            ??
            5
        );


    const [
        comment,
        setComment,
    ] =
        useState(
            myExistingReview?.comment
            ??
            ''
        );


    const [
        saving,
        setSaving,
    ] =
        useState(false);


    const [
        error,
        setError,
    ] =
        useState('');


    useEffect(
        () => {

            setRating(
                myExistingReview?.rating
                ??
                5
            );


            setComment(
                myExistingReview?.comment
                ??
                ''
            );

        },
        [
            myExistingReview,
        ]
    );


    const submit =
        async event => {

            event.preventDefault();


            if (
                !resolvedEntityId
            ) {

                return;
            }


            try {

                setSaving(
                    true
                );

                setError(
                    ''
                );


                await axios.post(
                    `/api/reviews/${entityType}/${resolvedEntityId}`,
                    {
                        rating,
                        comment,
                    }
                );


                await onSaved?.();

            } catch (exception) {

                console.error(
                    'Review save failed:',
                    exception
                );


                setError(
                    exception.response?.data?.message
                    ??
                    'Could not save your review.'
                );

            } finally {

                setSaving(
                    false
                );
            }
        };


    return (

        <section className="rounded-[2.5rem] border border-slate-100 bg-white p-8 shadow-xl md:p-10">

            <div className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">

                <div>

                    <div className="mb-3 flex items-center gap-3">

                        <div className="rounded-2xl bg-orange-100 p-3 text-orange-500">

                            <MessageSquare
                                size={24}
                            />

                        </div>


                        <div>

                            <p className="text-xs font-black uppercase tracking-[0.2em] text-orange-500">
                                Traveller Stories
                            </p>

                            <h2 className="text-3xl font-black text-slate-900">
                                Reviews
                            </h2>

                        </div>

                    </div>

                </div>


                <div className="text-right">

                    <div className="flex items-center gap-2 sm:justify-end">

                        <Star
                            size={22}
                            className="fill-orange-400 text-orange-400"
                        />


                        <span className="text-3xl font-black text-slate-900">

                            {
                                Number(
                                    averageRating
                                    ??
                                    0
                                ).toFixed(
                                    1
                                )
                            }

                        </span>

                    </div>


                    <p className="mt-1 text-xs font-semibold text-slate-400">
                        {reviewCount} reviews
                    </p>

                </div>

            </div>


            {
                user
                    ? (

                        <form
                            onSubmit={
                                submit
                            }
                            className="mb-10 rounded-[2rem] bg-slate-50 p-6"
                        >

                            <p className="mb-3 font-bold text-slate-800">

                                {
                                    myExistingReview
                                        ? 'Update your experience'
                                        : 'Share your experience'
                                }

                            </p>


                            <RatingStars
                                value={
                                    rating
                                }
                                onChange={
                                    setRating
                                }
                                size={
                                    24
                                }
                            />


                            <textarea
                                value={
                                    comment
                                }
                                onChange={
                                    event =>
                                        setComment(
                                            event.target.value
                                        )
                                }
                                rows={
                                    4
                                }
                                placeholder="What was your experience like?"
                                className="mt-5 w-full rounded-2xl border-slate-200 bg-white text-sm focus:border-orange-400 focus:ring-orange-400"
                            />


                            {
                                error
                                &&
                                (

                                    <p className="mt-3 text-sm font-semibold text-red-600">
                                        {error}
                                    </p>
                                )
                            }


                            <div className="mt-4 flex justify-end">

                                <button
                                    type="submit"
                                    disabled={
                                        saving
                                    }
                                    className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-5 py-3 text-sm font-bold text-white transition hover:bg-orange-600 disabled:opacity-50"
                                >

                                    {
                                        saving
                                        &&
                                        (

                                            <Loader2
                                                size={16}
                                                className="animate-spin"
                                            />
                                        )
                                    }

                                    {
                                        myExistingReview
                                            ? 'Update Review'
                                            : 'Submit Review'
                                    }

                                </button>

                            </div>

                        </form>

                    )

                    : (

                        <div className="mb-10 rounded-[2rem] border border-dashed border-slate-200 bg-slate-50 p-6 text-center">

                            <p className="font-semibold text-slate-600">
                                Sign in to share your experience.
                            </p>

                        </div>
                    )
            }


            <div className="space-y-5">

                {
                    reviews.length > 0
                        ? reviews.map(
                            review => (

                                <article
                                    key={
                                        review.id
                                    }
                                    className="border-b border-slate-100 pb-5 last:border-0"
                                >

                                    <div className="flex items-start justify-between gap-4">

                                        <div>

                                            <p className="font-bold text-slate-800">

                                                {
                                                    review.user?.name
                                                    ??
                                                    'Traveller'
                                                }

                                            </p>


                                            <RatingStars
                                                value={
                                                    Number(
                                                        review.rating
                                                    )
                                                }
                                                size={
                                                    15
                                                }
                                            />

                                        </div>


                                        <p className="text-xs text-slate-400">

                                            {
                                                review.created_at
                                                    ? new Date(
                                                        review.created_at
                                                    )
                                                        .toLocaleDateString()
                                                    : ''
                                            }

                                        </p>

                                    </div>


                                    {
                                        review.comment
                                        &&
                                        (

                                            <p className="mt-3 text-sm leading-7 text-slate-600">
                                                {review.comment}
                                            </p>
                                        )
                                    }

                                </article>
                            )
                        )

                        : (

                            <div className="py-10 text-center text-sm font-medium text-slate-400">
                                No reviews yet. Be the first traveller to share an experience.
                            </div>
                        )
                }

            </div>

        </section>
    );
}