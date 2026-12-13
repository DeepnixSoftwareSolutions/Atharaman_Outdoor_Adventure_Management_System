import { X } from 'lucide-react';

export default function Modal({ open, title, onClose, children, wide = false }) {
    if (!open) return null;
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-sm" onMouseDown={onClose}>
            <section onMouseDown={(e) => e.stopPropagation()} className={`max-h-[92vh] w-full overflow-hidden rounded-2xl bg-white shadow-2xl ${wide ? 'max-w-5xl' : 'max-w-2xl'}`}>
                <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
                    <h3 className="text-lg font-bold text-slate-950">{title}</h3>
                    <button onClick={onClose} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><X size={18} /></button>
                </div>
                <div className="max-h-[calc(92vh-68px)] overflow-y-auto p-6">{children}</div>
            </section>
        </div>
    );
}
