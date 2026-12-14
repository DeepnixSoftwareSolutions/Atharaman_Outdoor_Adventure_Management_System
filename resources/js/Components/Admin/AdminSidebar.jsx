import {
    Link,
    usePage,
} from '@inertiajs/react';

import {
    Car,
    FileText,
    GitPullRequest,
    Hotel,
    UtensilsCrossed,
    LayoutDashboard,
    MapPin,
    PackageOpen,
    Store,
    UserRoundCog,
    UsersRound,
} from 'lucide-react';

import {
    useEffect,
    useRef,
} from 'react';


const sections = [

    {
        label:
            null,

        items: [

            [
                'Dashboard',
                '/admin',
                LayoutDashboard,
            ],
        ],
    },


    {
        label:
            'General',

        items: [

            [
                'Users',
                '/admin/users',
                UserRoundCog,
            ],

            [
                'Role Requests',
                '/admin/requests',
                GitPullRequest,
            ],

            [
                'Locations',
                '/admin/locations',
                MapPin,
            ],
        ],
    },


    {
        label:
            'Service Providers',

        items: [

            [
                'Guide Services',
                '/admin/providers/guides',
                UsersRound,
            ],

            [
                'Accommodation Owners',
                '/admin/providers/accommodation-owners',
                Hotel,
            ],

            [
                'Restaurant Owners',
                '/admin/providers/restaurant-owners',
                UtensilsCrossed,
            ],

            [
                'Shop Owners',
                '/admin/providers/shop-owners',
                Store,
            ],

            [
                'Vehicle Owners',
                '/admin/providers/vehicle-owners',
                Car,
            ],
        ],
    },


    {
        label:
            'Listings',

        items: [

            [
                'Guides',
                '/admin/guides',
                UsersRound,
            ],

            [
                'Accommodations',
                '/admin/accommodations',
                Hotel,
            ],

            [
                'Restaurants & Cafes',
                '/admin/restaurants',
                UtensilsCrossed,
            ],

            [
                'Shops',
                '/admin/shops',
                Store,
            ],

            [
                'Equipment',
                '/admin/shop-items',
                PackageOpen,
            ],

            [
                'Vehicles',
                '/admin/vehicles',
                Car,
            ],
        ],
    },


    {
        label:
            'Other',

        items: [

            [
                'Reviews',
                '/admin/reviews',
                FileText,
            ],
        ],
    },
];


