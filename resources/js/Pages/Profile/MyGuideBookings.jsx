import { useEffect, useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import axios from 'axios';
import {
    CalendarDays,
    CheckCircle2,
    Clock,
    Loader2,
    Lock,
    MapPin,
    MessageCircle,
    Phone,
    Users,
    XCircle,
} from 'lucide-react';
import PublicLayout from '@/Layouts/PublicLayout';
import { resolveImageUrl } from '@/Components/Public/Catalog/imageHelpers';

const STATUS_STYLE = {
    pending: 'bg-amber-100 text-amber-800 border-amber-200',
    accepted: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    declined: 'bg-red-100 text-red-700 border-red-200',
    cancelled: 'bg-slate-100 text-slate-600 border-slate-200',
    completed: 'bg-blue-100 text-blue-800 border-blue-200',
};

function whatsappHref(number) {
    const clean = String(number ?? '').replace(/[^\d]/g, '');
    return clean ? `https://wa.me/${clean}` : '#';
}

export default function MyGuideBookings() {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [cancellingId, setCancellingId] = useState(null);
    const [error, setError] = useState(null);

    const loadBookings = async () => {
        try {
            setLoading(true);
            setError(null);
            const { data } = await axios.get('/api/my-guide-bookings');
            setBookings(Array.isArray(data) ? data : []);
        } catch (err) {
            setError(err.response?.data?.message ?? 'Unable to load your guide booking requests.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadBookings();
    }, []);

    const cancelBooking = async (bookingId) => {
        try {
            setCancellingId(bookingId);
            await axios.patch(`/api/my-guide-bookings/${bookingId}/cancel`);
            await loadBookings();
        } catch (err) {
            setError(err.response?.data?.message ?? 'Could not cancel request.');
        } finally {
            setCancellingId(null);
        }
    };

    return (
        <PublicLayout>
            <Head title="My Guide Requests" />

            <div className="min-h-screen bg-slate-50 pb-24 pt-28">
                <div className="mx-auto max-w-5xl px-6">
                    <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
                        <div>
                            <p className="text-xs font-black uppercase tracking-[0.2em] text-blue-600">
                                Traveller Account
                            </p>
                            <h1 className="mt-2 text-4xl font-black tracking-tight text-slate-900">
                                My Guide Requests
                            </h1>
                            <p className="mt-2 text-sm text-slate-500">
                                Track your guide booking requests. Once a guide accepts, their direct phone &amp; WhatsApp unlock here.
                            </p>
                        </div>

                        <Link
                            href="/guides"
                            className="rounded-xl bg-slate-900 px-5 py-3 text-xs font-black text-white hover:bg-slate-800"
                        >
                            Explore Guides
                        </Link>
                    </div>

                    {error && (
                        <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-bold text-red-700">
                            {error}
                        </div>
                    )}

                    {loading ? (
                        <div className="flex items-center justify-center py-24">
                            <Loader2 size={32} className="animate-spin text-blue-600" />
                        </div>
                    ) : bookings.length === 0 ? (
                        <div className="rounded-[2.5rem] border border-dashed border-slate-200 bg-white px-6 py-20 text-center">
                            <CalendarDays size={44} className="mx-auto text-slate-300" />
                            <h2 className="mt-4 text-2xl font-black text-slate-900">
                                No guide requests yet
                            </h2>
                            <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
                                Open any guide&apos;s profile, check their availability calendar, and send a booking request with your trip dates.
                            </p>
                            <Link
                                href="/guides"
                                className="mt-6 inline-flex rounded-xl bg-blue-600 px-6 py-3 text-sm font-black text-white hover:bg-blue-700"
                            >
                                Browse Guides
                            </Link>
                        </div>
                    ) : (
                        <div className="space-y-5">
                            {bookings.map(booking => {
                                const guideName = booking.guide?.business_profile?.display_name ?? `Guide #${booking.guide_id}`;
                                const thumb = booking.guide?.images?.[0]
                                    ? resolveImageUrl(booking.guide.images[0], null)
                                    : null;
                                const contact = booking.unlocked_contact;

                                return (
                                    <div
                                        key={booking.id}
                                        className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
                                    >
                                        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                                            <div className="flex items-start gap-4">
                                                {thumb && (
                                                    <img
                                                        src={thumb}
                                                        alt={guideName}
                                                        className="h-16 w-16 shrink-0 rounded-2xl object-cover"
                                                    />
                                                )}
                                                <div>
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <Link
                                                            href={`/guides/${booking.guide_id}`}
                                                            className="text-xl font-black text-slate-900 hover:text-blue-600"
                                                        >
                                                            {guideName}
                                                        </Link>
                                                        <span className={`rounded-full border px-3 py-0.5 text-[11px] font-black uppercase ${STATUS_STYLE[booking.status] ?? STATUS_STYLE.pending}`}>
                                                            {booking.status}
                                                        </span>
                                                    </div>

                                                    <div className="mt-2 flex flex-wrap items-center gap-4 text-xs font-bold text-slate-600">
                                                        <span className="inline-flex items-center gap-1">
                                                            <CalendarDays size={13} className="text-blue-600" />
                                                            {booking.start_date} → {booking.end_date}
                                                        </span>
                                                        <span className="inline-flex items-center gap-1">
                                                            <Users size={13} className="text-blue-600" />
                                                            {booking.group_size} {booking.group_size === 1 ? 'traveller' : 'travellers'}
                                                        </span>
                                                        {booking.location && (
                                                            <span className="inline-flex items-center gap-1">
                                                                <MapPin size={13} className="text-emerald-600" />
                                                                {booking.location.name}
                                                            </span>
                                                        )}
                                                    </div>

                                                    {booking.notes && (
                                                        <p className="mt-2 text-xs text-slate-500">
                                                            Your note: &ldquo;{booking.notes}&rdquo;
                                                        </p>
                                                    )}
                                                </div>
                                            </div>

                                            {booking.status === 'pending' && (
                                                <button
                                                    type="button"
                                                    disabled={cancellingId === booking.id}
                                                    onClick={() => cancelBooking(booking.id)}
                                                    className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-xs font-black text-red-700 hover:bg-red-100 disabled:opacity-50"
                                                >
                                                    {cancellingId === booking.id ? (
                                                        <Loader2 size={14} className="animate-spin" />
                                                    ) : (
                                                        <XCircle size={14} />
                                                    )}
                                                    Cancel Request
                                                </button>
                                            )}
                                        </div>

                                        {booking.guide_response_note && (
                                            <div className="mt-4 rounded-2xl bg-slate-50 p-4 text-xs text-slate-700">
                                                <span className="font-black text-slate-900">Guide&apos;s reply: </span>
                                                {booking.guide_response_note}
                                            </div>
                                        )}

                                        {/* ACCEPT-TO-UNLOCK CONTACT */}
                                        <div className="mt-4 border-t border-slate-100 pt-4">
                                            {contact ? (
                                                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
                                                    <div className="flex items-center gap-2 text-xs font-black text-emerald-800">
                                                        <CheckCircle2 size={16} className="text-emerald-600" />
                                                        Request Accepted — Direct Guide Contact Unlocked
                                                    </div>
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        {contact.phone && (
                                                            <a
                                                                href={`tel:${contact.phone}`}
                                                                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-black text-white hover:bg-slate-800"
                                                            >
                                                                <Phone size={13} />
                                                                {contact.phone}
                                                            </a>
                                                        )}
                                                        {contact.whatsapp && (
                                                            <a
                                                                href={whatsappHref(contact.whatsapp)}
                                                                target="_blank"
                                                                rel="noreferrer"
                                                                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-black text-white hover:bg-emerald-700"
                                                            >
                                                                <MessageCircle size={13} />
                                                                WhatsApp
                                                            </a>
                                                        )}
                                                    </div>
                                                </div>
                                            ) : booking.status === 'pending' ? (
                                                <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                                                    <Clock size={14} className="text-amber-500" />
                                                    Waiting for the guide to review your request. Guide contact unlocks automatically once accepted.
                                                </div>
                                            ) : (
                                                <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
                                                    <Lock size={13} />
                                                    Direct guide contact is only unlocked for accepted requests.
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </PublicLayout>
    );
}
