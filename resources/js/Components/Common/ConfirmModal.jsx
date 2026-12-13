import {
    AlertTriangle,
    LogOut,
    ShieldAlert,
    X,
} from 'lucide-react';

import {
    useEffect,
} from 'react';


const VARIANTS = {

    danger: {
        icon:
            ShieldAlert,

        iconWrapper:
            'bg-red-50 text-red-600',

        confirmButton:
            'bg-red-600 text-white hover:bg-red-700 focus:ring-red-200',
    },


    warning: {
        icon:
            AlertTriangle,

        iconWrapper:
            'bg-amber-50 text-amber-700',

        confirmButton:
            'bg-amber-700 text-white hover:bg-amber-800 focus:ring-amber-200',
    },


    logout: {
        icon:
            LogOut,

        iconWrapper:
            'bg-emerald-50 text-emerald-700',

        confirmButton:
            'bg-emerald-800 text-white hover:bg-emerald-900 focus:ring-emerald-200',
    },


    default: {
        icon:
            AlertTriangle,

        iconWrapper:
            'bg-stone-100 text-stone-700',

        confirmButton:
            'bg-stone-900 text-white hover:bg-black focus:ring-stone-200',
    },
};


export default function ConfirmModal({
    open,
    title = 'Are you sure?',
    message,
    confirmText = 'Confirm',
    cancelText = 'Cancel',
    variant = 'default',
    loading = false,
    onConfirm,
    onCancel,
}) {

    const config =
        VARIANTS[
            variant
        ]
        ??
        VARIANTS.default;


    const Icon =
        config.icon;


    /*
    |--------------------------------------------------------------------------
    | ESCAPE + BODY SCROLL
    |--------------------------------------------------------------------------
    */

    useEffect(
        () => {

            if (
                !open
            ) {

                return;
            }


            const handleKeyDown =
                event => {

                    if (
                        event.key === 'Escape'
                        &&
                        !loading
                    ) {

                        onCancel?.();
                    }
                };


            document.addEventListener(
                'keydown',
                handleKeyDown,
            );


            const previousOverflow =
                document.body.style.overflow;


            document.body.style.overflow =
                'hidden';


            return () => {

                document.removeEventListener(
                    'keydown',
                    handleKeyDown,
                );


                document.body.style.overflow =
                    previousOverflow;
            };

        },
        [
            open,
            loading,
            onCancel,
        ],
    );


    if (
        !open
    ) {

        return null;
    }


    return (

        <div
            className="fixed inset-0 z-[200] flex items-center justify-center bg-black/55 p-4 backdrop-blur-[2px]"
            onMouseDown={
                event => {

                    if (
                        event.target
                        ===
                        event.currentTarget
                        &&
                        !loading
                    ) {

                        onCancel?.();
                    }
                }
            }
        >

            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="confirm-modal-title"
                className="w-full max-w-md overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-2xl"
            >

                {/* TOP ACCENT */}

                <div className="h-1.5 bg-gradient-to-r from-emerald-900 via-amber-800 to-stone-950" />


                <div className="p-6 sm:p-7">

                    {/* HEADER */}

                    <div className="flex items-start justify-between gap-4">

                        <div className="flex items-start gap-4">

                            <div
                                className={
                                    `flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${config.iconWrapper}`
                                }
                            >

                                <Icon
                                    size={22}
                                />

                            </div>


                            <div>

                                <h2
                                    id="confirm-modal-title"
                                    className="text-lg font-black text-stone-950"
                                >
                                    {
                                        title
                                    }
                                </h2>


                                {
                                    message
                                    &&
                                    (

                                        <p className="mt-2 whitespace-pre-line text-sm leading-6 text-stone-600">
                                            {
                                                message
                                            }
                                        </p>
                                    )
                                }

                            </div>

                        </div>


                        <button
                            type="button"
                            disabled={
                                loading
                            }
                            onClick={
                                onCancel
                            }
                            className="shrink-0 rounded-xl p-2 text-stone-400 transition hover:bg-stone-100 hover:text-stone-700 disabled:cursor-not-allowed disabled:opacity-50"
                            aria-label="Close confirmation"
                        >

                            <X
                                size={19}
                            />

                        </button>

                    </div>


                    {/* ACTIONS */}

                    <div className="mt-7 grid grid-cols-2 gap-3">

                        <button
                            type="button"
                            disabled={
                                loading
                            }
                            onClick={
                                onCancel
                            }
                            className="rounded-xl border border-stone-300 bg-white px-4 py-3 text-sm font-bold text-stone-700 transition hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {
                                cancelText
                            }
                        </button>


                        <button
                            type="button"
                            disabled={
                                loading
                            }
                            onClick={
                                onConfirm
                            }
                            className={
                                `rounded-xl px-4 py-3 text-sm font-bold transition focus:outline-none focus:ring-4 disabled:cursor-not-allowed disabled:opacity-60 ${config.confirmButton}`
                            }
                        >

                            {
                                loading
                                    ? 'Please wait...'
                                    : confirmText
                            }

                        </button>

                    </div>

                </div>

            </div>

        </div>
    );
}