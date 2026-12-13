import {
    MapContainer,
    Marker,
    TileLayer,
    useMap,
    useMapEvents,
} from 'react-leaflet';

import {
    Loader2,
    MapPin,
    Search,
} from 'lucide-react';

import L from 'leaflet';

import {
    useCallback,
    useEffect,
    useState,
} from 'react';


const markerIcon = L.icon({
    iconUrl:
        'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',

    iconRetinaUrl:
        'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',

    shadowUrl:
        'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',

    iconSize: [
        25,
        41,
    ],

    iconAnchor: [
        12,
        41,
    ],

    popupAnchor: [
        1,
        -34,
    ],

    shadowSize: [
        41,
        41,
    ],
});


const DEFAULT_POSITION = [
    7.8731,
    80.7718,
];


/*
|--------------------------------------------------------------------------
| Map click listener
|--------------------------------------------------------------------------
*/

function MapClickHandler({
    onSelect,
}) {

    useMapEvents({

        click(event) {

            onSelect(
                event.latlng.lat,
                event.latlng.lng,
            );
        },
    });


    return null;
}


/*
|--------------------------------------------------------------------------
| Move map when coordinates change
|--------------------------------------------------------------------------
*/

function MapController({
    latitude,
    longitude,
    zoom = 14,
}) {

    const map =
        useMap();


    useEffect(
        () => {

            const lat =
                Number(
                    latitude,
                );

            const lng =
                Number(
                    longitude,
                );


            if (
                Number.isFinite(lat)
                &&
                Number.isFinite(lng)
                &&
                latitude !== ''
                &&
                longitude !== ''
            ) {

                map.setView(
                    [
                        lat,
                        lng,
                    ],
                    zoom,
                );
            }

        },
        [
            latitude,
            longitude,
            map,
            zoom,
        ],
    );


    return null;
}


/*
|--------------------------------------------------------------------------
| Main component
|--------------------------------------------------------------------------
*/

