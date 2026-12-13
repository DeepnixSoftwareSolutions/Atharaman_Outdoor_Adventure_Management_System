import InputError from '@/Components/InputError';
import { Transition } from '@headlessui/react';
import { useForm } from '@inertiajs/react';
import { KeyRound, ShieldCheck } from 'lucide-react';
import { useRef } from 'react';

const inputClass = 'mt-2 block w-full rounded-xl border-slate-200 bg-slate-50 px-4 py-3 text-sm shadow-sm transition focus:border-orange-400 focus:bg-white focus:ring-orange-400';

export default function UpdatePasswordForm({ className = '' }) {
    const passwordInput = useRef();
    const currentPasswordInput = useRef();
    const { data, setData, errors, put, reset, processing, recentlySuccessful } = useForm({ current_password: '', password: '', password_confirmation: '' });

    const updatePassword = e => {
        e.preventDefault();
        put(route('password.update'), {
            preserveScroll: true,
            onSuccess: () => reset(),
            onError: errors => {
                if (errors.password) { reset('password', 'password_confirmation'); passwordInput.current?.focus(); }
                if (errors.current_password) { reset('current_password'); currentPasswordInput.current?.focus(); }
            },
        });
    };

    return (
        <section className={className}>
            <div className="flex items-start gap-4">
                <div className="rounded-2xl bg-orange-50 p-3 text-orange-600"><KeyRound size={22} /></div>
                <div><p className="text-xs font-black uppercase tracking-[0.18em] text-orange-500">Security</p><h2 className="mt-1 text-2xl font-black text-slate-900">Update Password</h2><p className="mt-2 text-sm leading-6 text-slate-500">Use a strong, unique password to protect your account.</p></div>
            </div>

            <form onSubmit={updatePassword} className="mt-7 space-y-5">
                <Field label="Current Password"><input ref={currentPasswordInput} id="current_password" type="password" value={data.current_password} onChange={e => setData('current_password', e.target.value)} className={inputClass} autoComplete="current-password" /><InputError message={errors.current_password} className="mt-2" /></Field>
                <Field label="New Password"><input ref={passwordInput} id="password" type="password" value={data.password} onChange={e => setData('password', e.target.value)} className={inputClass} autoComplete="new-password" /><InputError message={errors.password} className="mt-2" /></Field>
                <Field label="Confirm New Password"><input id="password_confirmation" type="password" value={data.password_confirmation} onChange={e => setData('password_confirmation', e.target.value)} className={inputClass} autoComplete="new-password" /><InputError message={errors.password_confirmation} className="mt-2" /></Field>
                <div className="flex items-center gap-4 pt-2">
                    <button disabled={processing} className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-5 py-3 text-sm font-black text-white transition hover:bg-orange-600 disabled:opacity-50"><ShieldCheck size={17} />Save Password</button>
                    <Transition show={recentlySuccessful} enter="transition ease-in-out" enterFrom="opacity-0" leave="transition ease-in-out" leaveTo="opacity-0"><p className="text-sm font-bold text-emerald-600">Password updated.</p></Transition>
                </div>
            </form>
        </section>
    );
}

function Field({ label, children }) { return <div><label className="text-xs font-black uppercase tracking-wider text-slate-500">{label}</label>{children}</div>; }
