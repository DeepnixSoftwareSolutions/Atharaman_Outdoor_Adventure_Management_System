import {
    router,
} from '@inertiajs/react';

import {
    useState,
} from 'react';

import AdminSidebar from '@/Components/Admin/AdminSidebar';
import AdminTopbar from '@/Components/Admin/AdminTopbar';
import ConfirmModal from '@/Components/Common/ConfirmModal';


export default function AdminLayout({
    children,
}) {

    const [
        mobileMenuOpen,
        setMobileMenuOpen,
    ] =
        useState(false);


    const [
        logoutConfirmOpen,
        setLogoutConfirmOpen,
    ] =
        useState(false);


    const [
        loggingOut,
        setLoggingOut,
    ] =
        useState(false);


    /*
    |--------------------------------------------------------------------------
    | LOGOUT
    |--------------------------------------------------------------------------
    */

    const confirmLogout =
        () => {

            setLogoutConfirmOpen(
                true,
            );
        };


    const cancelLogout =
        () => {

            if (
                loggingOut
            ) {

                return;
            }


            setLogoutConfirmOpen(
                false,
            );
        };


    const logout =
        () => {

            setLoggingOut(
                true,
            );


            router.post(
                '/logout',
                {},
                {

                    preserveScroll:
                        true,


                    onError:
                        () => {

                            setLoggingOut(
                                false,
                            );
                        },


                    onFinish:
                        () => {

                            setLoggingOut(
                                false,
                            );
                        },
                },
            );
        };


    return (

        <div className="min-h-screen bg-stone-50">

            <AdminSidebar
                mobileOpen={
                    mobileMenuOpen
                }
                onClose={
                    () =>
                        setMobileMenuOpen(
                            false,
                        )
                }
            />


            <AdminTopbar
                onOpenMenu={
                    () =>
                        setMobileMenuOpen(
                            true,
                        )
                }
                onLogout={
                    confirmLogout
                }
            />


            <main className="px-5 py-7 md:px-8 lg:ml-64">

                <div className="mx-auto max-w-[1600px]">

                    {
                        children
                    }

                </div>

            </main>


            <ConfirmModal
                open={
                    logoutConfirmOpen
                }
                title="Log out of ATHARAMAN?"
                message="You will need to sign in again to access the administration dashboard."
                confirmText="Log Out"
                cancelText="Stay Logged In"
                variant="logout"
                loading={
                    loggingOut
                }
                onConfirm={
                    logout
                }
                onCancel={
                    cancelLogout
                }
            />

        </div>
    );
}