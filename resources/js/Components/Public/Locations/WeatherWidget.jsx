import {
    Cloud,
    CloudRain,
    Droplets,
    Sun,
    Thermometer,
    Wind
} from 'lucide-react';

import {
    useEffect,
    useState
} from 'react';


function weatherDescription(
    code
) {

    if (
        code === 0
    ) {
        return 'Clear sky';
    }


    if (
        [
            1,
            2,
            3
        ].includes(code)
    ) {
        return 'Partly cloudy';
    }


    if (
        [
            45,
            48
        ].includes(code)
    ) {
        return 'Foggy';
    }


    if (
        code >= 51
        &&
        code <= 67
    ) {
        return 'Rain';
    }


    if (
        code >= 80
        &&
        code <= 82
    ) {
        return 'Rain showers';
    }


    if (
        code >= 95
    ) {
        return 'Thunderstorms';
    }


    return 'Mixed weather';
}


function WeatherIcon({
    code,
    size = 30
}) {

    if (
        code === 0
    ) {

        return (
            <Sun
                size={size}
            />
        );
    }


    if (
        code >= 51
    ) {

        return (
            <CloudRain
                size={size}
            />
        );
    }


    return (
        <Cloud
            size={size}
        />
    );
}


export default function WeatherWidget({
    latitude,
    longitude
}) {

    const [
        weather,
        setWeather
    ] = useState(null);


    const [
        loading,
        setLoading
    ] = useState(true);


    const [
        error,
        setError
    ] = useState(false);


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

                setLoading(false);
                setError(true);

                return;
            }


            const loadWeather =
                async () => {

                    try {

                        setLoading(true);
                        setError(false);


                        const params =
                            new URLSearchParams({

                                latitude:
                                    String(lat),

                                longitude:
                                    String(lng),

                                current:
                                    [
                                        'temperature_2m',
                                        'apparent_temperature',
                                        'relative_humidity_2m',
                                        'precipitation',
                                        'weather_code',
                                        'wind_speed_10m'
                                    ].join(','),

                                daily:
                                    [
                                        'weather_code',
                                        'temperature_2m_max',
                                        'temperature_2m_min',
                                        'precipitation_probability_max'
                                    ].join(','),

                                timezone:
                                    'auto',

                                forecast_days:
                                    '5'
                            });


                        const response =
                            await fetch(
                                `https://api.open-meteo.com/v1/forecast?${params}`
                            );


                        if (
                            !response.ok
                        ) {

                            throw new Error(
                                'Weather request failed.'
                            );
                        }


                        const data =
                            await response.json();


                        setWeather(
                            data
                        );

                    } catch (exception) {

                        console.error(
                            'Weather error:',
                            exception
                        );

                        setError(true);

                    } finally {

                        setLoading(false);
                    }
                };


            loadWeather();

        },
        [
            latitude,
            longitude
        ]
    );


    if (loading) {

        return (

            <div className="rounded-[2rem] border border-slate-100 bg-white p-8 shadow-xl">

                <div className="flex min-h-[220px] items-center justify-center">

                    <div className="h-9 w-9 animate-spin rounded-full border-4 border-blue-100 border-t-blue-500" />

                </div>

            </div>
        );
    }


    if (
        error
        ||
        !weather?.current
    ) {

        return (

            <div className="rounded-[2rem] border border-slate-100 bg-white p-8 text-center shadow-xl">

                <Cloud
                    size={34}
                    className="mx-auto text-slate-300"
                />

                <p className="mt-3 text-sm font-semibold text-slate-500">
                    Weather unavailable
                </p>

            </div>
        );
    }


    const current =
        weather.current;


    return (

        <div className="overflow-hidden rounded-[2rem] border border-slate-100 bg-white shadow-xl">

            <div className="bg-gradient-to-br from-blue-500 to-cyan-400 p-7 text-white">

                <div className="mb-6 flex items-start justify-between">

                    <div>

                        <p className="text-[10px] font-black uppercase tracking-[0.25em] text-white/70">
                            Current Weather
                        </p>


                        <p className="mt-2 text-5xl font-black">
                            {
                                Math.round(
                                    current.temperature_2m
                                )
                            }°C
                        </p>


                        <p className="mt-1 text-sm font-semibold text-white/80">
                            {
                                weatherDescription(
                                    current.weather_code
                                )
                            }
                        </p>

                    </div>


                    <WeatherIcon
                        code={
                            current.weather_code
                        }
                        size={52}
                    />

                </div>


                <div className="grid grid-cols-2 gap-3">

                    <WeatherStat
                        icon={Thermometer}
                        label="Feels Like"
                        value={`${Math.round(current.apparent_temperature)}°C`}
                    />


                    <WeatherStat
                        icon={Droplets}
                        label="Humidity"
                        value={`${current.relative_humidity_2m}%`}
                    />


                    <WeatherStat
                        icon={Wind}
                        label="Wind"
                        value={`${Math.round(current.wind_speed_10m)} km/h`}
                    />


                    <WeatherStat
                        icon={CloudRain}
                        label="Precipitation"
                        value={`${current.precipitation} mm`}
                    />

                </div>

            </div>


            {
                weather.daily
                &&
                (

                    <div className="p-5">

                        <p className="mb-4 text-xs font-black uppercase tracking-widest text-slate-400">
                            Next Days
                        </p>


                        <div className="space-y-2">

                            {
                                weather.daily.time
                                    .slice(
                                        1,
                                        5
                                    )
                                    .map(
                                        (
                                            date,
                                            index
                                        ) => {

                                            const dataIndex =
                                                index + 1;


                                            return (

                                                <div
                                                    key={date}
                                                    className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3"
                                                >

                                                    <span className="text-xs font-bold text-slate-600">

                                                        {
                                                            new Date(
                                                                `${date}T12:00:00`
                                                            )
                                                                .toLocaleDateString(
                                                                    'en-US',
                                                                    {
                                                                        weekday:
                                                                            'short'
                                                                    }
                                                                )
                                                        }

                                                    </span>


                                                    <WeatherIcon
                                                        code={
                                                            weather.daily
                                                                .weather_code[
                                                                    dataIndex
                                                                ]
                                                        }
                                                        size={18}
                                                    />


                                                    <span className="text-xs font-bold text-slate-700">

                                                        {
                                                            Math.round(
                                                                weather.daily
                                                                    .temperature_2m_max[
                                                                        dataIndex
                                                                    ]
                                                            )
                                                        }° / {
                                                            Math.round(
                                                                weather.daily
                                                                    .temperature_2m_min[
                                                                        dataIndex
                                                                    ]
                                                            )
                                                        }°

                                                    </span>

                                                </div>
                                            );
                                        }
                                    )
                            }

                        </div>

                    </div>
                )
            }

        </div>
    );
}


function WeatherStat({
    icon: Icon,
    label,
    value
}) {

    return (

        <div className="rounded-xl bg-white/10 p-3 backdrop-blur-sm">

            <Icon
                size={15}
                className="mb-2 text-white/80"
            />

            <p className="text-[9px] font-bold uppercase tracking-wider text-white/60">
                {label}
            </p>

            <p className="mt-0.5 text-sm font-bold">
                {value}
            </p>

        </div>
    );
}