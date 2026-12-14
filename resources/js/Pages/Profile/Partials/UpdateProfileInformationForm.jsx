import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';

import {
    Transition,
} from '@headlessui/react';

import {
    Link,
    useForm,
    usePage,
} from '@inertiajs/react';


export default function UpdateProfileInformation({
    mustVerifyEmail,
    status,
    className = '',
}) {

    const {
        auth,
    } = usePage().props;


    const user =
        auth.user;


    const {
        data,
        setData,
        patch,
        errors,
        processing,
        recentlySuccessful,
    } =
        useForm({

            name:
                user.name
                ?? '',

            email:
                user.email
                ?? '',

            phone_number:
                user.phone_number
                ?? '',

            nic_passport_number:
                user.nic_passport_number
                ?? '',

            residential_address:
                user.residential_address
                ?? '',

            date_of_birth:
                user.date_of_birth
                ?? '',

            gender:
                user.gender
                ?? '',

            country:
                user.country
                ?? '',

        });


    const submit = (
        event,
    ) => {

        event.preventDefault();

        patch(
            route(
                'profile.update',
            ),
            {
                preserveScroll: true,
            },
        );
    };


    return (

        <section
            className={
                className
            }
        >

            <header>

                <h2 className="text-xl font-black text-slate-900">
                    Personal Profile
                </h2>

                <p className="mt-1 text-sm leading-6 text-slate-500">
                    Maintain your account and business identity information.
                </p>

            </header>


            <form
                onSubmit={
                    submit
                }
                className="mt-8 space-y-8"
            >

                {/* ACCOUNT */}

                <div className="rounded-[1.7rem] border border-slate-100 bg-slate-50/70 p-5 sm:p-6">

                    <h3 className="mb-4 font-black text-slate-900">
                        Account Information
                    </h3>


                    <div className="grid gap-5 md:grid-cols-2">

                        <div>

                            <InputLabel
                                htmlFor="name"
                                value="Full Name"
                            />

                            <TextInput
                                id="name"
                                className="mt-2 block w-full rounded-xl border-slate-200 bg-slate-50 px-4 py-3 shadow-sm focus:border-orange-400 focus:bg-white focus:ring-orange-400"
                                value={
                                    data.name
                                }
                                onChange={
                                    event =>
                                        setData(
                                            'name',
                                            event.target.value,
                                        )
                                }
                                required
                            />

                            <InputError
                                className="mt-2"
                                message={
                                    errors.name
                                }
                            />

                        </div>


                        <div>

                            <InputLabel
                                htmlFor="email"
                                value="Email"
                            />

                            <TextInput
                                id="email"
                                type="email"
                                className="mt-2 block w-full rounded-xl border-slate-200 bg-slate-50 px-4 py-3 shadow-sm focus:border-orange-400 focus:bg-white focus:ring-orange-400"
                                value={
                                    data.email
                                }
                                onChange={
                                    event =>
                                        setData(
                                            'email',
                                            event.target.value,
                                        )
                                }
                                required
                            />

                            <InputError
                                className="mt-2"
                                message={
                                    errors.email
                                }
                            />

                        </div>

                    </div>


                    {
                        mustVerifyEmail
                        &&
                        user.email_verified_at
                        ===
                        null
                        &&
                        (

                            <div className="mt-4">

                                <p className="text-sm text-slate-700">

                                    Your email address is unverified.

                                    {' '}

                                    <Link
                                        href={
                                            route(
                                                'verification.send',
                                            )
                                        }
                                        method="post"
                                        as="button"
                                        className="font-semibold text-orange-600 underline"
                                    >
                                        Resend verification email
                                    </Link>

                                </p>


                                {
                                    status
                                    ===
                                    'verification-link-sent'
                                    &&
                                    (

                                        <p className="mt-2 text-sm font-semibold text-green-600">
                                            A new verification link has been sent.
                                        </p>
                                    )
                                }

                            </div>
                        )
                    }

                </div>


                <hr className="border-slate-100" />


                {/* BUSINESS IDENTITY */}

                <div className="rounded-[1.7rem] border border-slate-100 bg-slate-50/70 p-5 sm:p-6">

                    <div className="mb-4">

                        <h3 className="font-black text-slate-900">
                            Identity Information
                        </h3>

                        <p className="mt-1 text-xs leading-5 text-slate-500">
                            These details are required before applying for a Guide,
                            Accommodation Owner, Restaurant Owner, Shop Owner or Vehicle Owner role.
                        </p>

                    </div>


                    <div className="grid gap-5 md:grid-cols-2">

                        <div>

                            <InputLabel
                                htmlFor="phone_number"
                                value="Phone Number"
                            />

                            <TextInput
                                id="phone_number"
                                className="mt-2 block w-full rounded-xl border-slate-200 bg-slate-50 px-4 py-3 shadow-sm focus:border-orange-400 focus:bg-white focus:ring-orange-400"
                                value={
                                    data.phone_number
                                }
                                onChange={
                                    event =>
                                        setData(
                                            'phone_number',
                                            event.target.value,
                                        )
                                }
                            />

                            <InputError
                                className="mt-2"
                                message={
                                    errors.phone_number
                                }
                            />

                        </div>


                        <div>

                            <InputLabel
                                htmlFor="nic_passport_number"
                                value="NIC / Passport Number"
                            />

                            <TextInput
                                id="nic_passport_number"
                                className="mt-2 block w-full rounded-xl border-slate-200 bg-slate-50 px-4 py-3 shadow-sm focus:border-orange-400 focus:bg-white focus:ring-orange-400"
                                value={
                                    data.nic_passport_number
                                }
                                onChange={
                                    event =>
                                        setData(
                                            'nic_passport_number',
                                            event.target.value,
                                        )
                                }
                            />

                            <InputError
                                className="mt-2"
                                message={
                                    errors.nic_passport_number
                                }
                            />

                        </div>


                        <div className="md:col-span-2">

                            <InputLabel
                                htmlFor="residential_address"
                                value="Residential Address"
                            />

                            <textarea
                                id="residential_address"
                                rows={3}
                                value={
                                    data.residential_address
                                }
                                onChange={
                                    event =>
                                        setData(
                                            'residential_address',
                                            event.target.value,
                                        )
                                }
                                className="mt-1 block w-full rounded-xl border-slate-200 bg-slate-50 px-4 py-3 shadow-sm focus:border-orange-400 focus:bg-white focus:ring-orange-400"
                            />

                            <InputError
                                className="mt-2"
                                message={
                                    errors.residential_address
                                }
                            />

                        </div>


                        <div>

                            <InputLabel
                                htmlFor="date_of_birth"
                                value="Date of Birth"
                            />

                            <TextInput
                                id="date_of_birth"
                                type="date"
                                className="mt-2 block w-full rounded-xl border-slate-200 bg-slate-50 px-4 py-3 shadow-sm focus:border-orange-400 focus:bg-white focus:ring-orange-400"
                                value={
                                    data.date_of_birth
                                }
                                onChange={
                                    event =>
                                        setData(
                                            'date_of_birth',
                                            event.target.value,
                                        )
                                }
                            />

                            <InputError
                                className="mt-2"
                                message={
                                    errors.date_of_birth
                                }
                            />

                        </div>


                        <div>

                            <InputLabel
                                htmlFor="gender"
                                value="Gender"
                            />

                            <select
                                id="gender"
                                value={
                                    data.gender
                                }
                                onChange={
                                    event =>
                                        setData(
                                            'gender',
                                            event.target.value,
                                        )
                                }
                                className="mt-1 block w-full rounded-xl border-slate-200 bg-slate-50 px-4 py-3 shadow-sm focus:border-orange-400 focus:bg-white focus:ring-orange-400"
                            >

                                <option value="">
                                    Select gender
                                </option>

                                <option value="male">
                                    Male
                                </option>

                                <option value="female">
                                    Female
                                </option>

                                <option value="other">
                                    Other
                                </option>

                                <option value="prefer_not_to_say">
                                    Prefer not to say
                                </option>

                            </select>

                            <InputError
                                className="mt-2"
                                message={
                                    errors.gender
                                }
                            />

                        </div>

                    </div>

                </div>


                <hr className="border-slate-100" />


                {/* PERSONAL LOCATION */}

                <div className="rounded-[1.7rem] border border-slate-100 bg-slate-50/70 p-5 sm:p-6">

                    <h3 className="mb-4 font-black text-slate-900">
                        Location Information
                    </h3>

                    <div className="max-w-xl">
                        <InputLabel
                            htmlFor="country"
                            value="Country"
                        />

                        <TextInput
                            id="country"
                            className="mt-2 block w-full rounded-xl border-slate-200 bg-slate-50 px-4 py-3 shadow-sm focus:border-orange-400 focus:bg-white focus:ring-orange-400"
                            value={data.country}
                            onChange={event => setData('country', event.target.value)}
                        />

                        <InputError
                            className="mt-2"
                            message={errors.country}
                        />
                    </div>

                </div>


                <div className="flex items-center gap-4">

                    <button
                        type="submit"
                        disabled={processing}
                        className="rounded-xl bg-slate-950 px-6 py-3 text-sm font-black text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {processing ? 'Saving...' : 'Save Profile'}
                    </button>


                    <Transition
                        show={
                            recentlySuccessful
                        }
                        enter="transition ease-in-out"
                        enterFrom="opacity-0"
                        leave="transition ease-in-out"
                        leaveTo="opacity-0"
                    >

                        <p className="text-sm font-semibold text-green-600">
                            Saved successfully.
                        </p>

                    </Transition>

                </div>

            </form>

        </section>
    );
}