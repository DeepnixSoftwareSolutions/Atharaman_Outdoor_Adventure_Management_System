import {
    CircleCheck,
    CircleX,
    MapPin,
    Star,
    UserRound
} from 'lucide-react';

import ImagePreviewGallery from './ImagePreviewGallery';


const labels = {
    accommodation_name: 'Accommodation Name',
    restaurant_name: 'Restaurant / Cafe Name',
    restaurant_type: 'Category',
    cuisine: 'Cuisine',
    avg_price_per_person: 'Avg. Price Per Person',
    opening_time: 'Opening Time',
    closing_time: 'Closing Time',
    offers_takeaway: 'Offers Takeaway',
    is_vegetarian_friendly: 'Vegetarian Friendly',
    description: 'Description',
    address: 'Address',
    contact_number: 'Contact Number',
    whatsapp_number: 'WhatsApp Number',
    email: 'Email',
    budget_tier: 'Budget Tier',
    pricing_model: 'Pricing Model',
    base_price: 'Base Price',
    max_total_capacity: 'Maximum Capacity',
    is_wheelchair_accessible: 'Wheelchair Accessible',

    specialty: 'Specialty',
    bio: 'Biography',
    languages_spoken: 'Languages',
    daily_rate: 'Daily Rate',
    experience_years: 'Experience',

    vehicle_make_model: 'Vehicle',
    registration_number: 'Registration Number',
    rental_type: 'Rental Type',
    driver_name: 'Driver Name',
    vehicle_type: 'Vehicle Type',
    terrain_capability: 'Terrain Capability',
    rate_per_day: 'Rate Per Day',
    rate_per_km: 'Rate Per KM',
    with_driver_rate_per_day: 'With Driver / Day',
    with_driver_rate_per_km: 'With Driver / KM',
    self_drive_rate_per_day: 'Self Drive / Day',
    self_drive_rate_per_km: 'Self Drive / KM',
    passenger_capacity: 'Passenger Capacity',

    shop_name: 'Shop Name',
    items_count: 'Items',

    name: 'Name',
    province: 'Province',
    district: 'District',
    location_type: 'Location Type',
    terrain_difficulty: 'Terrain Difficulty',
    requires_4x4: 'Requires 4x4',
    requires_guide: 'Requires Guide',
    elevation_meters: 'Elevation',

    item_name: 'Item Name',
    item_category: 'Item Category',
    rental_price_per_day: 'Rental Price / Day',
    stock_quantity: 'Stock Quantity',

    latitude: 'Latitude',
    longitude: 'Longitude',
};


const hiddenKeys = new Set([
    'id',
    'user_id',
    'shop_id',
    'coordinates',
    'images',
    'user',
    'shop',
    'locations',
    'reviews',
    'created_at',
    'updated_at',
]);


function readable(value) {

    if (
        value === null ||
        value === undefined ||
        value === ''
    ) {
        return '—';
    }


    if (typeof value === 'boolean') {
        return value ? 'Yes' : 'No';
    }


    if (Array.isArray(value)) {
        return value.length
            ? value
                .map(item =>
                    typeof item === 'object'
                        ? item.name ?? JSON.stringify(item)
                        : item
                )
                .join(', ')
            : '—';
    }


    if (typeof value === 'string') {
        return value
            .replaceAll('_', ' ');
    }


    return String(value);
}


function DetailItem({
    label,
    value
}) {

    const isBoolean =
        typeof value === 'boolean';


    return (

        <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">

            <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
                {label}
            </p>


            {isBoolean ? (

                <div className="mt-2 flex items-center gap-2">

                    {value ? (
                        <CircleCheck
                            size={17}
                            className="text-emerald-600"
                        />
                    ) : (
                        <CircleX
                            size={17}
                            className="text-red-500"
                        />
                    )}

                    <span className="font-semibold text-slate-800">
                        {value ? 'Yes' : 'No'}
                    </span>

                </div>

            ) : (

                <p className="mt-2 whitespace-pre-wrap break-words text-sm font-medium capitalize text-slate-800">
                    {readable(value)}
                </p>
            )}

        </div>
    );
}


