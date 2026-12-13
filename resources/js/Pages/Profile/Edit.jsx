import PublicLayout from '@/Layouts/PublicLayout';
import { Head, Link } from '@inertiajs/react';
import {
    BadgeCheck,
    BriefcaseBusiness,
    CircleAlert,
    Heart,
    LockKeyhole,
    UserRound,
} from 'lucide-react';

import BusinessRolesSection from './Partials/BusinessRolesSection';
import DeleteUserForm from './Partials/DeleteUserForm';
import UpdatePasswordForm from './Partials/UpdatePasswordForm';
import UpdateProfileInformationForm from './Partials/UpdateProfileInformationForm';

export default function Edit({
    mustVerifyEmail,
    status,
    businessIdentityComplete,
}) {
    return (
        <PublicLayout>
            <Head title="My Profile" />

            <div className="min-h-screen bg-slate-50 pb-24">
                <section className="relative overflow-hidden bg-slate-950 px-6 pb-24 pt-20 text-white">
                    <div className="absolute inset-0 opacity-20">
                        <img
                            src="https://images.pexels.com/photos/1271619/pexels-photo-1271619.jpeg?auto=compress&cs=tinysrgb&w=1800"
                            alt=""
                            className="h-full w-full object-cover"
                        />
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/90 to-slate-950/50" />

                    <div className="relative mx-auto max-w-7xl lg:px-2">
                        <p className="text-xs font-black uppercase tracking-[0.3em] text-orange-400">Account & Preferences</p>
                        <h1 className="mt-4 text-4xl font-black tracking-tight md:text-6xl">My ATHARAMAN Hub</h1>
                        <p className="mt-4 max-w-2xl text-base leading-7 text-white/60">
                            Keep your personal identity and provider profile information in one place.
                        </p>
                    </div>
                </section>

                <div className="relative z-10 mx-auto -mt-10 max-w-7xl px-6 lg:px-8">
                    <div className="mb-8 grid gap-4 md:grid-cols-2">
                        <StatusCard
                            complete={businessIdentityComplete}
                            icon={BadgeCheck}
                            title="Business Identity"
                            completeText="Eligible for business-role applications"
                            incompleteText="Complete identity details before applying"
                            href="#profile-information"
                        />
                        <Link
                            href="/saved"
                            className="group rounded-[1.7rem] border border-slate-100 bg-white p-5 shadow-lg shadow-slate-200/60 transition hover:-translate-y-1 hover:shadow-xl"
                        >
                            <div className="flex items-center justify-between">
                                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50 text-rose-600"><Heart size={20} /></div>
                                <span className="text-xs font-black uppercase tracking-wider text-rose-500">Open</span>
                            </div>
                            <p className="mt-5 font-black text-slate-900">Saved & Wishlist</p>
                            <p className="mt-1 text-sm leading-6 text-slate-500">Return to destinations and services you bookmarked.</p>
                        </Link>
                    </div>

                    <div className="grid gap-8 lg:grid-cols-[230px_minmax(0,1fr)]">
                        <aside className="lg:sticky lg:top-28 lg:self-start">
                            <div className="rounded-[1.7rem] border border-slate-100 bg-white p-3 shadow-sm">
                                <ProfileNav href="#profile-information" icon={UserRound} label="Profile & Identity" />
                                <ProfileNav href="#business-roles" icon={BriefcaseBusiness} label="Business Roles" />
                                <ProfileNav href="#security" icon={LockKeyhole} label="Security" />
                            </div>
                        </aside>

                        <div className="space-y-7">
                            <section id="profile-information" className="scroll-mt-28 rounded-[2.2rem] border border-slate-100 bg-white p-6 shadow-lg shadow-slate-200/50 sm:p-9">
                                <UpdateProfileInformationForm mustVerifyEmail={mustVerifyEmail} status={status} />
                            </section>

                            <section id="business-roles" className="scroll-mt-28 rounded-[2.2rem] border border-slate-100 bg-white p-6 shadow-lg shadow-slate-200/50 sm:p-9">
                                <BusinessRolesSection businessIdentityComplete={businessIdentityComplete} />
                            </section>

                            <section id="security" className="scroll-mt-28 grid gap-7 xl:grid-cols-2">
                                <div className="rounded-[2.2rem] border border-slate-100 bg-white p-6 shadow-lg shadow-slate-200/50 sm:p-8">
                                    <UpdatePasswordForm />
                                </div>
                                <div className="rounded-[2.2rem] border border-red-100 bg-white p-6 shadow-lg shadow-slate-200/50 sm:p-8">
                                    <DeleteUserForm />
                                </div>
                            </section>
                        </div>
                    </div>
                </div>
            </div>
        </PublicLayout>
    );
}

function StatusCard({ complete, icon: Icon, title, completeText, incompleteText, href }) {
    return (
        <a href={href} className="group rounded-[1.7rem] border border-slate-100 bg-white p-5 shadow-lg shadow-slate-200/60 transition hover:-translate-y-1 hover:shadow-xl">
            <div className="flex items-center justify-between">
                <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${complete ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}><Icon size={20} /></div>
                {complete ? <BadgeCheck size={19} className="text-emerald-500" /> : <CircleAlert size={19} className="text-amber-500" />}
            </div>
            <p className="mt-5 font-black text-slate-900">{title}</p>
            <p className="mt-1 text-sm leading-6 text-slate-500">{complete ? completeText : incompleteText}</p>
        </a>
    );
}

function ProfileNav({ href, icon: Icon, label }) {
    return <a href={href} className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold text-slate-600 transition hover:bg-orange-50 hover:text-orange-700"><Icon size={17} />{label}</a>;
}
