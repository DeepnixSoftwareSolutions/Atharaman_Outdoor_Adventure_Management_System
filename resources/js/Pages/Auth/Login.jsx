import { useEffect, useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { Eye, EyeOff, LockKeyhole, Mail } from 'lucide-react';

import GuestLayout from '@/Layouts/GuestLayout';
import InputError from '@/Components/InputError';

export default function Login({ status, canResetPassword }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const [showPassword, setShowPassword] = useState(false);

    useEffect(() => {
        return () => {
            reset('password');
        };
    }, []);

    const submit = event => {
        event.preventDefault();
        post(route('login'));
    };

    return (
        <GuestLayout glass>
            <Head title="Log in" />

            <div className="mb-7 text-center">
                <h1 className="text-3xl font-black tracking-tight text-white">
                    Welcome back
                </h1>

                <p className="mt-2 text-sm text-white/55">
                    Sign in to continue exploring.
                </p>
            </div>

            {status && (
                <div className="mb-5 rounded-xl border border-emerald-300/20 bg-emerald-400/10 px-4 py-3 text-sm font-semibold text-emerald-200">
                    {status}
                </div>
            )}

            <form onSubmit={submit} className="space-y-4">
                <AuthField icon={Mail} error={errors.email}>
                    <input
                        id="email"
                        type="email"
                        name="email"
                        value={data.email}
                        autoComplete="username"
                        autoFocus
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
                        autoComplete="current-password"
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

                <div className="flex items-center justify-between gap-4 px-1">
                    <label className="flex items-center gap-2 text-xs font-semibold text-white/55">
                        <input
                            type="checkbox"
                            checked={data.remember}
                            onChange={event => setData('remember', event.target.checked)}
                            className="h-4 w-4 rounded border-white/30 bg-white/10 text-orange-500 focus:ring-orange-400"
                        />
                        Remember me
                    </label>

                    {canResetPassword && (
                        <Link
                            href={route('password.request')}
                            className="text-xs font-bold text-white/65 transition hover:text-orange-300"
                        >
                            Forgot password?
                        </Link>
                    )}
                </div>

                <button
                    type="submit"
                    disabled={processing}
                    className="mt-2 flex h-14 w-full items-center justify-center rounded-2xl bg-orange-500 px-5 text-sm font-black text-white shadow-xl shadow-orange-950/20 transition hover:-translate-y-0.5 hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {processing ? 'Signing in...' : 'Sign in'}
                </button>
            </form>

            <p className="mt-6 text-center text-sm text-white/50">
                New to ATHARAMAN?{' '}
                <Link
                    href={route('register')}
                    className="font-black text-white transition hover:text-orange-300"
                >
                    Create account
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
