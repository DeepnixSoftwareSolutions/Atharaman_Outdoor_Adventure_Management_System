import { useEffect, useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { Eye, EyeOff, LockKeyhole, Mail, UserRound } from 'lucide-react';

import GuestLayout from '@/Layouts/GuestLayout';
import InputError from '@/Components/InputError';

export default function Register() {
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
    });

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmation, setShowConfirmation] = useState(false);

    useEffect(() => {
        return () => {
            reset('password', 'password_confirmation');
        };
    }, []);

    const submit = event => {
        event.preventDefault();
        post(route('register'));
    };

    return (
        <GuestLayout glass>
            <Head title="Register" />

            <div className="mb-7 text-center">
                <h1 className="text-3xl font-black tracking-tight text-white">
                    Create account
                </h1>

                <p className="mt-2 text-sm text-white/55">
                    Start exploring with ATHARAMAN.
                </p>
            </div>

            <form onSubmit={submit} className="space-y-4">
                <AuthField icon={UserRound} error={errors.name}>
                    <input
                        id="name"
                        name="name"
                        value={data.name}
                        autoComplete="name"
                        autoFocus
                        required
                        onChange={event => setData('name', event.target.value)}
                        placeholder="Full name"
                        className="h-14 w-full rounded-2xl border border-white/15 bg-white/10 pl-12 pr-4 text-sm font-semibold text-white outline-none transition placeholder:text-white/40 focus:border-orange-400/70 focus:bg-white/15 focus:ring-4 focus:ring-orange-400/10"
                    />
                </AuthField>

                <AuthField icon={Mail} error={errors.email}>
                    <input
                        id="email"
                        type="email"
                        name="email"
                        value={data.email}
                        autoComplete="username"
                        required
                        onChange={event => setData('email', event.target.value)}
                        placeholder="Email address"
                        className="h-14 w-full rounded-2xl border border-white/15 bg-white/10 pl-12 pr-4 text-sm font-semibold text-white outline-none transition placeholder:text-white/40 focus:border-orange-400/70 focus:bg-white/15 focus:ring-4 focus:ring-orange-400/10"
                    />
                </AuthField>

                <AuthField icon={LockKeyhole} error={errors.password}>
                    <input
                        id="password"
                        type={showPassword ? 'text' : 'password'}
                        name="password"
                        value={data.password}
                        autoComplete="new-password"
                        required
                        onChange={event => setData('password', event.target.value)}
                        placeholder="Password"
                        className="h-14 w-full rounded-2xl border border-white/15 bg-white/10 pl-12 pr-12 text-sm font-semibold text-white outline-none transition placeholder:text-white/40 focus:border-orange-400/70 focus:bg-white/15 focus:ring-4 focus:ring-orange-400/10"
                    />

                    <button
                        type="button"
                        onClick={() => setShowPassword(previous => !previous)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 transition hover:text-white"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                </AuthField>

                <AuthField icon={LockKeyhole} error={errors.password_confirmation}>
                    <input
                        id="password_confirmation"
                        type={showConfirmation ? 'text' : 'password'}
                        name="password_confirmation"
                        value={data.password_confirmation}
                        autoComplete="new-password"
                        required
                        onChange={event => setData('password_confirmation', event.target.value)}
                        placeholder="Confirm password"
                        className="h-14 w-full rounded-2xl border border-white/15 bg-white/10 pl-12 pr-12 text-sm font-semibold text-white outline-none transition placeholder:text-white/40 focus:border-orange-400/70 focus:bg-white/15 focus:ring-4 focus:ring-orange-400/10"
                    />

                    <button
                        type="button"
                        onClick={() => setShowConfirmation(previous => !previous)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 transition hover:text-white"
                        aria-label={showConfirmation ? 'Hide confirmation password' : 'Show confirmation password'}
                    >
                        {showConfirmation ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                </AuthField>

                <button
                    type="submit"
                    disabled={processing}
                    className="mt-2 flex h-14 w-full items-center justify-center rounded-2xl bg-orange-500 px-5 text-sm font-black text-white shadow-xl shadow-orange-950/20 transition hover:-translate-y-0.5 hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {processing ? 'Creating account...' : 'Create account'}
                </button>
            </form>

            <p className="mt-6 text-center text-sm text-white/50">
                Already have an account?{' '}
                <Link
                    href={route('login')}
                    className="font-black text-white transition hover:text-orange-300"
                >
                    Sign in
                </Link>
            </p>
        </GuestLayout>
    );
}

function AuthField({ icon: Icon, error, children }) {
    return (
        <div>
            <div className="relative">
                <Icon
                    size={18}
                    className="pointer-events-none absolute left-4 top-1/2 z-10 -translate-y-1/2 text-white/40"
                />
                {children}
            </div>

            <InputError message={error} className="mt-2" />
        </div>
    );
}
