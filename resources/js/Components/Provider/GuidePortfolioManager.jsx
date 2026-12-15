import { useEffect, useState } from 'react';
import axios from 'axios';
import {
    CalendarDays,
    Camera,
    CheckCircle2,
    Compass,
    Inbox,
    Loader2,
    MessageCircle,
    Phone,
    Plus,
    Trash2,
    XCircle,
} from 'lucide-react';
import GuideAvailabilityCalendar from '@/Components/Common/GuideAvailabilityCalendar';
import { resolveImageUrl } from '@/Components/Public/Catalog/imageHelpers';

function whatsappHref(number) {
    const clean = String(number ?? '').replace(/[^\d]/g, '');
    return clean ? `https://wa.me/${clean}` : '#';
}

export default function GuidePortfolioManager({ locations = [] }) {
    const [activeTab, setActiveTab] = useState('bookings');

    // Bookings
    const [bookings, setBookings] = useState([]);
    const [bookingsLoading, setBookingsLoading] = useState(true);
    const [respondingId, setRespondingId] = useState(null);
    const [replyNotes, setReplyNotes] = useState({});

    // Calendar
    const [calendar, setCalendar] = useState({ booked_dates: [], blocked_dates: [] });
    const [busyDate, setBusyDate] = useState(null);

    // Trips
    const [trips, setTrips] = useState([]);
    const [tripForm, setTripForm] = useState({
        title: '',
        location_id: '',
        trip_date: '',
        duration_days: 1,
        group_size: 4,
        highlights: '',
        image: null,
    });
    const [savingTrip, setSavingTrip] = useState(false);

    // Gallery
    const [gallery, setGallery] = useState([]);
    const [galleryForm, setGalleryForm] = useState({
        image: null,
        caption: '',
        location_name: '',
    });
    const [savingPhoto, setSavingPhoto] = useState(false);

    const [feedback, setFeedback] = useState(null);
    const [error, setError] = useState(null);

    const loadAll = async () => {
        try {
            setBookingsLoading(true);
            const [bRes, cRes, tRes, gRes] = await Promise.all([
                axios.get('/api/vendor/guide/bookings'),
                axios.get('/api/vendor/guide/calendar'),
                axios.get('/api/vendor/guide/trips'),
                axios.get('/api/vendor/guide/gallery'),
            ]);
            setBookings(Array.isArray(bRes.data) ? bRes.data : []);
            setCalendar(cRes.data ?? { booked_dates: [], blocked_dates: [] });
            setTrips(Array.isArray(tRes.data) ? tRes.data : []);
            setGallery(Array.isArray(gRes.data) ? gRes.data : []);
        } catch (err) {
            setError(err.response?.data?.message ?? 'Failed to load guide portfolio data.');
        } finally {
            setBookingsLoading(false);
        }
    };

    useEffect(() => {
        loadAll();
    }, []);

    const pendingCount = bookings.filter(b => b.status === 'pending').length;

    const respondBooking = async (bookingId, action) => {
        try {
            setRespondingId(bookingId);
            setError(null);
            setFeedback(null);
            const { data } = await axios.patch(`/api/vendor/guide/bookings/${bookingId}/respond`, {
                action,
                guide_response_note: replyNotes[bookingId] ?? '',
            });
            setFeedback(data.message);
            await loadAll();
        } catch (err) {
            setError(err.response?.data?.message ?? 'Could not update booking request.');
        } finally {
            setRespondingId(null);
        }
    };

    const toggleCalendarDate = async (isoDate) => {
        try {
            setBusyDate(isoDate);
            setError(null);
            const { data } = await axios.post('/api/vendor/guide/calendar/toggle', { date: isoDate });
            setCalendar(prev => ({
                ...prev,
                booked_dates: data.booked_dates ?? prev.booked_dates,
                blocked_dates: data.blocked_dates ?? prev.blocked_dates,
            }));
        } catch (err) {
            setError(err.response?.data?.message ?? 'Could not toggle date.');
        } finally {
            setBusyDate(null);
        }
    };

    const addTrip = async (e) => {
        e.preventDefault();
        try {
            setSavingTrip(true);
            setError(null);
            setFeedback(null);
            const fd = new FormData();
            fd.append('title', tripForm.title);
            if (tripForm.location_id) fd.append('location_id', tripForm.location_id);
            fd.append('trip_date', tripForm.trip_date);
            fd.append('duration_days', tripForm.duration_days);
            if (tripForm.group_size) fd.append('group_size', tripForm.group_size);
            if (tripForm.highlights) fd.append('highlights', tripForm.highlights);
            if (tripForm.image) fd.append('image', tripForm.image);

            await axios.post('/api/vendor/guide/trips', fd);
            setTripForm({
                title: '',
                location_id: '',
                trip_date: '',
                duration_days: 1,
                group_size: 4,
                highlights: '',
                image: null,
            });
            setFeedback('Past trip added to your portfolio!');
            await loadAll();
        } catch (err) {
            setError(err.response?.data?.message ?? 'Failed to add trip.');
        } finally {
            setSavingTrip(false);
        }
    };

    const deleteTrip = async (tripId) => {
        await axios.delete(`/api/vendor/guide/trips/${tripId}`);
        await loadAll();
    };

    const addGalleryPhoto = async (e) => {
        e.preventDefault();
        if (!galleryForm.image) return;
        try {
            setSavingPhoto(true);
            setError(null);
            setFeedback(null);
            const fd = new FormData();
            fd.append('image', galleryForm.image);
            if (galleryForm.caption) fd.append('caption', galleryForm.caption);
            if (galleryForm.location_name) fd.append('location_name', galleryForm.location_name);

            await axios.post('/api/vendor/guide/gallery', fd);
            setGalleryForm({ image: null, caption: '', location_name: '' });
            setFeedback('Photo uploaded to your gallery!');
            await loadAll();
        } catch (err) {
            setError(err.response?.data?.message ?? 'Failed to upload photo.');
        } finally {
            setSavingPhoto(false);
        }
    };

    const deleteGalleryPhoto = async (photoId) => {
        await axios.delete(`/api/vendor/guide/gallery/${photoId}`);
        await loadAll();
    };

    return (
        <section className="mt-10 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
                <div>
                    <p className="text-xs font-black uppercase tracking-[0.2em] text-blue-600">
                        Guide Portfolio &amp; Bookings
                    </p>
                    <h2 className="mt-1 text-2xl font-black text-slate-900">
                        Manage Requests, Calendar, History &amp; Gallery
                    </h2>
                </div>

                <div className="flex flex-wrap gap-2">
                    {[
                        { id: 'bookings', label: 'Booking Requests', icon: Inbox, badge: pendingCount },
                        { id: 'calendar', label: 'Calendar', icon: CalendarDays },
                        { id: 'trips', label: `Trip History (${trips.length})`, icon: Compass },
                        { id: 'gallery', label: `Gallery (${gallery.length})`, icon: Camera },
                    ].map(tab => {
                        const Icon = tab.icon;
                        return (
                            <button
                                key={tab.id}
                                type="button"
                                onClick={() => setActiveTab(tab.id)}
                                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-black transition ${
                                    activeTab === tab.id
                                        ? 'bg-slate-900 text-white shadow-sm'
                                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                }`}
                            >
                                <Icon size={14} />
                                {tab.label}
                                {tab.badge > 0 && (
                                    <span className="rounded-full bg-orange-500 px-2 py-0.5 text-[10px] font-black text-white">
                                        {tab.badge}
                                    </span>
                                )}
                            </button>
                        );
                    })}
                </div>
            </div>

            {error && (
                <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-bold text-red-700">
                    {error}
                </div>
            )}
            {feedback && (
                <div className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-800">
                    {feedback}
                </div>
            )}

            {/* TAB 1: BOOKING REQUESTS */}
            {activeTab === 'bookings' && (
                bookingsLoading ? (
                    <div className="flex items-center gap-2 py-10 text-sm text-slate-500">
                        <Loader2 size={18} className="animate-spin" /> Loading requests...
                    </div>
                ) : bookings.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 py-14 text-center">
                        <Inbox size={34} className="mx-auto text-slate-300" />
                        <p className="mt-3 font-bold text-slate-700">No booking requests yet</p>
                        <p className="mt-1 text-xs text-slate-500">
                            When travellers request your guiding services, their trip details &amp; contacts appear here.
                        </p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {bookings.map(booking => (
                            <div
                                key={booking.id}
                                className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5"
                            >
                                <div className="flex flex-wrap items-start justify-between gap-4">
                                    <div>
                                        <div className="flex flex-wrap items-center gap-2">
                                            <h3 className="text-lg font-black text-slate-900">
                                                {booking.traveler_name}
                                            </h3>
                                            <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase ${
                                                booking.status === 'accepted'
                                                    ? 'bg-emerald-100 text-emerald-800'
                                                    : booking.status === 'pending'
                                                        ? 'bg-amber-100 text-amber-800'
                                                        : 'bg-slate-200 text-slate-600'
                                            }`}>
                                                {booking.status}
                                            </span>
                                        </div>

                                        <p className="mt-1 text-xs font-bold text-slate-600">
                                            {booking.start_date} → {booking.end_date} • {booking.group_size} travellers
                                            {booking.location ? ` • ${booking.location.name}` : ''}
                                        </p>

                                        {booking.notes && (
                                            <p className="mt-2 text-xs text-slate-600">
                                                Notes: &ldquo;{booking.notes}&rdquo;
                                            </p>
                                        )}
                                    </div>

                                    <div className="flex flex-wrap items-center gap-2">
                                        {booking.traveler_phone && (
                                            <a
                                                href={`tel:${booking.traveler_phone}`}
                                                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-black text-white hover:bg-slate-800"
                                            >
                                                <Phone size={13} />
                                                {booking.traveler_phone}
                                            </a>
                                        )}
                                        {(booking.traveler_whatsapp || booking.traveler_phone) && (
                                            <a
                                                href={whatsappHref(booking.traveler_whatsapp || booking.traveler_phone)}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-black text-white hover:bg-emerald-700"
                                            >
                                                <MessageCircle size={13} />
                                                WhatsApp
                                            </a>
                                        )}
                                    </div>
                                </div>

                                {booking.status === 'pending' && (
                                    <div className="mt-4 flex flex-col gap-3 border-t border-slate-200 pt-4 sm:flex-row sm:items-center">
                                        <input
                                            type="text"
                                            placeholder="Optional reply note for traveller (e.g. meeting point or timing)..."
                                            value={replyNotes[booking.id] ?? ''}
                                            onChange={e => setReplyNotes(prev => ({ ...prev, [booking.id]: e.target.value }))}
                                            className="flex-1 rounded-xl border-slate-300 text-xs focus:border-blue-500 focus:ring-blue-500"
                                        />
                                        <div className="flex gap-2">
                                            <button
                                                type="button"
                                                disabled={respondingId === booking.id}
                                                onClick={() => respondBooking(booking.id, 'accept')}
                                                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-black text-white hover:bg-emerald-700 disabled:opacity-50"
                                            >
                                                <CheckCircle2 size={14} /> Accept
                                            </button>
                                            <button
                                                type="button"
                                                disabled={respondingId === booking.id}
                                                onClick={() => respondBooking(booking.id, 'decline')}
                                                className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-xs font-black text-red-700 hover:bg-red-100 disabled:opacity-50"
                                            >
                                                <XCircle size={14} /> Decline
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )
            )}

            {/* TAB 2: AVAILABILITY CALENDAR */}
            {activeTab === 'calendar' && (
                <div className="grid gap-6 md:grid-cols-2">
                    <div>
                        <GuideAvailabilityCalendar
                            bookedDates={calendar.booked_dates ?? []}
                            blockedDates={calendar.blocked_dates ?? []}
                            onSelectDate={toggleCalendarDate}
                            mode="vendor"
                            busyDate={busyDate}
                        />
                    </div>
                    <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-5">
                        <h3 className="text-base font-black text-slate-900">How Your Calendar Works</h3>
                        <ul className="space-y-2.5 text-xs leading-6 text-slate-600">
                            <li>• <strong>Click any green date</strong> to block it as unavailable (e.g. personal leave or private tour).</li>
                            <li>• <strong>Click a blocked gray date</strong> to make it available again.</li>
                            <li>• <strong>Orange booked dates</strong> are locked automatically whenever you Accept a traveller&apos;s booking request.</li>
                            <li>• Travellers see this exact calendar on your public profile and can only request available dates.</li>
                        </ul>
                    </div>
                </div>
            )}

            {/* TAB 3: TRIP HISTORY */}
            {activeTab === 'trips' && (
                <div className="space-y-6">
                    <form onSubmit={addTrip} className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-5">
                        <p className="text-xs font-black uppercase tracking-wider text-slate-700">
                            Add Past Guided Trip to Portfolio
                        </p>
                        <div className="grid gap-3 sm:grid-cols-3">
                            <input
                                type="text"
                                required
                                placeholder="Trip Title (e.g. Knuckles 2-Day Trek) *"
                                value={tripForm.title}
                                onChange={e => setTripForm(prev => ({ ...prev, title: e.target.value }))}
                                className="rounded-xl border-slate-300 text-sm"
                            />
                            <select
                                value={tripForm.location_id}
                                onChange={e => setTripForm(prev => ({ ...prev, location_id: e.target.value }))}
                                className="rounded-xl border-slate-300 text-sm"
                            >
                                <option value="">Linked Destination (Optional)</option>
                                {locations.map(loc => (
                                    <option key={loc.id} value={loc.id}>{loc.name}</option>
                                ))}
                            </select>
                            <input
                                type="date"
                                required
                                value={tripForm.trip_date}
                                onChange={e => setTripForm(prev => ({ ...prev, trip_date: e.target.value }))}
                                className="rounded-xl border-slate-300 text-sm"
                            />
                        </div>
                        <div className="grid gap-3 sm:grid-cols-3">
                            <input
                                type="number"
                                min="1"
                                placeholder="Duration (Days)"
                                value={tripForm.duration_days}
                                onChange={e => setTripForm(prev => ({ ...prev, duration_days: e.target.value }))}
                                className="rounded-xl border-slate-300 text-sm"
                            />
                            <input
                                type="number"
                                min="1"
                                placeholder="Group Size"
                                value={tripForm.group_size}
                                onChange={e => setTripForm(prev => ({ ...prev, group_size: e.target.value }))}
                                className="rounded-xl border-slate-300 text-sm"
                            />
                            <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                onChange={e => setTripForm(prev => ({ ...prev, image: e.target.files?.[0] ?? null }))}
                                className="text-xs text-slate-500 file:mr-2 file:rounded-lg file:border-0 file:bg-white file:px-3 file:py-2 file:font-bold"
                            />
                        </div>
                        <textarea
                            rows={2}
                            placeholder="Trip highlights or story..."
                            value={tripForm.highlights}
                            onChange={e => setTripForm(prev => ({ ...prev, highlights: e.target.value }))}
                            className="w-full rounded-xl border-slate-300 text-sm"
                        />
                        <button
                            type="submit"
                            disabled={savingTrip}
                            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-black text-white hover:bg-indigo-700 disabled:opacity-50"
                        >
                            {savingTrip ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
                            Add Trip to History
                        </button>
                    </form>

                    <div className="grid gap-3 sm:grid-cols-2">
                        {trips.map(trip => (
                            <div key={trip.id} className="flex items-start justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4">
                                <div>
                                    <p className="text-xs font-bold text-indigo-600">
                                        {trip.trip_date} • {trip.duration_days}d {trip.location ? `• ${trip.location.name}` : ''}
                                    </p>
                                    <p className="mt-1 font-black text-slate-900">{trip.title}</p>
                                    {trip.highlights && (
                                        <p className="mt-1 line-clamp-2 text-xs text-slate-500">{trip.highlights}</p>
                                    )}
                                </div>
                                <button
                                    type="button"
                                    onClick={() => deleteTrip(trip.id)}
                                    className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                                >
                                    <Trash2 size={15} />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* TAB 4: PHOTO GALLERY */}
            {activeTab === 'gallery' && (
                <div className="space-y-6">
                    <form onSubmit={addGalleryPhoto} className="grid gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-5 sm:grid-cols-4">
                        <input
                            type="file"
                            required
                            accept="image/jpeg,image/png,image/webp"
                            onChange={e => setGalleryForm(prev => ({ ...prev, image: e.target.files?.[0] ?? null }))}
                            className="text-xs text-slate-500 file:mr-2 file:rounded-lg file:border-0 file:bg-white file:px-3 file:py-2 file:font-bold"
                        />
                        <input
                            type="text"
                            placeholder="Caption (e.g. Sunrise at Ella Rock)"
                            value={galleryForm.caption}
                            onChange={e => setGalleryForm(prev => ({ ...prev, caption: e.target.value }))}
                            className="rounded-xl border-slate-300 text-sm"
                        />
                        <input
                            type="text"
                            placeholder="Location Name"
                            value={galleryForm.location_name}
                            onChange={e => setGalleryForm(prev => ({ ...prev, location_name: e.target.value }))}
                            className="rounded-xl border-slate-300 text-sm"
                        />
                        <button
                            type="submit"
                            disabled={savingPhoto}
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-600 px-4 py-2.5 text-xs font-black text-white hover:bg-amber-700 disabled:opacity-50"
                        >
                            {savingPhoto ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
                            Upload Photo
                        </button>
                    </form>

                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                        {gallery.map(photo => (
                            <div key={photo.id} className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
                                <img
                                    src={resolveImageUrl(photo.image_url, '')}
                                    alt={photo.caption ?? 'Gallery'}
                                    className="h-40 w-full object-cover"
                                />
                                <button
                                    type="button"
                                    onClick={() => deleteGalleryPhoto(photo.id)}
                                    className="absolute right-2 top-2 rounded-full bg-black/70 p-1.5 text-white hover:bg-red-600"
                                    title="Delete photo"
                                >
                                    <Trash2 size={13} />
                                </button>
                                {photo.caption && (
                                    <div className="bg-white p-2.5 text-xs font-semibold text-slate-700">
                                        {photo.caption}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </section>
    );
}
