import {
    Bookmark,
    BookmarkCheck,
    Loader2,
    LockKeyhole,
    Mail,
    MessageCircle,
    Phone,
} from 'lucide-react';

import {
    router,
    usePage,
} from '@inertiajs/react';

import axios from 'axios';

import {
    useEffect,
    useState,
} from 'react';


export default function ListingInteractionPanel({
    entityType,
    entityId,
    title = 'Contact Provider',
    contactOptions = {},
}) {

    const {
        auth,
    } =
        usePage().props;


    const user =
        auth?.user
        ??
        null;


    const canInteract =
        Boolean(
            user
            &&
            user.role === 'user'
        );


    const [
        bookmarked,
        setBookmarked,
    ] =
        useState(false);


    const [
        loadingStatus,
        setLoadingStatus,
    ] =
        useState(false);


    const [
        bookmarkLoading,
        setBookmarkLoading,
    ] =
        useState(false);


    const [
        contactLoading,
        setContactLoading,
    ] =
        useState(null);


    const [
        revealed,
        setRevealed,
    ] =
        useState({});


    const [
        error,
        setError,
    ] =
        useState('');


    /*
    |--------------------------------------------------------------------------
    | LOAD BOOKMARK STATE
    |--------------------------------------------------------------------------
    */

    useEffect(
        () => {

            if (
                !canInteract
                ||
                !entityId
            ) {

                setBookmarked(
                    false
                );

                return;
            }


            let cancelled =
                false;


            const loadStatus =
                async () => {

                    try {

                        setLoadingStatus(
                            true
                        );


                        const {
                            data,
                        } =
                            await axios.get(
                                `/api/interactions/${entityType}/${entityId}/status`
                            );


                        if (
                            !cancelled
                        ) {

                            setBookmarked(
                                Boolean(
                                    data.bookmarked
                                )
                            );
                        }

                    } catch (exception) {

                        if (
                            !cancelled
                        ) {

                            console.error(
                                'Interaction status load failed:',
                                exception
                            );
                        }

                    } finally {

                        if (
                            !cancelled
                        ) {

                            setLoadingStatus(
                                false
                            );
                        }
                    }
                };


            loadStatus();


            return () => {

                cancelled =
                    true;
            };

        },
        [
            canInteract,
            entityId,
            entityType,
        ]
    );


    /*
    |--------------------------------------------------------------------------
    | REQUIRE AUTHENTICATED TRAVELLER
    |--------------------------------------------------------------------------
    */

    const requireTraveller =
        () => {

            if (
                canInteract
            ) {

                return true;
            }


            router.visit(
                '/login'
            );


            return false;
        };


    /*
    |--------------------------------------------------------------------------
    | BOOKMARK
    |--------------------------------------------------------------------------
    */

    const toggleBookmark =
        async () => {

            if (
                !requireTraveller()
            ) {

                return;
            }


            try {

                setBookmarkLoading(
                    true
                );

                setError(
                    ''
                );


                if (
                    bookmarked
                ) {

                    await axios.delete(
                        `/api/interactions/${entityType}/${entityId}/bookmark`
                    );


                    setBookmarked(
                        false
                    );

                } else {

                    await axios.post(
                        `/api/interactions/${entityType}/${entityId}/bookmark`
                    );


                    setBookmarked(
                        true
                    );
                }

            } catch (exception) {

                console.error(
                    'Bookmark interaction failed:',
                    exception
                );


                setError(
                    exception.response?.data?.message
                    ??
                    'Could not update your saved listings.'
                );

            } finally {

                setBookmarkLoading(
                    false
                );
            }
        };


    /*
    |--------------------------------------------------------------------------
    | CONTACT
    |--------------------------------------------------------------------------
    */

    const revealContact =
        async contactType => {

            if (
                !requireTraveller()
            ) {

                return;
            }


            /*
             * Opening a blank tab immediately avoids popup blocking after
             * the async API request completes.
             */
            let popup =
                null;


            if (
                contactType ===
                'whatsapp'
            ) {

                popup =
                    window.open(
                        '',
                        '_blank'
                    );
            }


            try {

                setContactLoading(
                    contactType
                );

                setError(
                    ''
                );


                const {
                    data,
                } =
                    await axios.post(
                        `/api/interactions/${entityType}/${entityId}/contact/${contactType}`
                    );


                if (
                    contactType ===
                    'whatsapp'
                ) {

                    if (
                        popup
                    ) {

                        popup.location.href =
                            data.url;

                    } else {

                        window.location.href =
                            data.url;
                    }


                    return;
                }


                setRevealed(
                    previous => ({

                        ...previous,

                        [contactType]: {

                            value:
                                data.value,

                            url:
                                data.url,
                        },
                    })
                );

            } catch (exception) {

                popup?.close();


                console.error(
                    'Contact interaction failed:',
                    exception
                );


                setError(
                    exception.response?.data?.message
                    ??
                    'Could not load this contact option.'
                );

            } finally {

                setContactLoading(
                    null
                );
            }
        };


    const anyContact =
        Boolean(
            contactOptions.phone
            ||
            contactOptions.whatsapp
            ||
            contactOptions.email
        );


    return (

        <section className="rounded-[2rem] bg-slate-950 p-7 text-white shadow-2xl">

            <div className="flex items-start justify-between gap-4">

                <div>

                    <p className="text-xs font-black uppercase tracking-[0.15em] text-blue-300">
                        {
                            anyContact
                                ? 'ATHARAMAN Service Provider'
                                : 'Save for Later'
                        }
                    </p>


                    <h3 className="mt-1 text-xl font-black">
                        {title}
                    </h3>

                </div>


                <button
                    type="button"
                    onClick={
                        toggleBookmark
                    }
                    disabled={
                        bookmarkLoading
                        ||
                        loadingStatus
                    }
                    className={
                        `flex h-11 w-11 items-center justify-center rounded-xl border transition ${
                            bookmarked
                                ? 'border-blue-400/40 bg-blue-400/20 text-blue-200'
                                : 'border-white/15 bg-white/10 text-white hover:bg-white/15'
                        }`
                    }
                    aria-label={
                        bookmarked
                            ? 'Remove bookmark'
                            : 'Save listing'
                    }
                >

                    {
                        bookmarkLoading
                        ||
                        loadingStatus
                            ? (

                                <Loader2
                                    size={18}
                                    className="animate-spin"
                                />
                            )

                            : bookmarked
                                ? (

                                    <BookmarkCheck
                                        size={19}
                                    />
                                )

                                : (

                                    <Bookmark
                                        size={19}
                                    />
                                )
                    }

                </button>

            </div>


            <p className="mt-3 text-sm leading-6 text-white/60">
                {
                    anyContact
                        ? 'Contact details are revealed only after a traveller chooses to interact with this listing.'
                        : 'Bookmark this destination so you can quickly find it again while planning your trip.'
                }
            </p>


            {
                !canInteract
                &&
                (

                    <div className="mt-5 flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-xs font-semibold text-white/70">

                        <LockKeyhole
                            size={15}
                        />

                        {
                            anyContact
                                ? 'Sign in to reveal contact details or save this listing.'
                                : 'Sign in to save this destination.'
                        }

                    </div>
                )
            }


            <div className="mt-6 space-y-3">

                {
                    contactOptions.phone
                    &&
                    (

                        revealed.phone
                            ? (

                                <a
                                    href={
                                        revealed.phone.url
                                    }
                                    className="flex items-center gap-3 rounded-xl bg-white/10 px-4 py-3 text-sm font-bold transition hover:bg-white/15"
                                >

                                    <Phone
                                        size={17}
                                    />

                                    {
                                        revealed.phone.value
                                    }

                                </a>
                            )

                            : (

                                <ActionButton
                                    icon={Phone}
                                    label="Reveal Phone Number"
                                    loading={
                                        contactLoading ===
                                        'phone'
                                    }
                                    onClick={
                                        () =>
                                            revealContact(
                                                'phone'
                                            )
                                    }
                                />
                            )
                    )
                }


                {
                    contactOptions.whatsapp
                    &&
                    (

                        <ActionButton
                            icon={MessageCircle}
                            label="Contact via WhatsApp"
                            loading={
                                contactLoading ===
                                'whatsapp'
                            }
                            onClick={
                                () =>
                                    revealContact(
                                        'whatsapp'
                                    )
                            }
                        />
                    )
                }


                {
                    contactOptions.email
                    &&
                    (

                        revealed.email
                            ? (

                                <a
                                    href={
                                        revealed.email.url
                                    }
                                    className="flex items-center gap-3 rounded-xl bg-white/10 px-4 py-3 text-sm font-bold transition hover:bg-white/15"
                                >

                                    <Mail
                                        size={17}
                                    />

                                    {
                                        revealed.email.value
                                    }

                                </a>
                            )

                            : (

                                <ActionButton
                                    icon={Mail}
                                    label="Reveal Email"
                                    loading={
                                        contactLoading ===
                                        'email'
                                    }
                                    onClick={
                                        () =>
                                            revealContact(
                                                'email'
                                            )
                                    }
                                />
                            )
                    )
                }


                {
                    !anyContact
                    &&
                    (

                        <p className="rounded-xl bg-white/5 px-4 py-4 text-sm leading-6 text-white/60">
                            Contact information has not been provided for this listing.
                        </p>
                    )
                }

            </div>


            {
                error
                &&
                (

                    <p className="mt-4 text-sm font-semibold text-red-300">
                        {error}
                    </p>
                )
            }

        </section>
    );
}


function ActionButton({
    icon: Icon,
    label,
    loading,
    onClick,
}) {

    return (

        <button
            type="button"
            onClick={
                onClick
            }
            disabled={
                loading
            }
            className="flex w-full items-center gap-3 rounded-xl bg-white/10 px-4 py-3 text-left text-sm font-bold transition hover:bg-white/15 disabled:opacity-60"
        >

            {
                loading
                    ? (

                        <Loader2
                            size={17}
                            className="animate-spin"
                        />
                    )

                    : (

                        <Icon
                            size={17}
                        />
                    )
            }

            {label}

        </button>
    );
}