import {
    usePage,
} from '@inertiajs/react';

import {
    LogOut,
    Menu,
    ShieldCheck,
} from 'lucide-react';


export default function AdminTopbar({
    onOpenMenu,
    onLogout,
}) {

    const user =
        usePage().props.auth?.user;


    return (

        <header className="sticky top-0 z-30 border-b border-stone-200/80 bg-white/95 backdrop-blur lg:ml-64">

            <div className="flex h-20 items-center justify-between px-5 md:px-8">


                {/* LEFT */}

                <div className="flex items-center gap-3">


                    {/* MOBILE MENU */}

                    <button
                        type="button"
                        onClick={
                            onOpenMenu
                        }
                        className="inline-flex items-center justify-center rounded-xl border border-stone-200 p-2.5 text-stone-700 transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-800 lg:hidden"
                        aria-label="Open admin navigation"
                    >

                        <Menu
                            size={20}
                        />

                    </button>


                    <div>

                        <p className="text-xs font-black uppercase tracking-[0.2em] text-emerald-700">
                            Control Centre
                        </p>


                        <h2 className="mt-1 text-base font-black text-stone-950 sm:text-lg">
                            ATHARAMAN Administration
                        </h2>

                    </div>

                </div>


                {/* RIGHT */}

                <div className="flex items-center gap-3">


                    <div className="hidden text-right sm:block">

                        <p className="text-sm font-bold text-stone-900">
                            {
                                user?.name
                            }
                        </p>


                        <p className="flex items-center justify-end gap-1 text-xs font-medium text-stone-500">

                            <ShieldCheck
                                size={12}
                                className="text-emerald-700"
                            />

                            Administrator

                        </p>

                    </div>


                    <button
                        type="button"
                        onClick={
                            onLogout
                        }
                        className="group rounded-xl bg-stone-950 p-2.5 text-white shadow-sm transition hover:bg-emerald-900 hover:shadow-md"
                        title="Logout"
                        aria-label="Logout"
                    >

                        <LogOut
                            size={18}
                            className="transition group-hover:translate-x-0.5"
                        />

                    </button>

                </div>

            </div>

        </header>
    );
}