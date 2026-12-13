import {
    MapContainer,
    Marker,
    Popup,
    TileLayer
} from 'react-leaflet';

import {
    ExternalLink,
    Navigation
} from 'lucide-react';

import L from 'leaflet';


const markerIcon = L.icon({

    iconUrl:
        'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',

    iconRetinaUrl:
        'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',

    shadowUrl:
        'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',

    iconSize: [
        25,
        41
    ],

    iconAnchor: [
        12,
        41
    ],
});


export default function LocationMap({
    latitude,
    longitude,
    name
}) {

    const lat =
        Number(latitude);

    const lng =
        Number(longitude);


    if (
        !Number.isFinite(lat)
        ||
        !Number.isFinite(lng)
    ) {

        return (

            <div className="flex h-full min-h-[380px] items-center justify-center rounded-[2rem] bg-slate-100 text-sm font-medium text-slate-500">

                Location coordinates unavailable.

            </div>
        );
    }


    const directionsUrl =
        `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;


    return (

        <div className="space-y-4">

            <div className="h-[420px] overflow-hidden rounded-[2rem]">

                <MapContainer
                    center={[
                        lat,
                        lng
                    ]}
                    zoom={14}
                    scrollWheelZoom
                    className="h-full w-full"
                >

                    <TileLayer
                        attribution="&copy; OpenStreetMap contributors"
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />


                    <Marker
                        position={[
                            lat,
                            lng
                        ]}
                        icon={markerIcon}
                    >

                        <Popup>
                            <strong>
                                {name}
                            </strong>
                        </Popup>

                    </Marker>

                </MapContainer>

            </div>


            <div className="flex flex-wrap items-center justify-between gap-3">

                <div className="flex items-center gap-2 text-sm text-slate-500">

                    <Navigation
                        size={16}
                        className="text-orange-500"
                    />

                    {lat.toFixed(6)}, {lng.toFixed(6)}

                </div>


                <a
                    href={directionsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-5 py-3 text-sm font-bold text-white transition hover:bg-slate-800"
                >

                    Get Directions

                    <ExternalLink
                        size={15}
                    />

                </a>

            </div>

        </div>
    );
}