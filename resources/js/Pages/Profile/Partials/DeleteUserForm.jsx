import InputError from '@/Components/InputError';
import Modal from '@/Components/Modal';
import { AlertTriangle, Trash2 } from 'lucide-react';
import { useForm } from '@inertiajs/react';
import { useRef, useState } from 'react';

export default function DeleteUserForm({ className = '' }) {
    const [confirmingUserDeletion, setConfirmingUserDeletion] = useState(false);
    const passwordInput = useRef();
    const { data, setData, delete: destroy, processing, reset, errors, clearErrors } = useForm({ password: '' });

    const deleteUser = e => {
        e.preventDefault();
        destroy(route('profile.destroy'), {
            preserveScroll: true,
            onSuccess: () => closeModal(),
            onError: () => passwordInput.current?.focus(),
            onFinish: () => reset(),
        });
    };

    const closeModal = () => { setConfirmingUserDeletion(false); clearErrors(); reset(); };

    return (
        <section className={`h-full ${className}`}>
            <div className="flex items-start gap-4">
                <div className="rounded-2xl bg-red-50 p-3 text-red-600"><AlertTriangle size={22} /></div>
                <div><p className="text-xs font-black uppercase tracking-[0.18em] text-red-500">Danger Zone</p><h2 className="mt-1 text-2xl font-black text-slate-900">Delete Account</h2></div>
            </div>
            <p className="mt-5 text-sm leading-7 text-slate-500">Permanently delete your account and the data directly associated with it. This action cannot be undone.</p>
            <button type="button" onClick={() => setConfirmingUserDeletion(true)} className="mt-7 inline-flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-5 py-3 text-sm font-black text-red-700 transition hover:bg-red-600 hover:text-white"><Trash2 size={17} />Delete Account</button>

            <Modal show={confirmingUserDeletion} onClose={closeModal}>
                <form onSubmit={deleteUser} className="p-7 sm:p-8">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600"><AlertTriangle size={22} /></div>
                    <h2 className="mt-5 text-2xl font-black text-slate-900">Delete your ATHARAMAN account?</h2>
                    <p className="mt-3 text-sm leading-7 text-slate-500">This is permanent. Enter your password to confirm account deletion.</p>
                    <input ref={passwordInput} type="password" value={data.password} onChange={e => setData('password', e.target.value)} className="mt-6 block w-full rounded-xl border-slate-200 bg-slate-50 px-4 py-3 text-sm focus:border-red-400 focus:ring-red-400" placeholder="Password" autoFocus />
                    <InputError message={errors.password} className="mt-2" />
                    <div className="mt-7 flex justify-end gap-3"><button type="button" onClick={closeModal} className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-black text-slate-600 hover:bg-slate-50">Cancel</button><button disabled={processing} className="rounded-xl bg-red-600 px-5 py-3 text-sm font-black text-white hover:bg-red-700 disabled:opacity-50">Permanently Delete</button></div>
                </form>
            </Modal>
        </section>
    );
}
