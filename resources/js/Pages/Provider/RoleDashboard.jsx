import PublicLayout from '@/Layouts/PublicLayout';

import {
    Head,
    Link,
    usePage,
} from '@inertiajs/react';

import {
    ArrowLeft,
    Building2,
    Car,
    MapPinned,
    Store,
    UtensilsCrossed,
} from 'lucide-react';


const ROLE_CONFIG = {

    guide: {
        label: 'Guide Management',
        roleName: 'guide',
        icon: MapPinned,
        description:
            'Manage your Guide listing, service details, locations, pricing and profile image.',
    },

    accommodation_owner: {
        label: 'Accommodation Management',
        roleName: 'accommodation_owner',
        icon: Building2,
        description:
            'Create and manage the accommodations belonging to your Accommodation Owner profile.',
    },

    restaurant_owner: {
        label: 'Restaurants & Cafes Management',
        roleName: 'restaurant_owner',
        icon: UtensilsCrossed,
        description:
            'Create and manage the restaurants and cafes belonging to your Restaurant Owner profile.',
    },

    shop_owner: {
        label: 'Shop Management',
        roleName: 'shop_owner',
        icon: Store,
        description:
            'Create and manage rental shops and their equipment items.',
    },

    vehicle_owner: {
        label: 'Vehicle Management',
        roleName: 'vehicle_owner',
        icon: Car,
        description:
            'Create and manage your rental and transport vehicles.',
    },
};


export default function RoleDashboard({
    providerRole,
}) {

    const {
        auth,
    } = usePage().props;


    const config =
        ROLE_CONFIG[
            providerRole
        ];


    const profile =
        auth?.business_profiles?.find(
            businessProfile =>
                businessProfile.role?.name
                ===
                providerRole,
        );


    if (
        !config
    ) {

        return null;
    }


    const Icon =
        config.icon;


    return (

        <PublicLayout>

            <Head
                title={
                    config.label
                }
            />


            <div className="min-h-[70vh] bg-slate-50 py-10">

                <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">


                    <Link
                        href="/provider"
                        className="inline-flex items-center gap-2 text-sm font-bold text-slate-600 hover:text-blue-600"
                    >

                        <ArrowLeft
                            size={17}
                        />

                        Provider Dashboard

                    </Link>


                    <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">

                        <div className="flex items-start gap-4">

                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">

                                <Icon
                                    size={24}
                                />

                            </div>


                            <div>

                                <p className="text-xs font-black uppercase tracking-wider text-green-600">
                                    Approved Provider
                                </p>

                                <h1 className="mt-1 text-2xl font-black text-slate-900">
                                    {
                                        config.label
                                    }
                                </h1>

                                {
                                    profile
                                    &&
                                    (

                                        <p className="mt-1 font-semibold text-slate-600">
                                            {
                                                profile.display_name
                                            }
                                        </p>
                                    )
                                }

                            </div>

                        </div>


                        <p className="mt-6 text-sm leading-6 text-slate-600">
                            {
                                config.description
                            }
                        </p>


                        <div className="mt-8 rounded-xl border border-blue-100 bg-blue-50 p-5">

                            <p className="font-black text-blue-900">
                                Provider management is ready for the next phase.
                            </p>

                            <p className="mt-2 text-sm leading-6 text-blue-800">
                                Phase 2C-2 will connect this page to the provider CRUD APIs
                                that are already implemented and tested on the backend.
                            </p>

                        </div>

                    </div>

                </div>

            </div>

        </PublicLayout>
    );
}