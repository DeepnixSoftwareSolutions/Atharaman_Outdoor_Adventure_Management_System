import {
    useEffect,
    useState,
} from 'react';

import {
    Loader2,
    MapPin,
} from 'lucide-react';


export default function LocationDisplay({
    latitude,
    longitude,
    showCoordinates = true,
}) {

    const [
        address,
        setAddress,
    ] =
        useState('');


    const [
        loading,
        setLoading,
    ] =
        useState(false);


    useEffect(
        () => {

            const lat =
                Number(latitude);

            const lng =
                Number(longitude);


            if (
                !Number.isFinite(lat)
                ||
                !Number.isFinite(lng)
            ) {
                return;
            }


            const loadAddress =
                async () => {

                    try {

                        setLoading(
                            true,
                        );


                        const params =
                            new URLSearchParams({
                                format:
                                    'jsonv2',

                                lat:
                                    String(lat),

                                lon:
                                    String(lng),

                                addressdetails:
                                    '1',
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


                        if (
                            !response.ok
                        ) {

                            throw new Error(
                                'Unable to retrieve location.',
                            );
                        }


                        const data =
                            await response.json();


                        setAddress(
                            data.display_name
                            ??
                            'Location could not be determined.',
                        );

                    }
                    catch (
                        error
                    ) {

                        console.error(
                            'Location reverse geocoding failed:',
                            error,
                        );


                        setAddress(
                            'Location could not be determined.',
                        );

                    }
                    finally {

                        setLoading(
                            false,
                        );
                    }
                };


            loadAddress();

        },
        [
            latitude,
            longitude,
        ],
    );


    if (
        !latitude
        ||
        !longitude
    ) {

        return (

            <p className="text-sm text-slate-500">
                Location not available.
            </p>
        );
    }


    return (

        <div>

            <div className="flex items-start gap-2">

                <MapPin
                    size={16}
                    className="mt-0.5 shrink-0 text-blue-600"
                />


                {
                    loading
                        ? (

                            <div className="flex items-center gap-2 text-sm text-slate-500">

                                <Loader2
                                    size={14}
                                    className="animate-spin"
                                />

                                Finding location...

                            </div>
                        )
                        : (

                            <p className="text-sm font-semibold leading-6 text-slate-700">
                                {
                                    address
                                    ||
                                    'Location not available.'
                                }
                            </p>
                        )
                }

            </div>


            {
                showCoordinates
                &&
                (

                    <p className="mt-2 text-xs font-medium text-slate-400">
                        {
                            Number(
                                latitude,
                            ).toFixed(
                                6,
                            )
                        }, {
                            Number(
                                longitude,
                            ).toFixed(
                                6,
                            )
                        }
                    </p>
                )
            }

        </div>
    );
}