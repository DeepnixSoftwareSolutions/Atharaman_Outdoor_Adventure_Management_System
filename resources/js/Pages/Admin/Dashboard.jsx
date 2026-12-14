import {
    Head,
} from '@inertiajs/react';

import {
    Building2,
    Car,
    FileText,
    GitPullRequest,
    Hotel,
    UtensilsCrossed,
    MapPin,
    PackageOpen,
    ShieldCheck,
    Store,
    Users,
    UsersRound,
} from 'lucide-react';

import {
    useEffect,
    useState,
} from 'react';

import AdminLayout from '@/Layouts/AdminLayout';

import {
    adminApi,
} from '@/Services/adminApi';


export default function Dashboard() {

    const [
        stats,
        setStats,
    ] =
        useState(null);


    const [
        loading,
        setLoading,
    ] =
        useState(true);


    const [
        error,
        setError,
    ] =
        useState(null);


    useEffect(
        () => {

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
                                .stats();


                        setStats(
                            data,
                        );

                    }
                    catch (
                        requestError
                    ) {

                        console.error(
                            'Failed to load admin statistics:',
                            requestError,
                        );


                        setError(
                            requestError.response?.data?.message
                            ??
                            'Unable to load dashboard statistics.',
                        );

                    }
                    finally {

                        setLoading(
                            false,
                        );
                    }
                };


            load();

        },
        [],
    );


    const value =
        (
            section,
            key,
        ) => {

            if (
                loading
            ) {

                return '—';
            }


            return stats?.[section]?.[key]
                ??
                0;
        };


    return (

        <AdminLayout>

            <Head
                title="Admin Dashboard"
            />


            {/* ERROR */}

            {
                error
                &&
                (

                    <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700">
                        {
                            error
                        }
                    </div>
                )
            }


            {/* PROVIDERS */}

            <DashboardSection
                title="Service Providers"
            >

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">

                    <StatCard
                        label="Business Profiles"
                        value={
                            value(
                                'business_profiles',
                                'total',
                            )
                        }
                        icon={Building2}
                    />

                    <StatCard
                        label="Guide Services"
                        value={
                            value(
                                'business_profiles',
                                'guides',
                            )
                        }
                        icon={UsersRound}
                    />

                    <StatCard
                        label="Accommodation Owners"
                        value={
                            value(
                                'business_profiles',
                                'accommodation_owners',
                            )
                        }
                        icon={Hotel}
                    />

                    <StatCard
                        label="Restaurant Owners"
                        value={
                            value(
                                'business_profiles',
                                'restaurant_owners',
                            )
                        }
                        icon={UtensilsCrossed}
                    />

                    <StatCard
                        label="Shop Owners"
                        value={
                            value(
                                'business_profiles',
                                'shop_owners',
                            )
                        }
                        icon={Store}
                    />

                    <StatCard
                        label="Vehicle Owners"
                        value={
                            value(
                                'business_profiles',
                                'vehicle_owners',
                            )
                        }
                        icon={Car}
                    />

                </div>

            </DashboardSection>


            {/* LISTINGS */}

            <DashboardSection
                title="Listings"
            >

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

                    <StatCard
                        label="Locations"
                        value={
                            value(
                                'listings',
                                'locations',
                            )
                        }
                        icon={MapPin}
                    />

                    <StatCard
                        label="Guides"
                        value={
                            value(
                                'listings',
                                'guides',
                            )
                        }
                        icon={UsersRound}
                    />

                    <StatCard
                        label="Accommodations"
                        value={
                            value(
                                'listings',
                                'accommodations',
                            )
                        }
                        icon={Hotel}
                    />

                    <StatCard
                        label="Restaurants & Cafes"
                        value={
                            value(
                                'listings',
                                'restaurants',
                            )
                        }
                        icon={UtensilsCrossed}
                    />

                    <StatCard
                        label="Shops"
                        value={
                            value(
                                'listings',
                                'shops',
                            )
                        }
                        icon={Store}
                    />

                    <StatCard
                        label="Equipment"
                        value={
                            value(
                                'listings',
                                'shop_items',
                            )
                        }
                        icon={PackageOpen}
                    />

                    <StatCard
                        label="Vehicles"
                        value={
                            value(
                                'listings',
                                'vehicles',
                            )
                        }
                        icon={Car}
                    />

                </div>

            </DashboardSection>


            {/* SYSTEM OVERVIEW */}

            <DashboardSection
                title="Overview"
            >

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

                    <StatCard
                        label="Users"
                        value={
                            value(
                                'users',
                                'total',
                            )
                        }
                        icon={Users}
                    />

                    <StatCard
                        label="Administrators"
                        value={
                            value(
                                'users',
                                'admins',
                            )
                        }
                        icon={ShieldCheck}
                    />

                    <StatCard
                        label="Pending Role Requests"
                        value={
                            value(
                                'moderation',
                                'pending_role_requests',
                            )
                        }
                        icon={GitPullRequest}
                    />

                    <StatCard
                        label="Reviews"
                        value={
                            value(
                                'moderation',
                                'reviews',
                            )
                        }
                        icon={FileText}
                    />

                </div>

            </DashboardSection>

        </AdminLayout>
    );
}


/*
|--------------------------------------------------------------------------
| DASHBOARD SECTION
|--------------------------------------------------------------------------
*/

function DashboardSection({
    title,
    children,
}) {

    return (

        <section className="mb-6">

            <h2 className="mb-3 text-sm font-black uppercase tracking-wide text-slate-500">
                {
                    title
                }
            </h2>


            {
                children
            }

        </section>
    );
}


/*
|--------------------------------------------------------------------------
| STAT CARD
|--------------------------------------------------------------------------
*/

function StatCard({
    label,
    value,
    icon: Icon,
}) {

    return (

        <div className="min-h-[118px] rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

            <div className="flex h-full items-center justify-between gap-4">

                <div>

                    <p className="text-sm font-semibold text-slate-500">
                        {
                            label
                        }
                    </p>

                    <p className="mt-1 text-3xl font-black text-slate-950">
                        {
                            value
                        }
                    </p>

                </div>


                <div className="shrink-0 rounded-xl bg-blue-50 p-3 text-blue-600">

                    <Icon
                        size={21}
                    />

                </div>

            </div>

        </div>
    );
}