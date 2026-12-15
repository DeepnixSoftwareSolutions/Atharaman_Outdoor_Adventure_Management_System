import { useEffect, useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import axios from 'axios';
import {
    Bookmark,
    CalendarDays,
    CheckCircle2,
    Loader2,
    Lock,
    Send,
} from 'lucide-react';
import GuideAvailabilityCalendar from '@/Components/Common/GuideAvailabilityCalendar';

export default function GuideBookingRequestPanel({ guide }) {
    const { auth } = usePage().props;
    const user = auth?.user ?? null;

    const [bookmarked, setBookmarked] = useState(false);
    const [bookmarkBusy, setBookmarkBusy] = useState(false);

    const [form, setForm] = useState({
        location_id: guide.locations?.[0]?.id ?? '',
        start_date: '',
        end_date: '',
        group_size: 2,
        traveler_name: user?.name ?? '',
        traveler_phone: user?.phone_number ?? '',
        traveler_whatsapp: user?.phone_number ?? '',
        notes: '',
    });

    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);

    useEffect(() => {
        if (!user || user.role === 'admin') return;
        axios
            .get(`/api/interactions/guide/${guide.id}/status`)
            .then(({ data }) => setBookmarked(Boolean(data.bookmarked)))
            .catch(() => {});
    }, [guide.id, user]);

    const toggleBookmark = async () => {
        if (!user || user.role === 'admin') return;
        try {
            setBookmarkBusy(true);
            if (bookmarked) {
                await axios.delete(`/api/interactions/guide/${guide.id}/bookmark`);
                setBookmarked(false);
            } else {
                await axios.post(`/api/interactions/guide/${guide.id}/bookmark`);
                setBookmarked(true);
            }
        } finally {
            setBookmarkBusy(false);
        }
    };

    const handleCalendarPick = (isoDate) => {
        setForm(prev => {
            if (!prev.start_date || (prev.start_date && prev.end_date && prev.end_date !== prev.start_date)) {
                return { ...prev, start_date: isoDate, end_date: isoDate };
            }
            if (isoDate < prev.start_date) {
                return { ...prev, start_date: isoDate, end_date: prev.start_date };
            }
            return { ...prev, end_date: isoDate };
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            setSubmitting(true);
            setError(null);
            setSuccess(null);

            const payload = {
                ...form,
                location_id: form.location_id ? Number(form.location_id) : null,
                group_size: Number(form.group_size),
            };

            const { data } = await axios.post(`/api/guides/${guide.id}/booking-requests`, payload);
            setSuccess(data.message ?? 'Booking request sent!');
            setForm(prev => ({ ...prev, start_date: '', end_date: '', notes: '' }));
        } catch (err) {
            const firstError = err.response?.data?.errors
                ? Object.values(err.response.data.errors).flat()[0]
                : null;
            setError(firstError ?? err.response?.data?.message ?? 'Could not submit booking request.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="space-y-6">
            {/* AVAILABILITY CALENDAR */}
            <section className="rounded-[2rem] border border-slate-100 bg-white p-6 shadow-xl">
                <div className="mb-4 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                        <CalendarDays size={18} className="text-blue-600" />
                        <h3 className="text-base font-black text-slate-900">
                            Availability Calendar
                        </h3>
                    </div>

                    {user && user.role !== 'admin' && (
                        <button
                            type="button"
                            disabled={bookmarkBusy}
                            onClick={toggleBookmark}
                            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-black transition ${
                                bookmarked
                                    ? 'bg-orange-500 text-white'
                                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                            }`}
                        >
                            <Bookmark size={13} className={bookmarked ? 'fill-current' : ''} />
                            {bookmarked ? 'Saved' : 'Save'}
                        </button>
                    )}
                </div>

                <p className="mb-3 text-xs text-slate-500">
                    Click available green dates below to select your trip dates.
                </p>

                <GuideAvailabilityCalendar
                    bookedDates={guide.booked_dates ?? []}
                    blockedDates={guide.blocked_dates ?? []}
                    selectedStart={form.start_date}
                    selectedEnd={form.end_date}
                    onSelectDate={handleCalendarPick}
                    mode="public"
                />
            </section>

            {/* REQUEST TO BOOK */}
            <section className="rounded-[2rem] border border-slate-100 bg-white p-6 shadow-xl">
                <h3 className="text-xl font-black text-slate-900">
                    Request to Book Guide
                </h3>
                <p className="mt-1 text-xs leading-5 text-slate-500">
                    Send your trip dates &amp; contact details. Once the guide accepts, their direct phone &amp; WhatsApp unlock in{' '}
                    <Link href="/my-bookings" className="font-bold text-blue-600 underline">
                        My Guide Requests
                    </Link>.
                </p>

                {!user ? (
                    <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 p-5 text-center">
                        <Lock size={22} className="mx-auto text-slate-400" />
                        <p className="mt-2 text-sm font-bold text-slate-800">
                            Sign in to send a booking request
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                            Travellers can request dates and receive direct guide contact after approval.
                        </p>
                        <Link
                            href="/login"
                            className="mt-4 inline-flex items-center justify-center rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-black text-white hover:bg-blue-700"
                        >
                            Log In to Request
                        </Link>
                    </div>
                ) : user.role === 'admin' ? (
                    <div className="mt-4 rounded-xl bg-slate-50 p-4 text-xs font-semibold text-slate-500">
                        Switch to a traveller account to submit booking requests.
                    </div>
                ) : guide.availability_status === 'unavailable' ? (
                    <div className="mt-4 rounded-xl border border-red-100 bg-red-50 p-4 text-xs font-bold text-red-700">
                        This guide is currently unavailable for new booking requests.
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
                        {error && (
                            <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-bold text-red-700">
                                {error}
                            </div>
                        )}

                        {success && (
                            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-xs font-bold text-emerald-800">
                                <div className="flex items-start gap-2">
                                    <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-600" />
                                    <div>
                                        <p>{success}</p>
                                        <Link href="/my-bookings" className="mt-1 inline-block text-emerald-700 underline">
                                            View My Guide Requests →
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        )}

                        {guide.locations?.length > 0 && (
                            <label className="block">
                                <span className="text-xs font-bold text-slate-600">Destination</span>
                                <select
                                    value={form.location_id}
                                    onChange={e => setForm(prev => ({ ...prev, location_id: e.target.value }))}
                                    className="mt-1 block w-full rounded-xl border-slate-300 text-sm focus:border-blue-500 focus:ring-blue-500"
                                >
                                    <option value="">Custom / Multiple Destinations</option>
                                    {guide.locations.map(loc => (
                                        <option key={loc.id} value={loc.id}>
                                            {loc.name} ({loc.district})
                                        </option>
                                    ))}
                                </select>
                            </label>
                        )}

                        <div className="grid grid-cols-2 gap-3">
                            <label className="block">
                                <span className="text-xs font-bold text-slate-600">Start Date *</span>
                                <input
                                    type="date"
                                    required
                                    value={form.start_date}
                                    onChange={e =>
                                        setForm(prev => ({
                                            ...prev,
                                            start_date: e.target.value,
                                            end_date: prev.end_date && prev.end_date >= e.target.value ? prev.end_date : e.target.value,
                                        }))
                                    }
                                    className="mt-1 block w-full rounded-xl border-slate-300 text-sm focus:border-blue-500 focus:ring-blue-500"
                                />
                            </label>

                            <label className="block">
                                <span className="text-xs font-bold text-slate-600">End Date *</span>
                                <input
                                    type="date"
                                    required
                                    min={form.start_date || undefined}
                                    value={form.end_date}
                                    onChange={e => setForm(prev => ({ ...prev, end_date: e.target.value }))}
                                    className="mt-1 block w-full rounded-xl border-slate-300 text-sm focus:border-blue-500 focus:ring-blue-500"
                                />
                            </label>
                        </div>

                        <label className="block">
                            <span className="text-xs font-bold text-slate-600">
                                Travellers (Max {guide.max_group_size ?? 6}) *
                            </span>
                            <input
                                type="number"
                                min="1"
                                max={guide.max_group_size ?? 20}
                                required
                                value={form.group_size}
                                onChange={e => setForm(prev => ({ ...prev, group_size: e.target.value }))}
                                className="mt-1 block w-full rounded-xl border-slate-300 text-sm focus:border-blue-500 focus:ring-blue-500"
                            />
                        </label>

                        <label className="block">
                            <span className="text-xs font-bold text-slate-600">Your Name *</span>
                            <input
                                type="text"
                                required
                                value={form.traveler_name}
                                onChange={e => setForm(prev => ({ ...prev, traveler_name: e.target.value }))}
                                className="mt-1 block w-full rounded-xl border-slate-300 text-sm focus:border-blue-500 focus:ring-blue-500"
                            />
                        </label>

                        <div className="grid grid-cols-2 gap-3">
                            <label className="block">
                                <span className="text-xs font-bold text-slate-600">Phone *</span>
                                <input
                                    type="text"
                                    required
                                    placeholder="+94 77..."
                                    value={form.traveler_phone}
                                    onChange={e => setForm(prev => ({ ...prev, traveler_phone: e.target.value }))}
                                    className="mt-1 block w-full rounded-xl border-slate-300 text-sm focus:border-blue-500 focus:ring-blue-500"
                                />
                            </label>

                            <label className="block">
                                <span className="text-xs font-bold text-slate-600">WhatsApp</span>
                                <input
                                    type="text"
                                    placeholder="+94 77..."
                                    value={form.traveler_whatsapp}
                                    onChange={e => setForm(prev => ({ ...prev, traveler_whatsapp: e.target.value }))}
                                    className="mt-1 block w-full rounded-xl border-slate-300 text-sm focus:border-blue-500 focus:ring-blue-500"
                                />
                            </label>
                        </div>

                        <label className="block">
                            <span className="text-xs font-bold text-slate-600">Trip Notes</span>
                            <textarea
                                rows={2}
                                placeholder="e.g. Beginner hikers, prefer early sunrise start..."
                                value={form.notes}
                                onChange={e => setForm(prev => ({ ...prev, notes: e.target.value }))}
                                className="mt-1 block w-full rounded-xl border-slate-300 text-sm focus:border-blue-500 focus:ring-blue-500"
                            />
                        </label>

                        <button
                            type="submit"
                            disabled={submitting}
                            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-black text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 disabled:opacity-50"
                        >
                            {submitting ? <Loader2 size={16} className="animate-spin" /> : <Send size={15} />}
                            Send Booking Request
                        </button>
                    </form>
                )}
            </section>
        </div>
    );
}