export default function LocationMapPicker({
    latitude,
    longitude,
    locationLabel = '',
    onChange,
    height = '360px',
}) {

    /*
    |--------------------------------------------------------------------------
    | Search
    |--------------------------------------------------------------------------
    */

    const [
        searchQuery,
        setSearchQuery,
    ] =
        useState('');


    const [
        searchResults,
        setSearchResults,
    ] =
        useState([]);


    const [
        searching,
        setSearching,
    ] =
        useState(false);


    const [
        searchError,
        setSearchError,
    ] =
        useState(null);


    /*
    |--------------------------------------------------------------------------
    | Reverse-geocoded address
    |--------------------------------------------------------------------------
    */

    const [
        selectedAddress,
        setSelectedAddress,
    ] =
        useState(
            locationLabel
            ??
            '',
        );


    const [
        addressLoading,
        setAddressLoading,
    ] =
        useState(false);


    /*
    |--------------------------------------------------------------------------
    | Coordinates
    |--------------------------------------------------------------------------
    */

    const lat =
        Number(
            latitude,
        );


    const lng =
        Number(
            longitude,
        );


    const hasCoordinates =
        Number.isFinite(lat)
        &&
        Number.isFinite(lng)
        &&
        latitude !== ''
        &&
        longitude !== '';


    const position =
        hasCoordinates
            ? [
                lat,
                lng,
            ]
            : DEFAULT_POSITION;


    /*
    |--------------------------------------------------------------------------
    | Reverse geocode
    |--------------------------------------------------------------------------
    */

    const reverseGeocode =
        useCallback(
            async (
                selectedLat,
                selectedLng,
            ) => {

                try {

                    setAddressLoading(
                        true,
                    );


                    const params =
                        new URLSearchParams({
                            format: 'jsonv2',
                            lat: String(selectedLat),
                            lon: String(selectedLng),
                            addressdetails: '1',
                        });


                    const response =
                        await fetch(
                            `https://nominatim.openstreetmap.org/reverse?${params.toString()}`,
                            {
                                headers: {
                                    Accept:
                                        'application/json',
                                },
                            },
                        );


                    if (!response.ok) {
                        throw new Error(
                            'Unable to retrieve address.',
                        );
                    }


                    const data =
                        await response.json();


                    const address =
                        data.display_name
                        ??
                        'Location could not be determined.';


                    setSelectedAddress(
                        address,
                    );


                    return address;

                }
                catch (error) {

                    console.error(
                        'Reverse geocoding failed:',
                        error,
                    );


                    setSelectedAddress(
                        'Location could not be determined.',
                    );


                    return null;

                }
                finally {

                    setAddressLoading(
                        false,
                    );
                }
            },
            [],
        );


    /*
    |--------------------------------------------------------------------------
    | Resolve existing coordinates when component loads / changes
    |--------------------------------------------------------------------------
    */

    useEffect(
        () => {

            setSelectedAddress(
                locationLabel
                ??
                '',
            );

        },
        [
            locationLabel,
        ],
    );


    /*
    |--------------------------------------------------------------------------
    | Select any coordinate
    |--------------------------------------------------------------------------
    */

    const selectCoordinates =
        async (
            selectedLat,
            selectedLng,
        ) => {

            const finalLat =
                Number(
                    selectedLat,
                );

            const finalLng =
                Number(
                    selectedLng,
                );


            if (
                !Number.isFinite(finalLat)
                ||
                !Number.isFinite(finalLng)
            ) {
                return;
            }


            const address =
                await reverseGeocode(
                    finalLat,
                    finalLng,
                );


            onChange({
                latitude:
                    finalLat,

                longitude:
                    finalLng,

                locationLabel:
                    address
                    ??
                    '',
            });
        };


    /*
    |--------------------------------------------------------------------------
    | Search Nominatim
    |--------------------------------------------------------------------------
    */

    const searchLocation =
        async () => {

            const query =
                searchQuery.trim();


            if (
                !query
            ) {
                return;
            }


            setSearching(
                true,
            );

            setSearchError(
                null,
            );

            setSearchResults(
                [],
            );


            try {

                const params =
                    new URLSearchParams({
                        q:
                            query,

                        format:
                            'jsonv2',

                        addressdetails:
                            '1',

                        limit:
                            '5',

                        countrycodes:
                            'lk',
                    });


                const response =
                    await fetch(
                        `https://nominatim.openstreetmap.org/search?${params.toString()}`,
                        {
                            headers: {
                                Accept:
                                    'application/json',
                            },
                        },
                    );


                if (
                    !response.ok
                ) {

                    throw new Error(
                        'Location search failed.',
                    );
                }


                const results =
                    await response.json();


                setSearchResults(
                    results,
                );


                if (
                    results.length
                    ===
                    0
                ) {

                    setSearchError(
                        'No matching locations found.',
                    );
                }

            }
            catch (
                error
            ) {

                console.error(
                    'Map search error:',
                    error,
                );


                setSearchError(
                    'Could not search for that location.',
                );

            }
            finally {

                setSearching(
                    false,
                );
            }
        };


    /*
    |--------------------------------------------------------------------------
    | Select search result
    |--------------------------------------------------------------------------
    */

    const selectSearchResult =
        result => {

            const selectedLat =
                Number(
                    result.lat,
                );

            const selectedLng =
                Number(
                    result.lon,
                );


            if (
                !Number.isFinite(selectedLat)
                ||
                !Number.isFinite(selectedLng)
            ) {
                return;
            }


            const address =
                result.display_name
                ??
                '';


            setSelectedAddress(
                address,
            );


            setSearchQuery(
                address,
            );


            onChange({
                latitude:
                    selectedLat,

                longitude:
                    selectedLng,

                locationLabel:
                    address,
            });


            setSearchResults(
                [],
            );


            setSearchError(
                null,
            );
        };


    return (

        <div className="space-y-4">


            {/* TITLE */}

            <div>

                <div className="flex items-center gap-2">

                    <MapPin
                        size={17}
                        className="text-blue-600"
                    />

                    <p className="text-sm font-bold text-slate-700">
                        Select Location on Map
                    </p>

                </div>


                <p className="mt-1 text-xs text-slate-500">
                    Search for a place or address, then fine-tune the exact location by clicking the map.
                </p>

            </div>


            {/* SEARCH */}

            <div className="relative">

                <div className="flex gap-2">

                    <div className="relative flex-1">

                        <Search
                            size={17}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                        />


                        <input
                            type="text"
                            value={
                                searchQuery
                            }
                            onChange={
                                event =>
                                    setSearchQuery(
                                        event.target.value,
                                    )
                            }
                            onKeyDown={
                                event => {

                                    if (
                                        event.key
                                        ===
                                        'Enter'
                                    ) {

                                        event.preventDefault();

                                        searchLocation();
                                    }
                                }
                            }
                            placeholder="Search place or address..."
                            className="w-full rounded-xl border-slate-300 py-2.5 pl-10 pr-3 text-sm"
                        />

                    </div>


                    <button
                        type="button"
                        onClick={
                            searchLocation
                        }
                        disabled={
                            searching
                            ||
                            !searchQuery.trim()
                        }
                        className="flex items-center gap-2 rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                    >

                        {
                            searching
                                ? (
                                    <Loader2
                                        size={16}
                                        className="animate-spin"
                                    />
                                )
                                : (
                                    <Search
                                        size={16}
                                    />
                                )
                        }

                        Search

                    </button>

                </div>


                {
                    searchResults.length > 0
                    &&
                    (

                        <div className="absolute left-0 right-0 z-[1000] mt-2 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">

                            {
                                searchResults.map(
                                    result => (

                                        <button
                                            key={
                                                result.place_id
                                            }
                                            type="button"
                                            onClick={
                                                () =>
                                                    selectSearchResult(
                                                        result,
                                                    )
                                            }
                                            className="flex w-full items-start gap-3 border-b border-slate-100 px-4 py-3 text-left transition last:border-b-0 hover:bg-blue-50"
                                        >

                                            <MapPin
                                                size={17}
                                                className="mt-0.5 shrink-0 text-blue-600"
                                            />


                                            <div>

                                                <p className="text-sm font-semibold text-slate-800">
                                                    {
                                                        result.display_name
                                                    }
                                                </p>


                                                {
                                                    result.type
                                                    &&
                                                    (

                                                        <p className="mt-0.5 text-xs capitalize text-slate-400">
                                                            {
                                                                result.type.replaceAll(
                                                                    '_',
                                                                    ' ',
                                                                )
                                                            }
                                                        </p>
                                                    )
                                                }

                                            </div>

                                        </button>
                                    ),
                                )
                            }

                        </div>
                    )
                }


                {
                    searchError
                    &&
                    (

                        <p className="mt-2 text-sm font-medium text-red-600">
                            {
                                searchError
                            }
                        </p>
                    )
                }

            </div>


            {/* MAP */}

            <div
                className="overflow-hidden rounded-2xl border border-slate-200"
                style={{
                    height,
                }}
            >

                <MapContainer
                    center={
                        position
                    }
                    zoom={
                        hasCoordinates
                            ? 14
                            : 7
                    }
                    scrollWheelZoom
                    className="h-full w-full"
                >

                    <TileLayer
                        attribution='&copy; OpenStreetMap contributors'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />


                    <MapClickHandler
                        onSelect={
                            selectCoordinates
                        }
                    />


                    <MapController
                        latitude={
                            latitude
                        }
                        longitude={
                            longitude
                        }
                    />


                    {
                        hasCoordinates
                        &&
                        (

                            <Marker
                                position={[
                                    lat,
                                    lng,
                                ]}
                                icon={
                                    markerIcon
                                }
                            />
                        )
                    }

                </MapContainer>

            </div>


            {/* SELECTED LOCATION */}

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">

                <p className="text-xs font-black uppercase tracking-wide text-slate-400">
                    Selected Location
                </p>


                {
                    addressLoading
                        ? (

                            <div className="mt-2 flex items-center gap-2 text-sm text-slate-500">

                                <Loader2
                                    size={15}
                                    className="animate-spin"
                                />

                                Finding address...

                            </div>
                        )
                        : (

                            <p className="mt-2 text-sm font-semibold leading-6 text-slate-700">
                                {
                                    selectedAddress
                                    ||
                                    'Select a location on the map.'
                                }
                            </p>
                        )
                }


                {
                    hasCoordinates
                    &&
                    (

                        <div className="mt-3 border-t border-slate-200 pt-3">

                            <p className="text-xs font-bold text-slate-400">
                                Coordinates
                            </p>

                            <p className="mt-1 text-xs font-medium text-slate-500">
                                {
                                    lat.toFixed(
                                        6,
                                    )
                                }, {
                                    lng.toFixed(
                                        6,
                                    )
                                }
                            </p>

                        </div>
                    )
                }

            </div>

        </div>
    );
}