export default function AdminSidebar({
    mobileOpen = false,
    onClose,
}) {

    const {
        url,
    } =
        usePage();

    
    const sidebarRef =
        useRef(
            null,
        );


    const SIDEBAR_SCROLL_KEY =
        'atharaman_admin_sidebar_scroll';


    /*
    |--------------------------------------------------------------------------
    | PRESERVE SIDEBAR SCROLL
    |--------------------------------------------------------------------------
    */

    useEffect(
        () => {

            const sidebar =
                sidebarRef.current;


            if (
                !sidebar
            ) {

                return;
            }


            const savedScroll =
                Number(
                    sessionStorage.getItem(
                        SIDEBAR_SCROLL_KEY,
                    )
                    ??
                    0,
                );


            requestAnimationFrame(
                () => {

                    sidebar.scrollTop =
                        savedScroll;
                },
            );

        },
        [
            url,
        ],
    );


    const rememberSidebarScroll =
        () => {

            const sidebar =
                sidebarRef.current;


            if (
                !sidebar
            ) {

                return;
            }


            sessionStorage.setItem(
                SIDEBAR_SCROLL_KEY,
                String(
                    sidebar.scrollTop,
                ),
            );
        };


    /*
    |--------------------------------------------------------------------------
    | ACTIVE ROUTE
    |--------------------------------------------------------------------------
    */

    const isActive =
        href => {

            if (
                href === '/admin'
            ) {

                return url === '/admin';
            }


            return url.startsWith(
                href,
            );
        };


    /*
    |--------------------------------------------------------------------------
    | MOBILE NAVIGATION
    |--------------------------------------------------------------------------
    */

    const handleNavigation =
        () => {

            rememberSidebarScroll();


            if (
                typeof window !== 'undefined'
                &&
                window.innerWidth < 1024
            ) {

                onClose?.();
            }
        };


    return (

        <>

            {/* MOBILE BACKDROP */}

            {
                mobileOpen
                &&
                (

                    <button
                        type="button"
                        onClick={
                            onClose
                        }
                        className="fixed inset-0 z-40 bg-black/50 backdrop-blur-[1px] lg:hidden"
                        aria-label="Close admin navigation"
                    />
                )
            }


            {/* SIDEBAR */}

            <aside
                ref={
                    sidebarRef
                }
                onScroll={
                    rememberSidebarScroll
                }
                className={
                    `fixed inset-y-0 left-0 z-50 w-64 overflow-y-auto border-r border-stone-200 bg-white shadow-sm transition-transform duration-200 lg:z-40 lg:translate-x-0 ${
                        mobileOpen
                            ? 'translate-x-0'
                            : '-translate-x-full'
                    }`
                }
            >

                {/* LOGO */}

                <Link
                    href="/"
                    onClick={
                        handleNavigation
                    }
                    className="group relative flex h-32 items-center justify-center overflow-hidden bg-black px-5 transition hover:bg-stone-950"
                    title="Go to ATHARAMAN website"
                >

                    <div className="absolute inset-x-0 bottom-0 h-[3px] bg-gradient-to-r from-emerald-800 via-amber-700 to-emerald-900" />


                    <img
                        src="/images/Logo.jpg"
                        alt="ATHARAMAN"
                        className="max-h-24 max-w-[190px] object-contain transition duration-300 group-hover:scale-[1.03]"
                    />

                </Link>


                {/* NAVIGATION */}

                <nav className="space-y-6 p-5">

                    {
                        sections.map(
                            (
                                section,
                                sectionIndex,
                            ) => (

                                <div
                                    key={
                                        section.label
                                        ??
                                        sectionIndex
                                    }
                                >

                                    {
                                        section.label
                                        &&
                                        (

                                            <p className="mb-2 px-3 text-[11px] font-black uppercase tracking-[0.18em] text-stone-400">
                                                {
                                                    section.label
                                                }
                                            </p>
                                        )
                                    }


                                    <div className="space-y-1">

                                        {
                                            section.items.map(
                                                ([
                                                    label,
                                                    href,
                                                    Icon,
                                                ]) => {

                                                    const active =
                                                        isActive(
                                                            href,
                                                        );


                                                    return (

                                                        <Link
                                                            key={
                                                                href
                                                            }
                                                            href={
                                                                href
                                                            }
                                                            onClick={
                                                                handleNavigation
                                                            }
                                                            className={
                                                                `group flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                                                                    active
                                                                        ? 'bg-emerald-50 text-emerald-900 ring-1 ring-emerald-100'
                                                                        : 'text-stone-600 hover:bg-stone-100 hover:text-stone-950'
                                                                }`
                                                            }
                                                        >

                                                            <Icon
                                                                size={18}
                                                                className={
                                                                    `shrink-0 transition ${
                                                                        active
                                                                            ? 'text-emerald-700'
                                                                            : 'text-stone-500 group-hover:text-emerald-700'
                                                                    }`
                                                                }
                                                            />


                                                            <span>
                                                                {
                                                                    label
                                                                }
                                                            </span>


                                                            {
                                                                active
                                                                &&
                                                                (

                                                                    <span className="ml-auto h-1.5 w-1.5 rounded-full bg-emerald-700" />
                                                                )
                                                            }

                                                        </Link>
                                                    );
                                                }
                                            )
                                        }

                                    </div>

                                </div>
                            )
                        )
                    }

                </nav>

            </aside>

        </>
    );
}