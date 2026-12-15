import { useMemo, useState } from 'react';
import { router } from '@inertiajs/react';
import {
    MapContainer,
    Marker,
    Popup,
    TileLayer,
} from 'react-leaflet';
import {
    ExternalLink,
    Navigation,
    Star,
} from 'lucide-react';
import L from 'leaflet';

const mainMarkerIcon = L.icon({
    iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
    iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
});

const CATEGORY_META = {
    accommodation: {
        label: 'Accommodations',
        color: '#10b981',
        badgeClass: 'bg-emerald-100 text-emerald-800',
        dotClass: 'bg-emerald-500',
    },
    restaurant: {
        label: 'Restaurants & Cafes',
        color: '#f59e0b',
        badgeClass: 'bg-amber-100 text-amber-800',
        dotClass: 'bg-amber-500',
    },
    vehicle: {
        label: 'Transport',
        color: '#06b6d4',
        badgeClass: 'bg-cyan-100 text-cyan-800',
        dotClass: 'bg-cyan-500',
    },
    shop: {
        label: 'Gear & Equipment Shops',
        color: '#8b5cf6',
        badgeClass: 'bg-violet-100 text-violet-800',
        dotClass: 'bg-violet-500',
    },
};

const iconCache = {};

function coloredPinIcon(color) {
    if (iconCache[color]) {
        return iconCache[color];
    }

    const svg = encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="36" viewBox="0 0 28 36">
            <path d="M14 1C6.82 1 1 6.82 1 14c0 9.75 13 21 13 21s13-11.25 13-21C27 6.82 21.18 1 14 1z" fill="${color}" stroke="#ffffff" stroke-width="2"/>
            <circle cx="14" cy="14" r="5" fill="#ffffff"/>
        </svg>`
    );

    iconCache[color] = L.icon({
        iconUrl: `data:image/svg+xml;charset=UTF-8,${svg}`,
        iconSize: [26, 34],
        iconAnchor: [13, 34],
        popupAnchor: [0, -30],
    });

    return iconCache[color];
}

export default function LocationMap({
    latitude,
    longitude,
    name,
    nearbyMarkers = [],
}) {
    const [activeCategory, setActiveCategory] = useState('all');

    const lat = Number(latitude);
    const lng = Number(longitude);

    const validNearby = useMemo(
        () =>
            (Array.isArray(nearbyMarkers) ? nearbyMarkers : []).filter(
                marker =>
                    Number.isFinite(Number(marker.latitude))
                    && Number.isFinite(Number(marker.longitude))
                    && CATEGORY_META[marker.type]
            ),
        [nearbyMarkers]
    );

    const countsByCategory = useMemo(() => {
        const counts = {};
        validNearby.forEach(marker => {
            counts[marker.type] = (counts[marker.type] ?? 0) + 1;
        });
        return counts;
    }, [validNearby]);

    const visibleMarkers = useMemo(
        () =>
            activeCategory === 'all'
                ? validNearby
                : validNearby.filter(marker => marker.type === activeCategory),
        [validNearby, activeCategory]
    );

    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
        return (
            <div className="flex h-full min-h-[380px] items-center justify-center rounded-[2rem] bg-slate-100 text-sm font-medium text-slate-500">
                Location coordinates unavailable.
            </div>
        );
    }

    const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;

    return (
        <div className="space-y-4">
            {validNearby.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                    <button
                        type="button"
                        onClick={() => setActiveCategory('all')}
                        className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-black transition ${
                            activeCategory === 'all'
                                ? 'bg-slate-900 text-white shadow-sm'
                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                    >
                        All Nearby ({validNearby.length})
                    </button>

                    {Object.entries(CATEGORY_META).map(([key, meta]) => {
                        const count = countsByCategory[key] ?? 0;
                        if (count === 0) return null;

                        return (
                            <button
                                key={key}
                                type="button"
                                onClick={() => setActiveCategory(key)}
                                className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-black transition ${
                                    activeCategory === key
                                        ? 'bg-slate-900 text-white shadow-sm'
                                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                                }`}
                            >
                                <span className={`h-2.5 w-2.5 rounded-full ${meta.dotClass}`} />
                                {meta.label} ({count})
                            </button>
                        );
                    })}
                </div>
            )}

            <div className="h-[440px] overflow-hidden rounded-[2rem]">
                <MapContainer
                    center={[lat, lng]}
                    zoom={validNearby.length > 0 ? 12 : 14}
                    scrollWheelZoom
                    className="h-full w-full"
                >
                    <TileLayer
                        attribution="&copy; OpenStreetMap contributors"
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />

                    <Marker position={[lat, lng]} icon={mainMarkerIcon}>
                        <Popup>
                            <div className="min-w-[160px] space-y-1">
                                <span className="inline-block rounded-full bg-orange-100 px-2 py-0.5 text-[10px] font-black uppercase text-orange-700">
                                    Destination
                                </span>
                                <p className="font-bold text-slate-900">{name}</p>
                            </div>
                        </Popup>
                    </Marker>

                    {visibleMarkers.map(marker => {
                        const meta = CATEGORY_META[marker.type];
                        const rating = Number(marker.rating ?? 0);
                        const distanceKm =
                            marker.distance_meters !== null && marker.distance_meters !== undefined
                                ? (Number(marker.distance_meters) / 1000).toFixed(1)
                                : null;

                        return (
                            <Marker
                                key={`${marker.type}-${marker.id}`}
                                position={[Number(marker.latitude), Number(marker.longitude)]}
                                icon={coloredPinIcon(meta.color)}
                            >
                                <Popup>
                                    <div className="min-w-[190px] space-y-2 py-0.5">
                                        <span className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-black uppercase ${meta.badgeClass}`}>
                                            {meta.label}
                                        </span>

                                        <p className="text-sm font-black text-slate-900">
                                            {marker.name}
                                        </p>

                                        <div className="flex items-center justify-between gap-2 text-xs text-slate-600">
                                            <span className="inline-flex items-center gap-1 font-bold">
                                                <Star size={12} className="fill-amber-400 text-amber-400" />
                                                {rating > 0 ? `${rating.toFixed(1)}` : 'New'}
                                                {marker.reviews_count > 0 && (
                                                    <span className="text-slate-400">({marker.reviews_count})</span>
                                                )}
                                            </span>

                                            {distanceKm && (
                                                <span className="font-bold text-emerald-700">
                                                    {distanceKm} km away
                                                </span>
                                            )}
                                        </div>

                                        {marker.href && (
                                            <button
                                                type="button"
                                                onClick={() => router.visit(marker.href)}
                                                className="mt-1 inline-flex w-full items-center justify-center rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-800"
                                            >
                                                View Details
                                            </button>
                                        )}
                                    </div>
                                </Popup>
                            </Marker>
                        );
                    })}
                </MapContainer>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-sm text-slate-500">
                    <Navigation size={16} className="text-orange-500" />
                    {lat.toFixed(6)}, {lng.toFixed(6)}
                </div>

                <a
                    href={directionsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-5 py-3 text-sm font-bold text-white transition hover:bg-slate-800"
                >
                    Get Directions
                    <ExternalLink size={15} />
                </a>
            </div>
        </div>
    );
}
