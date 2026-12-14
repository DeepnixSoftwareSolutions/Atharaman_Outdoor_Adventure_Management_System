import PublicLayout from '@/Layouts/PublicLayout';

import {
    Head,
    Link,
    usePage,
} from '@inertiajs/react';

import {
    Building2,
    Car,
    MapPinned,
    Settings,
    Store,
    UserRound,
    UtensilsCrossed,
} from 'lucide-react';


const ROLE_CONFIG = {

    guide: {
        label: 'Guide',
        description:
            'Manage your professional guide service and the locations you serve.',
        icon: MapPinned,
        href: '/provider/guide',
    },

    accommodation_owner: {
        label: 'Accommodation Owner',
        description:
            'Manage your accommodation properties listed on ATHARAMAN.',
        icon: Building2,
        href: '/provider/accommodations',
    },

    restaurant_owner: {
        label: 'Restaurant Owner',
        description:
            'Manage your restaurants, cafes, and eateries listed on ATHARAMAN.',
        icon: UtensilsCrossed,
        href: '/provider/restaurants',
    },

    shop_owner: {
        label: 'Shop Owner',
        description:
            'Manage rental shops and the equipment available to travellers.',
        icon: Store,
        href: '/provider/shops',
    },

    vehicle_owner: {
        label: 'Vehicle Owner',
        description:
            'Manage your rental and transport vehicles.',
        icon: Car,
        href: '/provider/vehicles',
    },
};


export default function Dashboard() {

    const {
        auth,
    } = usePage().props;


    const user =
        auth?.user;


    const roles =
        auth?.business_roles
        ??
        [];


    const profiles =
        auth?.business_profiles
        ??
        [];


    const profileForRole =
        roleName =>
            profiles.find(
                profile =>
                    profile.role?.name
                    ===
                    roleName,
            );


    return (

        <PublicLayout>

            <Head
                title="Provider Dashboard"
            />


            <div className="min-h-[70vh] bg-slate-50 py-10">

                <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">


                    {/* HEADER */}

                    <div className="mb-8">

                        <p className="text-sm font-bold uppercase tracking-wider text-blue-600">
                            Service Provider
                        </p>

                        <h1 className="mt-2 text-3xl font-black text-slate-900">
                            Provider Dashboard
                        </h1>

                        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
                            Manage the ATHARAMAN services connected to your approved business roles.
                        </p>

                    </div>


                    {/* USER SUMMARY */}

                    <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

                        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">

                            <div className="flex items-center gap-4">

                                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 text-blue-700">

                                    <UserRound
                                        size={22}
                                    />

                                </div>


                                <div>

                                    <p className="text-sm text-slate-500">
                                        Signed in as
                                    </p>

                                    <h2 className="font-black text-slate-900">
                                        {
                                            user?.name
                                        }
                                    </h2>

                                    <p className="text-sm text-slate-500">
                                        {
                                            user?.email
                                        }
                                    </p>

                                </div>

                            </div>


                            <Link
                                href="/profile"
                                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
                            >

                                <Settings
                                    size={17}
                                />

                                Business Profiles

                            </Link>

                        </div>

                    </div>


                    {/* ROLE CARDS */}

                    <div>

                        <div className="mb-4">

                            <h2 className="text-xl font-black text-slate-900">
                                Your Provider Roles
                            </h2>

                            <p className="mt-1 text-sm text-slate-500">
                                Each approved role is independent and can contain its own listings.
                            </p>

                        </div>


                        {
                            roles.length
                            ===
                            0
                                ? (

                                    <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">

                                        <p className="font-bold text-slate-800">
                                            You currently have no approved business roles.
                                        </p>

                                        <p className="mt-2 text-sm text-slate-500">
                                            You can apply for a provider role from your profile.
                                        </p>


                                        <Link
                                            href="/profile"
                                            className="mt-5 inline-flex rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700"
                                        >
                                            Go to My Profile
                                        </Link>

                                    </div>
                                )
                                : (

                                    <div className="grid gap-5 md:grid-cols-2">

                                        {
                                            roles.map(
                                                role => {

                                                    const config =
                                                        ROLE_CONFIG[
                                                            role.name
                                                        ];


                                                    if (
                                                        !config
                                                    ) {
                                                        return null;
                                                    }


                                                    const Icon =
                                                        config.icon;


                                                    const businessProfile =
                                                        profileForRole(
                                                            role.name,
                                                        );


                                                    return (

                                                        <div
                                                            key={
                                                                role.id
                                                            }
                                                            className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                                                        >

                                                            <div className="flex items-start gap-4">

                                                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">

                                                                    <Icon
                                                                        size={22}
                                                                    />

                                                                </div>


                                                                <div>

                                                                    <p className="text-xs font-black uppercase tracking-wider text-green-600">
                                                                        Approved
                                                                    </p>

                                                                    <h3 className="mt-1 text-lg font-black text-slate-900">
                                                                        {
                                                                            config.label
                                                                        }
                                                                    </h3>

                                                                    {
                                                                        businessProfile
                                                                        &&
                                                                        (

                                                                            <p className="mt-1 text-sm font-semibold text-slate-600">
                                                                                {
                                                                                    businessProfile.display_name
                                                                                }
                                                                            </p>
                                                                        )
                                                                    }

                                                                </div>

                                                            </div>


                                                            <p className="mt-4 flex-grow text-sm leading-6 text-slate-500">
                                                                {
                                                                    config.description
                                                                }
                                                            </p>


                                                            <Link
                                                                href={
                                                                    config.href
                                                                }
                                                                className="mt-6 inline-flex items-center justify-center rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700"
                                                            >
                                                                Manage {
                                                                    config.label
                                                                }
                                                            </Link>

                                                        </div>
                                                    );
                                                }
                                            )
                                        }

                                    </div>
                                )
                        }

                    </div>


                    {/* ADDITIONAL ROLE */}

                    <div className="mt-8 rounded-2xl border border-blue-100 bg-blue-50/60 p-5">

                        <p className="font-bold text-slate-900">
                            Want to offer another type of service?
                        </p>

                        <p className="mt-1 text-sm text-slate-600">
                            ATHARAMAN allows the same account to hold Guide,
                            Accommodation Owner, Restaurant Owner, Shop Owner and Vehicle Owner roles simultaneously.
                        </p>


                        <Link
                            href="/profile"
                            className="mt-4 inline-flex text-sm font-black text-blue-700 hover:text-blue-800"
                        >
                            Manage business roles →
                        </Link>

                    </div>

                </div>

            </div>

        </PublicLayout>
    );
}