export default function EntityDetails({
    entity,
    entityType
}) {

    if (!entity) {
        return null;
    }


    const fields =
        Object.entries(entity)
            .filter(([key]) =>
                !hiddenKeys.has(key) &&
                !key.endsWith('_avg_rating')
            );


    const rating =
        entity.reviews_avg_rating;


    return (

        <div className="space-y-7">


            {/* Images */}

            <ImagePreviewGallery
                existingImages={
                    entity.images ?? []
                }
                label="Gallery"
            />


            {/* General summary */}

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">


                {entity.user && (

                    <div className="rounded-xl border border-slate-200 bg-white p-4">

                        <div className="flex items-center gap-2 text-slate-400">

                            <UserRound size={15} />

                            <p className="text-xs font-bold uppercase tracking-wide">
                                Owner
                            </p>

                        </div>

                        <p className="mt-2 font-bold text-slate-900">
                            {entity.user.name}
                        </p>

                        <p className="text-sm text-slate-500">
                            {entity.user.email}
                        </p>

                    </div>
                )}


                {entity.shop && (

                    <div className="rounded-xl border border-slate-200 bg-white p-4">

                        <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
                            Shop
                        </p>

                        <p className="mt-2 font-bold text-slate-900">
                            {entity.shop.shop_name}
                        </p>

                        <p className="text-sm text-slate-500">
                            {entity.shop.address}
                        </p>

                    </div>
                )}


                {rating !== undefined && (

                    <div className="rounded-xl border border-slate-200 bg-white p-4">

                        <div className="flex items-center gap-2 text-slate-400">

                            <Star size={15} />

                            <p className="text-xs font-bold uppercase tracking-wide">
                                Average Rating
                            </p>

                        </div>

                        <p className="mt-2 text-xl font-black text-slate-900">
                            {
                                rating
                                    ? `${Number(rating).toFixed(1)} / 5`
                                    : 'No ratings'
                            }
                        </p>

                    </div>
                )}


                {
                    entity.latitude !== undefined &&
                    entity.longitude !== undefined &&
                    (

                        <div className="rounded-xl border border-slate-200 bg-white p-4">

                            <div className="flex items-center gap-2 text-slate-400">

                                <MapPin size={15} />

                                <p className="text-xs font-bold uppercase tracking-wide">
                                    Coordinates
                                </p>

                            </div>

                            <p className="mt-2 text-sm font-semibold text-slate-800">
                                {entity.latitude}, {entity.longitude}
                            </p>

                        </div>
                    )
                }

            </div>


            {/* Complete database details */}

            <div>

                <h4 className="mb-4 text-lg font-black text-slate-950">
                    Details
                </h4>

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">

                    {fields
                        .filter(([key]) =>
                            key !== 'latitude' &&
                            key !== 'longitude'
                        )
                        .map(([key, value]) => (

                            <DetailItem
                                key={key}
                                label={
                                    labels[key] ??
                                    key
                                        .replaceAll('_', ' ')
                                        .replace(
                                            /\b\w/g,
                                            letter =>
                                                letter.toUpperCase()
                                        )
                                }
                                value={value}
                            />
                        ))}

                </div>

            </div>


            {entity.locations?.length > 0 && (

                <div>

                    <h4 className="mb-3 text-lg font-black text-slate-950">
                        Associated Locations
                    </h4>

                    <div className="flex flex-wrap gap-2">

                        {entity.locations.map(location => (

                            <span
                                key={location.id}
                                className="rounded-full bg-blue-50 px-3 py-1.5 text-sm font-semibold text-blue-700"
                            >
                                {location.name}
                            </span>
                        ))}

                    </div>

                </div>
            )}


            {entityType === 'shops' &&
                entity.items?.length > 0 && (

                    <div>

                        <h4 className="mb-3 text-lg font-black text-slate-950">
                            Shop Items
                        </h4>

                        <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">

                            {entity.items.map(item => (

                                <div
                                    key={item.id}
                                    className="flex items-center justify-between px-4 py-3"
                                >

                                    <div>

                                        <p className="font-semibold text-slate-900">
                                            {item.item_name}
                                        </p>

                                        <p className="text-xs capitalize text-slate-500">
                                            {
                                                item.item_category
                                                    ?.replaceAll('_', ' ')
                                            }
                                        </p>

                                    </div>

                                    <span className="text-sm font-bold text-slate-700">
                                        Rs. {
                                            Number(
                                                item.rental_price_per_day ?? 0
                                            ).toLocaleString()
                                        }
                                    </span>

                                </div>
                            ))}

                        </div>

                    </div>
                )}

        </div>
    );
}