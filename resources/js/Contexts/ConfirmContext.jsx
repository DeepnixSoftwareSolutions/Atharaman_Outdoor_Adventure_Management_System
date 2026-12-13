import {
    createContext,
    useCallback,
    useContext,
    useRef,
    useState,
} from 'react';

import ConfirmModal from '@/Components/Common/ConfirmModal';


const ConfirmContext =
    createContext(
        null,
    );


export function ConfirmProvider({
    children,
}) {

    const [
        dialog,
        setDialog,
    ] =
        useState(null);


    const resolverRef =
        useRef(
            null,
        );


    /*
    |--------------------------------------------------------------------------
    | OPEN CONFIRMATION
    |--------------------------------------------------------------------------
    */

    const confirm =
        useCallback(
            ({
                title = 'Are you sure?',
                message = '',
                confirmText = 'Confirm',
                cancelText = 'Cancel',
                variant = 'default',
            }) => {

                return new Promise(
                    resolve => {

                        resolverRef.current =
                            resolve;


                        setDialog({
                            title,
                            message,
                            confirmText,
                            cancelText,
                            variant,
                        });
                    },
                );
            },
            [],
        );


    /*
    |--------------------------------------------------------------------------
    | RESOLVE
    |--------------------------------------------------------------------------
    */

    const resolveDialog =
        result => {

            resolverRef.current?.(
                result,
            );


            resolverRef.current =
                null;


            setDialog(
                null,
            );
        };


    return (

        <ConfirmContext.Provider
            value={
                confirm
            }
        >

            {
                children
            }


            <ConfirmModal
                open={
                    Boolean(
                        dialog,
                    )
                }
                title={
                    dialog?.title
                }
                message={
                    dialog?.message
                }
                confirmText={
                    dialog?.confirmText
                }
                cancelText={
                    dialog?.cancelText
                }
                variant={
                    dialog?.variant
                }
                onConfirm={
                    () =>
                        resolveDialog(
                            true,
                        )
                }
                onCancel={
                    () =>
                        resolveDialog(
                            false,
                        )
                }
            />

        </ConfirmContext.Provider>
    );
}


export function useConfirm() {

    const context =
        useContext(
            ConfirmContext,
        );


    if (
        !context
    ) {

        throw new Error(
            'useConfirm must be used inside ConfirmProvider.',
        );
    }


    return context;
}