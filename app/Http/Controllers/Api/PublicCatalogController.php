<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;

use App\Models\Guide;
use App\Models\Accommodation;
use App\Models\Restaurant;
use App\Models\Location;
use App\Models\Shop;
use App\Models\ShopItem;
use App\Models\Vehicle;

use App\Services\SpatialSearchService;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;


class PublicCatalogController extends Controller
{
    public function __construct(
        protected SpatialSearchService $spatialSearchService
    ) {
    }


    /*
    |--------------------------------------------------------------------------
    | LOCATIONS
    |--------------------------------------------------------------------------
    */

    public function getLocations(
        Request $request
    ): JsonResponse {

        $perPage = min(
            max((int) $request->query('per_page', 8), 1),
            50
        );

        $page = max(
            1,
            (int) $request->query('page', 1)
        );

        $query = Location::query()
            ->select('locations.*')
            ->selectRaw(
                'ST_X(coordinates::geometry) AS longitude,
                 ST_Y(coordinates::geometry) AS latitude'
            )
            ->with([
                'images' => fn ($imageQuery) => $imageQuery->where('is_primary', true),
            ])
            ->withAvg('reviews', 'rating')
            ->withCount('reviews')
            ->when(
                $request->query('type'),
                fn ($locationQuery, $type) => $locationQuery->where('location_type', $type)
            )
            ->when(
                trim((string) $request->query('search', '')),
                function ($locationQuery, $search) {
                    $locationQuery->where(function ($inner) use ($search) {
                        $inner
                            ->where('name', 'ilike', "%{$search}%")
                            ->orWhere('district', 'ilike', "%{$search}%")
                            ->orWhere('province', 'ilike', "%{$search}%");
                    });
                }
            )
            ->orderByRaw('reviews_avg_rating DESC NULLS LAST')
            ->orderBy('name');

        return response()->json(
            $query->paginate($perPage, ['*'], 'page', $page)
        );
    }


    public function showLocation(
        int $id
    ): JsonResponse {

        $location =
            Location::query()

                ->select(
                    'locations.*'
                )

                ->selectRaw(
                    '
                    ST_X(coordinates::geometry) AS longitude,
                    ST_Y(coordinates::geometry) AS latitude
                    '
                )

                ->with([
                    'images',

                    'reviews' =>
                        fn ($query) =>
                            $query
                                ->with(
                                    'user:id,name'
                                )
                                ->latest(),
                ])

                ->withAvg(
                    'reviews',
                    'rating'
                )

                ->withCount(
                    'reviews'
                )

                ->findOrFail(
                    $id
                );


        return response()->json(
            $location
        );
    }


    /*
    |--------------------------------------------------------------------------
    | ACCOMMODATIONS
    |--------------------------------------------------------------------------
    */

    public function getAccommodations(
        Request $request
    ): JsonResponse {

        $validated =
            $request->validate([

                'search' => [
                    'nullable',
                    'string',
                    'max:255',
                ],

                'budget_tier' => [
                    'nullable',
                    'in:budget,mid_range,luxury',
                ],

                'per_page' => [
                    'nullable',
                    'integer',
                    'min:1',
                    'max:50',
                ],
            ]);


        $perPage =
            min(
                (int) (
                    $validated['per_page']
                    ??
                    8
                ),
                50
            );


        $search =
            trim(
                $validated['search']
                ??
                ''
            );


        $budgetTier =
            $validated['budget_tier']
            ??
            null;


        $accommodations =
            Accommodation::query()

                ->select(
                    'accommodations.*'
                )

                ->selectRaw(
                    '
                    ST_X(coordinates::geometry) AS longitude,
                    ST_Y(coordinates::geometry) AS latitude
                    '
                )

                ->with([

                    'images' =>
                        fn ($query) =>
                            $query
                                ->where(
                                    'is_primary',
                                    true
                                )
                                ->orderBy(
                                    'id'
                                ),

                    'businessProfile:id,role_id,display_name',
                ])

                ->withAvg(
                    'reviews',
                    'rating'
                )

                ->withCount(
                    'reviews'
                )


                /*
                |--------------------------------------------------------------------------
                | BUDGET FILTER
                |--------------------------------------------------------------------------
                */

                ->when(
                    $budgetTier,
                    fn ($query) =>
                        $query->where(
                            'budget_tier',
                            $budgetTier
                        )
                )


                /*
                |--------------------------------------------------------------------------
                | SEARCH
                |--------------------------------------------------------------------------
                */

                ->when(
                    $search,
                    function ($query) use ($search) {

                        $query->where(
                            function ($inner) use ($search) {

                                $inner

                                    ->where(
                                        'accommodation_name',
                                        'ilike',
                                        "%{$search}%"
                                    )

                                    ->orWhere(
                                        'address',
                                        'ilike',
                                        "%{$search}%"
                                    )

                                    ->orWhere(
                                        'description',
                                        'ilike',
                                        "%{$search}%"
                                    )

                                    ->orWhere(
                                        'pricing_model',
                                        'ilike',
                                        "%{$search}%"
                                    )

                                    ->orWhereHas(
                                        'businessProfile',
                                        fn ($profileQuery) =>
                                            $profileQuery->where(
                                                'display_name',
                                                'ilike',
                                                "%{$search}%"
                                            )
                                    );
                            }
                        );
                    }
                )


                /*
                |--------------------------------------------------------------------------
                | ORDER
                |--------------------------------------------------------------------------
                */

                ->orderByRaw(
                    'reviews_avg_rating DESC NULLS LAST'
                )

                ->orderBy(
                    'accommodation_name'
                )

                ->paginate(
                    $perPage
                );


        /*
        |--------------------------------------------------------------------------
        | PUBLIC CONTACT PRIVACY
        |--------------------------------------------------------------------------
        */

        $accommodations
            ->getCollection()
            ->each(
                fn (Accommodation $accommodation) =>
                    $accommodation->makeHidden([
                        'contact_number',
                        'whatsapp_number',
                        'email',
                    ])
            );

        return response()->json(
            $accommodations
        );
    }


    public function showAccommodation(
        int $id
    ): JsonResponse {

        $accommodation =
            Accommodation::query()

                ->select(
                    'accommodations.*'
                )

                ->selectRaw(
                    '
                    ST_X(coordinates::geometry) AS longitude,
                    ST_Y(coordinates::geometry) AS latitude
                    '
                )

                ->with([

                    'images' =>
                        fn ($query) =>
                            $query
                                ->orderByDesc(
                                    'is_primary'
                                )
                                ->orderBy(
                                    'id'
                                ),

                    'reviews' =>
                        fn ($query) =>
                            $query
                                ->with(
                                    'user:id,name'
                                )
                                ->latest(),

                    'businessProfile' =>
                        fn ($query) =>
                            $query
                                ->select([
                                    'id',
                                    'role_id',
                                    'display_name',
                                    'description',
                                ])
                                ->with(
                                    'role:id,name,display_name'
                                ),
                ])

                ->withAvg(
                    'reviews',
                    'rating'
                )

                ->withCount(
                    'reviews'
                )

                ->findOrFail(
                    $id
                );


        /*
        |--------------------------------------------------------------------------
        | CONTACT AVAILABILITY
        |--------------------------------------------------------------------------
        |
        | Actual contact values must not be included in the public catalog
        | response. They are returned only through the authenticated
        | interaction endpoint after the user explicitly requests them.
        |
        */

        $accommodation->setAttribute(
            'contact_options',
            [

                'phone' =>
                    filled(
                        $accommodation->contact_number
                    ),

                'whatsapp' =>
                    filled(
                        $accommodation->whatsapp_number
                    ),

                'email' =>
                    filled(
                        $accommodation->email
                    ),
            ]
        );


        /*
        |--------------------------------------------------------------------------
        | HIDE CONTACT VALUES
        |--------------------------------------------------------------------------
        */

        $accommodation->makeHidden([
            'contact_number',
            'whatsapp_number',
            'email',
        ]);


        return response()->json(
            $accommodation
        );
    }


    /*
    |--------------------------------------------------------------------------
    | NEARBY LOCATIONS FOR ACCOMMODATION
    |--------------------------------------------------------------------------
    |
    | Returns the nearest public Locations within the system-defined
    | 30 km radius around an Accommodation.
    |
    */

    public function getAccommodationNearbyLocations(
        int $id
    ): JsonResponse {

        /*
        |--------------------------------------------------------------------------
        | FIXED SYSTEM RULES
        |--------------------------------------------------------------------------
        */

        $radius =
            30000; // 30 km


        $limit =
            6;


        /*
        |--------------------------------------------------------------------------
        | ACCOMMODATION COORDINATES
        |--------------------------------------------------------------------------
        */

        $accommodation =
            Accommodation::query()

                ->select([
                    'id',
                    'accommodation_name',
                ])

                ->selectRaw(
                    'ST_Y(coordinates::geometry) AS latitude'
                )

                ->selectRaw(
                    'ST_X(coordinates::geometry) AS longitude'
                )

                ->findOrFail(
                    $id
                );


        if (
            $accommodation->latitude === null
            ||
            $accommodation->longitude === null
        ) {

            return response()->json([
                'locations' => [],
            ]);
        }


        /*
        |--------------------------------------------------------------------------
        | LOCATIONS WITHIN 30 KM
        |--------------------------------------------------------------------------
        */

        $locations =
            Location::query()

                ->whereNotNull(
                    'coordinates'
                )

                ->whereRaw(
                    '
                    ST_DWithin(
                        coordinates,
                        ST_SetSRID(
                            ST_MakePoint(?, ?),
                            4326
                        )::geography,
                        ?
                    )
                    ',
                    [
                        $accommodation->longitude,
                        $accommodation->latitude,
                        $radius,
                    ]
                )

                ->select([
                    'id',
                    'name',
                    'location_type',
                    'province',
                    'district',
                    'description',
                    'terrain_difficulty',
                    'elevation_meters',
                ])

                ->selectRaw(
                    '
                    ST_Distance(
                        coordinates,
                        ST_SetSRID(
                            ST_MakePoint(?, ?),
                            4326
                        )::geography
                    ) AS distance_meters
                    ',
                    [
                        $accommodation->longitude,
                        $accommodation->latitude,
                    ]
                )

                ->with([
                    'images' =>
                        fn ($query) =>
                            $query
                                ->orderByDesc(
                                    'is_primary'
                                )
                                ->orderBy(
                                    'id'
                                )
                                ->limit(
                                    1
                                ),
                ])

                ->withAvg(
                    'reviews',
                    'rating'
                )

                ->withCount(
                    'reviews'
                )

                ->orderBy(
                    'distance_meters'
                )

                ->limit(
                    $limit
                )

                ->get();


        return response()->json([
            'locations' =>
                $locations,
        ]);
    }


    /*
    |--------------------------------------------------------------------------
    | RESTAURANTS
    |--------------------------------------------------------------------------
    */

    public function getRestaurants(
        Request $request
    ): JsonResponse {

        $validated =
            $request->validate([

                'search' => [
                    'nullable',
                    'string',
                    'max:255',
                ],

                'budget_tier' => [
                    'nullable',
                    'in:budget,mid_range,luxury',
                ],

                'restaurant_type' => [
                    'nullable',
                    'in:restaurant,cafe,local_eatery,bakery,street_food',
                ],

                'per_page' => [
                    'nullable',
                    'integer',
                    'min:1',
                    'max:50',
                ],
            ]);


        $perPage =
            min(
                (int) (
                    $validated['per_page']
                    ??
                    8
                ),
                50
            );


        $search =
            trim(
                $validated['search']
                ??
                ''
            );


        $budgetTier =
            $validated['budget_tier']
            ??
            null;


        $restaurantType =
            $validated['restaurant_type']
            ??
            null;


        $restaurants =
            Restaurant::query()

                ->select(
                    'restaurants.*'
                )

                ->selectRaw(
                    '
                    ST_X(coordinates::geometry) AS longitude,
                    ST_Y(coordinates::geometry) AS latitude
                    '
                )

                ->with([

                    'images' =>
                        fn ($query) =>
                            $query
                                ->where(
                                    'is_primary',
                                    true
                                )
                                ->orderBy(
                                    'id'
                                ),

                    'businessProfile:id,role_id,display_name',
                ])

                ->withAvg(
                    'reviews',
                    'rating'
                )

                ->withCount(
                    'reviews'
                )


                /*
                |--------------------------------------------------------------------------
                | BUDGET FILTER
                |--------------------------------------------------------------------------
                */

                ->when(
                    $budgetTier,
                    fn ($query) =>
                        $query->where(
                            'budget_tier',
                            $budgetTier
                        )
                )

                ->when(
                    $restaurantType,
                    fn ($query) =>
                        $query->where(
                            'restaurant_type',
                            $restaurantType
                        )
                )


                /*
                |--------------------------------------------------------------------------
                | SEARCH
                |--------------------------------------------------------------------------
                */

                ->when(
                    $search,
                    function ($query) use ($search) {

                        $query->where(
                            function ($inner) use ($search) {

                                $inner

                                    ->where(
                                        'restaurant_name',
                                        'ilike',
                                        "%{$search}%"
                                    )

                                    ->orWhere(
                                        'address',
                                        'ilike',
                                        "%{$search}%"
                                    )

                                    ->orWhere(
                                        'description',
                                        'ilike',
                                        "%{$search}%"
                                    )

                                    ->orWhere(
                                        'cuisine',
                                        'ilike',
                                        "%{$search}%"
                                    )

                                    ->orWhere(
                                        'restaurant_type',
                                        'ilike',
                                        "%{$search}%"
                                    )

                                    ->orWhereHas(
                                        'businessProfile',
                                        fn ($profileQuery) =>
                                            $profileQuery->where(
                                                'display_name',
                                                'ilike',
                                                "%{$search}%"
                                            )
                                    );
                            }
                        );
                    }
                )


                /*
                |--------------------------------------------------------------------------
                | ORDER
                |--------------------------------------------------------------------------
                */

                ->orderByRaw(
                    'reviews_avg_rating DESC NULLS LAST'
                )

                ->orderBy(
                    'restaurant_name'
                )

                ->paginate(
                    $perPage
                );


        /*
        |--------------------------------------------------------------------------
        | PUBLIC CONTACT PRIVACY
        |--------------------------------------------------------------------------
        */

        $restaurants
            ->getCollection()
            ->each(
                fn (Restaurant $restaurant) =>
                    $restaurant->makeHidden([
                        'contact_number',
                        'whatsapp_number',
                        'email',
                    ])
            );

        return response()->json(
            $restaurants
        );
    }


    public function showRestaurant(
        int $id
    ): JsonResponse {

        $restaurant =
            Restaurant::query()

                ->select(
                    'restaurants.*'
                )

                ->selectRaw(
                    '
                    ST_X(coordinates::geometry) AS longitude,
                    ST_Y(coordinates::geometry) AS latitude
                    '
                )

                ->with([

                    'images' =>
                        fn ($query) =>
                            $query
                                ->orderByDesc(
                                    'is_primary'
                                )
                                ->orderBy(
                                    'id'
                                ),

                    'menuItems' =>
                        fn ($query) =>
                            $query
                                ->with('images')
                                ->orderByDesc('is_available')
                                ->orderBy('category')
                                ->orderBy('item_name'),

                    'reviews' =>
                        fn ($query) =>
                            $query
                                ->with(
                                    'user:id,name'
                                )
                                ->latest(),

                    'businessProfile' =>
                        fn ($query) =>
                            $query
                                ->select([
                                    'id',
                                    'role_id',
                                    'display_name',
                                    'description',
                                ])
                                ->with(
                                    'role:id,name,display_name'
                                ),
                ])

                ->withAvg(
                    'reviews',
                    'rating'
                )

                ->withCount(
                    'reviews'
                )

                ->findOrFail(
                    $id
                );


        /*
        |--------------------------------------------------------------------------
        | CONTACT AVAILABILITY
        |--------------------------------------------------------------------------
        |
        | Actual contact values must not be included in the public catalog
        | response. They are returned only through the authenticated
        | interaction endpoint after the user explicitly requests them.
        |
        */

        $restaurant->setAttribute(
            'contact_options',
            [

                'phone' =>
                    filled(
                        $restaurant->contact_number
                    ),

                'whatsapp' =>
                    filled(
                        $restaurant->whatsapp_number
                    ),

                'email' =>
                    filled(
                        $restaurant->email
                    ),
            ]
        );


        /*
        |--------------------------------------------------------------------------
        | HIDE CONTACT VALUES
        |--------------------------------------------------------------------------
        */

        $restaurant->makeHidden([
            'contact_number',
            'whatsapp_number',
            'email',
        ]);


        return response()->json(
            $restaurant
        );
    }


    /*
    |--------------------------------------------------------------------------
    | NEARBY LOCATIONS FOR RESTAURANT
    |--------------------------------------------------------------------------
    |
    | Returns the nearest public Locations within the system-defined
    | 30 km radius around a Restaurant.
    |
    */

    public function getRestaurantNearbyLocations(
        int $id
    ): JsonResponse {

        /*
        |--------------------------------------------------------------------------
        | FIXED SYSTEM RULES
        |--------------------------------------------------------------------------
        */

        $radius =
            30000; // 30 km


        $limit =
            6;


        /*
        |--------------------------------------------------------------------------
        | RESTAURANT COORDINATES
        |--------------------------------------------------------------------------
        */

        $restaurant =
            Restaurant::query()

                ->select([
                    'id',
                    'restaurant_name',
                ])

                ->selectRaw(
                    'ST_Y(coordinates::geometry) AS latitude'
                )

                ->selectRaw(
                    'ST_X(coordinates::geometry) AS longitude'
                )

                ->findOrFail(
                    $id
                );


        if (
            $restaurant->latitude === null
            ||
            $restaurant->longitude === null
        ) {

            return response()->json([
                'locations' => [],
            ]);
        }


        /*
        |--------------------------------------------------------------------------
        | LOCATIONS WITHIN 30 KM
        |--------------------------------------------------------------------------
        */

        $locations =
            Location::query()

                ->whereNotNull(
                    'coordinates'
                )

                ->whereRaw(
                    '
                    ST_DWithin(
                        coordinates,
                        ST_SetSRID(
                            ST_MakePoint(?, ?),
                            4326
                        )::geography,
                        ?
                    )
                    ',
                    [
                        $restaurant->longitude,
                        $restaurant->latitude,
                        $radius,
                    ]
                )

                ->select([
                    'id',
                    'name',
                    'location_type',
                    'province',
                    'district',
                    'description',
                    'terrain_difficulty',
                    'elevation_meters',
                ])

                ->selectRaw(
                    '
                    ST_Distance(
                        coordinates,
                        ST_SetSRID(
                            ST_MakePoint(?, ?),
                            4326
                        )::geography
                    ) AS distance_meters
                    ',
                    [
                        $restaurant->longitude,
                        $restaurant->latitude,
                    ]
                )

                ->with([
                    'images' =>
                        fn ($query) =>
                            $query
                                ->orderByDesc(
                                    'is_primary'
                                )
                                ->orderBy(
                                    'id'
                                )
                                ->limit(
                                    1
                                ),
                ])

                ->withAvg(
                    'reviews',
                    'rating'
                )

                ->withCount(
                    'reviews'
                )

                ->orderBy(
                    'distance_meters'
                )

                ->limit(
                    $limit
                )

                ->get();


        return response()->json([
            'locations' =>
                $locations,
        ]);
    }


    /*
    |--------------------------------------------------------------------------
    | GUIDES
    |--------------------------------------------------------------------------
    */

    public function getGuides(
        Request $request
    ): JsonResponse {

        $validated =
            $request->validate([

                'search' => [
                    'nullable',
                    'string',
                    'max:255',
                ],

                'specialty' => [
                    'nullable',
                    'string',
                    'max:255',
                ],

                'per_page' => [
                    'nullable',
                    'integer',
                    'min:1',
                    'max:50',
                ],
            ]);


        $perPage =
            min(
                (int) (
                    $validated['per_page']
                    ??
                    8
                ),
                50
            );


        $search =
            trim(
                $validated['search']
                ??
                ''
            );


        $specialty =
            trim(
                $validated['specialty']
                ??
                ''
            );


        $guides =
            Guide::query()

                ->select(
                    'guides.*'
                )

                ->selectRaw(
                    '
                    ST_X(coordinates::geometry) AS longitude,
                    ST_Y(coordinates::geometry) AS latitude
                    '
                )

                ->with([

                    'images' =>
                        fn ($query) =>
                            $query
                                ->where(
                                    'is_primary',
                                    true
                                )
                                ->orderBy(
                                    'id'
                                ),

                    'businessProfile:id,role_id,display_name',

                    'locations:id,name',
                ])

                ->withAvg(
                    'reviews',
                    'rating'
                )

                ->withCount(
                    'reviews'
                )


                /*
                |--------------------------------------------------------------------------
                | SPECIALTY FILTER
                |--------------------------------------------------------------------------
                */

                ->when(
                    $specialty,
                    fn ($query) =>
                        $query->where(
                            'specialty',
                            'ilike',
                            "%{$specialty}%"
                        )
                )


                /*
                |--------------------------------------------------------------------------
                | SEARCH
                |--------------------------------------------------------------------------
                |
                | Public Guide identity comes from BusinessProfile.display_name.
                | Do not fall back to the underlying User.name for public search.
                |
                */

                ->when(
                    $search,
                    function ($query) use ($search) {

                        $query->where(
                            function ($inner) use ($search) {

                                $inner

                                    ->where(
                                        'specialty',
                                        'ilike',
                                        "%{$search}%"
                                    )

                                    ->orWhere(
                                        'bio',
                                        'ilike',
                                        "%{$search}%"
                                    )

                                    ->orWhereRaw(
                                        'languages_spoken::text ILIKE ?',
                                        [
                                            "%{$search}%"
                                        ]
                                    )

                                    ->orWhere(
                                        'location_label',
                                        'ilike',
                                        "%{$search}%"
                                    )

                                    ->orWhereHas(
                                        'businessProfile',
                                        fn ($profileQuery) =>
                                            $profileQuery->where(
                                                'display_name',
                                                'ilike',
                                                "%{$search}%"
                                            )
                                    )

                                    ->orWhereHas(
                                        'locations',
                                        fn ($locationQuery) =>
                                            $locationQuery->where(
                                                'name',
                                                'ilike',
                                                "%{$search}%"
                                            )
                                    );
                            }
                        );
                    }
                )


                /*
                |--------------------------------------------------------------------------
                | ORDER
                |--------------------------------------------------------------------------
                */

                ->orderByRaw(
                    'reviews_avg_rating DESC NULLS LAST'
                )

                ->orderBy(
                    'id'
                )

                ->paginate(
                    $perPage
                );


        /*
        |--------------------------------------------------------------------------
        | PUBLIC CONTACT PRIVACY
        |--------------------------------------------------------------------------
        */

        $guides
            ->getCollection()
            ->each(
                fn (Guide $guide) =>
                    $guide->makeHidden([
                        'contact_number',
                        'whatsapp_number',
                    ])
            );

        return response()->json(
            $guides
        );
    }


    public function showGuide(
        int $id
    ): JsonResponse {

        $guide =
            Guide::query()

                ->select(
                    'guides.*'
                )

                ->selectRaw(
                    '
                    ST_X(coordinates::geometry) AS longitude,
                    ST_Y(coordinates::geometry) AS latitude
                    '
                )

                ->with([

                    'images' =>
                        fn ($query) =>
                            $query->orderBy(
                                'id'
                            ),

                    'trips' =>
                        fn ($query) =>
                            $query
                                ->with([
                                    'location:id,name,district',
                                    'images',
                                ])
                                ->orderByDesc('trip_date'),

                    'galleryPhotos' =>
                        fn ($query) =>
                            $query->latest(),

                    'reviews' =>
                        fn ($query) =>
                            $query
                                ->with(
                                    'user:id,name'
                                )
                                ->latest(),

                    'businessProfile' =>
                        fn ($query) =>
                            $query
                                ->select([
                                    'id',
                                    'role_id',
                                    'display_name',

                                    /*
                                    * Loaded only so we can determine availability.
                                    * They are hidden before serialization.
                                    */
                                    'business_email',
                                    'contact_number',
                                    'whatsapp_number',

                                    'description',
                                    'qualifications',
                                ])
                                ->with(
                                    'role:id,name,display_name'
                                ),

                    'locations' =>
                        fn ($query) =>
                            $query
                                ->select([
                                    'locations.id',
                                    'locations.name',
                                    'locations.description',
                                    'locations.location_type',
                                    'locations.province',
                                    'locations.district',
                                ])
                                ->with([
                                    'images' =>
                                        fn ($imageQuery) =>
                                            $imageQuery
                                                ->where(
                                                    'is_primary',
                                                    true
                                                ),
                                ])
                                ->withAvg(
                                    'reviews',
                                    'rating'
                                )
                                ->withCount(
                                    'reviews'
                                ),
                ])

                ->withAvg(
                    'reviews',
                    'rating'
                )

                ->withCount(
                    'reviews'
                )

                ->findOrFail(
                    $id
                );

        $guide->setAttribute('booked_dates', $guide->bookedDateStrings());
        $guide->setAttribute('blocked_dates', $guide->blockedDateStrings());


        /*
        |--------------------------------------------------------------------------
        | CONTACT AVAILABILITY
        |--------------------------------------------------------------------------
        |
        | Tell the frontend which actions exist, but do not reveal the actual
        | contact values.
        |
        */

        $guide->setAttribute(
            'contact_options',
            [

                'phone' =>
                    filled(
                        $guide->contact_number
                    )
                    ||
                    filled(
                        $guide
                            ->businessProfile
                            ?->contact_number
                    ),

                'whatsapp' =>
                    filled(
                        $guide->whatsapp_number
                    )
                    ||
                    filled(
                        $guide
                            ->businessProfile
                            ?->whatsapp_number
                    ),

                'email' =>
                    filled(
                        $guide
                            ->businessProfile
                            ?->business_email
                    ),
            ]
        );


        /*
        |--------------------------------------------------------------------------
        | HIDE CONTACT VALUES
        |--------------------------------------------------------------------------
        */

        $guide->makeHidden([
            'contact_number',
            'whatsapp_number',
        ]);


        if (
            $guide->businessProfile
        ) {

            $guide
                ->businessProfile
                ->makeHidden([
                    'business_email',
                    'contact_number',
                    'whatsapp_number',
                ]);
        }


        return response()->json(
            $guide
        );
    }


    /*
    |--------------------------------------------------------------------------
    | VEHICLES
    |--------------------------------------------------------------------------
    */

    public function getVehicles(
        Request $request
    ): JsonResponse {

        $validated =
            $request->validate([

                'search' => [
                    'nullable',
                    'string',
                    'max:255',
                ],

                'vehicle_type' => [
                    'nullable',
                    'in:scooter,motorbike,tuk_tuk,sedan_car,safari_jeep,suv_4x4,passenger_van,mini_bus',
                ],

                'rental_type' => [
                    'nullable',
                    'in:self_drive,with_driver,both',
                ],

                'per_page' => [
                    'nullable',
                    'integer',
                    'min:1',
                    'max:50',
                ],
            ]);


        $search =
            trim(
                $validated['search']
                ??
                ''
            );


        $vehicleType =
            $validated['vehicle_type']
            ??
            null;


        $rentalType =
            $validated['rental_type']
            ??
            null;


        $perPage =
            $validated['per_page']
            ??
            8;


        $vehicles =
            Vehicle::query()

                ->select(
                    'vehicles.*'
                )

                ->selectRaw(
                    '
                    ST_X(coordinates::geometry) AS longitude,
                    ST_Y(coordinates::geometry) AS latitude
                    '
                )

                ->with([

                    'images' =>
                        fn ($query) =>
                            $query
                                ->where(
                                    'is_primary',
                                    true
                                )
                                ->orderBy(
                                    'id'
                                )
                                ->limit(
                                    1
                                ),

                    'businessProfile' =>
                        fn ($query) =>
                            $query->select([
                                'id',
                                'role_id',
                                'display_name',
                            ]),
                ])

                ->withAvg(
                    'reviews',
                    'rating'
                )

                ->withCount(
                    'reviews'
                )

                ->when(
                    $vehicleType,
                    fn ($query) =>
                        $query->where(
                            'vehicle_type',
                            $vehicleType
                        )
                )

                ->when(
                    $rentalType,
                    function ($query) use ($rentalType) {

                        /*
                        |--------------------------------------------------------------------------
                        | "both" vehicles satisfy either rental mode
                        |--------------------------------------------------------------------------
                        */

                        if (
                            $rentalType === 'self_drive'
                        ) {

                            $query->whereIn(
                                'rental_type',
                                [
                                    'self_drive',
                                    'both',
                                ]
                            );

                            return;
                        }


                        if (
                            $rentalType === 'with_driver'
                        ) {

                            $query->whereIn(
                                'rental_type',
                                [
                                    'with_driver',
                                    'both',
                                ]
                            );

                            return;
                        }


                        $query->where(
                            'rental_type',
                            'both'
                        );
                    }
                )

                ->when(
                    $search !== '',
                    function ($query) use ($search) {

                        $query->where(
                            function ($inner) use ($search) {

                                $inner
                                    ->where(
                                        'vehicle_make_model',
                                        'ilike',
                                        "%{$search}%"
                                    )

                                    ->orWhere(
                                        'registration_number',
                                        'ilike',
                                        "%{$search}%"
                                    )

                                    ->orWhere(
                                        'location_label',
                                        'ilike',
                                        "%{$search}%"
                                    )

                                    ->orWhere(
                                        'vehicle_type',
                                        'ilike',
                                        "%{$search}%"
                                    )

                                    ->orWhereHas(
                                        'businessProfile',
                                        fn ($profileQuery) =>
                                            $profileQuery->where(
                                                'display_name',
                                                'ilike',
                                                "%{$search}%"
                                            )
                                    );
                            }
                        );
                    }
                )

                ->orderByRaw(
                    'reviews_avg_rating DESC NULLS LAST'
                )

                ->orderBy(
                    'vehicle_make_model'
                )

                ->paginate(
                    $perPage
                );


        /*
        |--------------------------------------------------------------------------
        | PUBLIC CONTACT PRIVACY
        |--------------------------------------------------------------------------
        */

        $vehicles
            ->getCollection()
            ->each(
                fn (Vehicle $vehicle) =>
                    $vehicle->makeHidden([
                        'contact_number',
                        'whatsapp_number',
                    ])
            );

        return response()->json(
            $vehicles
        );
    }


    public function showVehicle(
        int $id
    ): JsonResponse {

        $vehicle =
            Vehicle::query()

                /*
                |--------------------------------------------------------------------------
                | VEHICLE + POSTGIS COORDINATES
                |--------------------------------------------------------------------------
                */

                ->select(
                    'vehicles.*'
                )

                ->selectRaw(
                    '
                    ST_X(coordinates::geometry) AS longitude,
                    ST_Y(coordinates::geometry) AS latitude
                    '
                )

                /*
                |--------------------------------------------------------------------------
                | PUBLIC RELATIONSHIPS
                |--------------------------------------------------------------------------
                */

                ->with([

                    /*
                    |--------------------------------------------------------------------------
                    | ALL VEHICLE IMAGES
                    |--------------------------------------------------------------------------
                    |
                    | Detail page needs the complete collection:
                    |
                    | primary image → hero
                    | all images    → gallery
                    |
                    */

                    'images' =>
                        fn ($query) =>
                            $query
                                ->orderByDesc(
                                    'is_primary'
                                )
                                ->orderBy(
                                    'id'
                                ),


                    /*
                    |--------------------------------------------------------------------------
                    | REVIEWS
                    |--------------------------------------------------------------------------
                    */

                    'reviews' =>
                        fn ($query) =>
                            $query
                                ->with(
                                    'user:id,name'
                                )
                                ->latest(),


                    /*
                    |--------------------------------------------------------------------------
                    | PUBLIC PROVIDER IDENTITY
                    |--------------------------------------------------------------------------
                    |
                    | Do NOT expose:
                    |
                    | BusinessProfile.user
                    | underlying User
                    | business_email
                    | contact_number
                    | whatsapp_number
                    |
                    */

                    'businessProfile' =>
                        fn ($query) =>
                            $query
                                ->select([
                                    'id',
                                    'role_id',
                                    'display_name',
                                    'description',
                                ])
                                ->with(
                                    'role:id,name,display_name'
                                ),
                ])

                ->withAvg(
                    'reviews',
                    'rating'
                )

                ->withCount(
                    'reviews'
                )

                ->findOrFail(
                    $id
                );


        /*
        |--------------------------------------------------------------------------
        | CONTACT AVAILABILITY
        |--------------------------------------------------------------------------
        |
        | Vehicle supports:
        |
        | ✓ Bookmark
        | ✓ Phone
        | ✓ WhatsApp
        | ✗ Email
        |
        | We only expose whether each contact method exists.
        | Actual values are returned by InteractionController after a deliberate
        | traveller interaction.
        |
        */

        $vehicle->setAttribute(
            'contact_options',
            [

                'phone' =>
                    filled(
                        $vehicle->contact_number
                    ),

                'whatsapp' =>
                    filled(
                        $vehicle->whatsapp_number
                    ),

                'email' =>
                    false,
            ]
        );


        /*
        |--------------------------------------------------------------------------
        | HIDE RAW CONTACT DATA
        |--------------------------------------------------------------------------
        */

        $vehicle->makeHidden([
            'contact_number',
            'whatsapp_number',
        ]);


        return response()->json(
            $vehicle
        );
    }


    /*
    |--------------------------------------------------------------------------
    | SHOP ITEMS
    |--------------------------------------------------------------------------
    */

    public function getShopItems(
        Request $request
    ): JsonResponse {

        $validated =
            $request->validate([

                'search' => [
                    'nullable',
                    'string',
                    'max:255',
                ],

                'category' => [
                    'nullable',
                    'in:camping_gear,hiking_trekking,water_sports,photography,entertainment,general_travel',
                ],

                'listing_type' => [
                    'nullable',
                    'in:rental,retail,both',
                ],

                'per_page' => [
                    'nullable',
                    'integer',
                    'min:1',
                    'max:50',
                ],
            ]);


        $perPage =
            min(
                (int) (
                    $validated['per_page']
                    ??
                    8
                ),
                50
            );


        $search =
            trim(
                $validated['search']
                ??
                ''
            );


        $category =
            $validated['category']
            ??
            null;

        $listingType =
            $validated['listing_type']
            ??
            null;


        $items =
            ShopItem::query()

                ->with([

                    'images' =>
                        fn ($query) =>
                            $query
                                ->where(
                                    'is_primary',
                                    true
                                )
                                ->orderBy(
                                    'id'
                                ),

                    'shop' =>
                        fn ($query) =>
                            $query
                                ->select([
                                    'id',
                                    'business_profile_id',
                                    'shop_name',
                                    'address',
                                ])
                                ->with(
                                    'businessProfile:id,role_id,display_name'
                                ),
                ])

                ->withAvg(
                    'reviews',
                    'rating'
                )

                ->withCount(
                    'reviews'
                )


                /*
                |--------------------------------------------------------------------------
                | CATEGORY FILTER
                |--------------------------------------------------------------------------
                */

                ->when(
                    $category,
                    fn ($query) =>
                        $query->where(
                            'item_category',
                            $category
                        )
                )

                ->when(
                    $listingType,
                    function ($query) use ($listingType) {
                        if ($listingType === 'rental') {
                            $query->whereIn('listing_type', ['rental', 'both']);
                        } elseif ($listingType === 'retail') {
                            $query->whereIn('listing_type', ['retail', 'both']);
                        } else {
                            $query->where('listing_type', $listingType);
                        }
                    }
                )


                /*
                |--------------------------------------------------------------------------
                | SEARCH
                |--------------------------------------------------------------------------
                */

                ->when(
                    $search,
                    function ($query) use ($search) {

                        $query->where(
                            function ($inner) use ($search) {

                                $inner

                                    ->where(
                                        'item_name',
                                        'ilike',
                                        "%{$search}%"
                                    )

                                    ->orWhere(
                                        'description',
                                        'ilike',
                                        "%{$search}%"
                                    )

                                    ->orWhere(
                                        'item_category',
                                        'ilike',
                                        "%{$search}%"
                                    )

                                    ->orWhereHas(
                                        'shop',
                                        function ($shopQuery) use ($search) {

                                            $shopQuery

                                                ->where(
                                                    'shop_name',
                                                    'ilike',
                                                    "%{$search}%"
                                                )

                                                ->orWhere(
                                                    'address',
                                                    'ilike',
                                                    "%{$search}%"
                                                )

                                                ->orWhereHas(
                                                    'businessProfile',
                                                    fn ($profileQuery) =>
                                                        $profileQuery->where(
                                                            'display_name',
                                                            'ilike',
                                                            "%{$search}%"
                                                        )
                                                );
                                        }
                                    );
                            }
                        );
                    }
                )


                /*
                |--------------------------------------------------------------------------
                | ORDER
                |--------------------------------------------------------------------------
                */

                ->orderByRaw(
                    'reviews_avg_rating DESC NULLS LAST'
                )

                ->orderBy(
                    'item_name'
                )

                ->paginate(
                    $perPage
                );


        return response()->json(
            $items
        );
    }


    public function showShopItem(
        int $id
    ): JsonResponse {

        $item =
            ShopItem::query()

                ->with([

                    'images' =>
                        fn ($query) =>
                            $query
                                ->orderByDesc(
                                    'is_primary'
                                )
                                ->orderBy(
                                    'id'
                                ),

                    'reviews' =>
                        fn ($query) =>
                            $query
                                ->with(
                                    'user:id,name'
                                )
                                ->latest(),

                    'shop' =>
                        fn ($query) =>
                            $query
                                ->select([
                                    'id',
                                    'business_profile_id',
                                    'shop_name',
                                    'address',
                                    'contact_number',
                                    'whatsapp_number',
                                ])

                                ->with([

                                    /*
                                    |--------------------------------------------------------------------------
                                    | SHOP IMAGE
                                    |--------------------------------------------------------------------------
                                    */

                                    'images' =>
                                        fn ($imageQuery) =>
                                            $imageQuery
                                                ->where(
                                                    'is_primary',
                                                    true
                                                )
                                                ->orderBy(
                                                    'id'
                                                )
                                                ->limit(
                                                    1
                                                ),


                                    /*
                                    |--------------------------------------------------------------------------
                                    | BUSINESS PROFILE
                                    |--------------------------------------------------------------------------
                                    */

                                    'businessProfile' =>
                                        fn ($profileQuery) =>
                                            $profileQuery
                                                ->select([
                                                    'id',
                                                    'role_id',
                                                    'display_name',
                                                    'description',
                                                ])
                                                ->with(
                                                    'role:id,name,display_name'
                                                ),


                                    /*
                                    |--------------------------------------------------------------------------
                                    | OTHER EQUIPMENT FROM SAME SHOP
                                    |--------------------------------------------------------------------------
                                    */

                                    'items' =>
                                        fn ($itemQuery) =>
                                            $itemQuery
                                                ->where(
                                                    'id',
                                                    '!=',
                                                    $id
                                                )

                                                ->with([
                                                    'images' =>
                                                        fn ($imageQuery) =>
                                                            $imageQuery
                                                                ->where(
                                                                    'is_primary',
                                                                    true
                                                                )
                                                                ->orderBy(
                                                                    'id'
                                                                )
                                                                ->limit(
                                                                    1
                                                                ),
                                                ])

                                                ->withAvg(
                                                    'reviews',
                                                    'rating'
                                                )

                                                ->withCount(
                                                    'reviews'
                                                )

                                                ->orderBy(
                                                    'item_name'
                                                )

                                                ->limit(
                                                    4
                                                ),
                                ]),
                ])

                ->withAvg(
                    'reviews',
                    'rating'
                )

                ->withCount(
                    'reviews'
                )

                ->findOrFail(
                    $id
                );


        /*
        |--------------------------------------------------------------------------
        | CONTACT AVAILABILITY
        |--------------------------------------------------------------------------
        |
        | ShopItem interactions are recorded against ShopItem.
        | Contact values come from the parent Shop.
        |
        */

        $item->setAttribute(
            'contact_options',
            [

                'phone' =>
                    filled(
                        $item->shop?->contact_number
                    ),

                'whatsapp' =>
                    filled(
                        $item->shop?->whatsapp_number
                    ),

                'email' =>
                    false,
            ]
        );


        /*
        |--------------------------------------------------------------------------
        | HIDE SHOP CONTACT VALUES
        |--------------------------------------------------------------------------
        */

        if (
            $item->shop
        ) {

            $item
                ->shop
                ->makeHidden([
                    'contact_number',
                    'whatsapp_number',
                ]);
        }


        return response()->json(
            $item
        );
    }



    public function getNearbyLocations(
        Request $request,
        Location $location
    ) {
        $validated =
            $request->validate([
                'limit' => [
                    'nullable',
                    'integer',
                    'min:1',
                    'max:12',
                ],
            ]);


        $radius =
            30000; // Fixed system radius: 30 km


        $limit =
            $validated['limit']
            ??
            6;


        /*
        |--------------------------------------------------------------------------
        | LOCATION COORDINATES
        |--------------------------------------------------------------------------
        */

        $currentLocation =
            Location::query()
                ->select([
                    'id',
                    'name',
                ])
                ->selectRaw(
                    'ST_Y(coordinates::geometry) AS latitude'
                )
                ->selectRaw(
                    'ST_X(coordinates::geometry) AS longitude'
                )
                ->findOrFail(
                    $location->id
                );


        if (
            $currentLocation->latitude === null
            ||
            $currentLocation->longitude === null
        ) {

            return response()->json([
                'locations' => [],
            ]);
        }


        /*
        |--------------------------------------------------------------------------
        | NEARBY LOCATIONS
        |--------------------------------------------------------------------------
        */

        $locations =
            Location::query()
                ->where(
                    'id',
                    '!=',
                    $location->id
                )

                ->whereNotNull(
                    'coordinates'
                )

                ->whereRaw(
                    '
                    ST_DWithin(
                        coordinates,
                        ST_SetSRID(
                            ST_MakePoint(?, ?),
                            4326
                        )::geography,
                        ?
                    )
                    ',
                    [
                        $currentLocation->longitude,
                        $currentLocation->latitude,
                        $radius,
                    ]
                )

                ->select([
                    'id',
                    'name',
                    'location_type',
                    'province',
                    'district',
                    'description',
                    'terrain_difficulty',
                    'elevation_meters',
                ])

                ->selectRaw(
                    '
                    ST_Distance(
                        coordinates,
                        ST_SetSRID(
                            ST_MakePoint(?, ?),
                            4326
                        )::geography
                    ) AS distance_meters
                    ',
                    [
                        $currentLocation->longitude,
                        $currentLocation->latitude,
                    ]
                )

                ->with([
                    'images' =>
                        fn ($query) =>
                            $query
                                ->orderBy('id')
                                ->limit(1),
                ])

                ->withAvg(
                    'reviews',
                    'rating'
                )

                ->withCount(
                    'reviews'
                )

                ->orderBy(
                    'distance_meters'
                )

                ->limit(
                    $limit
                )

                ->get();


        return response()->json([
            'locations' =>
                $locations,
        ]);
    }


    /*
    |--------------------------------------------------------------------------
    | NEARBY FALLBACK
    |--------------------------------------------------------------------------
    */

    public function nearbyLocationBundle(
        Request $request,
        int $id
    ): JsonResponse {

        $location =
            Location::findOrFail(
                $id
            );


        $data =
            $this
                ->spatialSearchService
                ->getNearbyCandidates(
                    $location
                );


        $candidates =
            $data['candidates'];


        $rankByReviewsThenDistance = fn ($a, $b) =>
            ((float) ($b->reviews_avg_rating ?? 0) <=> (float) ($a->reviews_avg_rating ?? 0))
            ?: ((int) ($b->reviews_count ?? 0) <=> (int) ($a->reviews_count ?? 0))
            ?: ((float) ($a->distance_meters ?? INF) <=> (float) ($b->distance_meters ?? INF));


        $accommodations =
            $candidates['accommodations']
                ->sort($rankByReviewsThenDistance)
                ->values();


        $restaurants =
            $candidates['restaurants']
                ->sort($rankByReviewsThenDistance)
                ->values();


        /*
        |--------------------------------------------------------------------------
        | GUIDES (LOCATION-LINKED, NOT RESTRICTED BY MAP PROXIMITY)
        |--------------------------------------------------------------------------
        | Guides often live in a different city while guiding multiple destinations.
        | Suggest guides explicitly linked to this location (ordered by reviews),
        | falling back to spatial candidates only if none are linked yet.
        */

        $linkedGuides =
            Guide::query()
                ->whereHas(
                    'locations',
                    fn ($q) => $q->where('locations.id', $location->id)
                )
                ->with([
                    'images' => fn ($query) => $query->where('is_primary', true),
                    'businessProfile:id,role_id,display_name',
                    'locations:id,name',
                ])
                ->withAvg('reviews', 'rating')
                ->withCount('reviews')
                ->get()
                ->each(fn (Guide $guide) => $guide->makeHidden(['coordinates']));

        $guides =
            ($linkedGuides->isNotEmpty() ? $linkedGuides : $candidates['guides'])
                ->sort(fn ($a, $b) =>
                    ((float) ($b->reviews_avg_rating ?? 0) <=> (float) ($a->reviews_avg_rating ?? 0))
                    ?: ((int) ($b->reviews_count ?? 0) <=> (int) ($a->reviews_count ?? 0))
                )
                ->values();


        $vehicles =
            $candidates['vehicles']
                ->sort($rankByReviewsThenDistance)
                ->values();


        $shops =
            collect($candidates['shops'])
                ->map(function ($shop) {
                    $items = collect($shop->items ?? []);
                    $rentalCount = $items->filter(fn ($i) => in_array($i->listing_type ?? 'rental', ['rental', 'both'], true))->count();
                    $retailCount = $items->filter(fn ($i) => in_array($i->listing_type ?? 'rental', ['retail', 'both'], true))->count();
                    $ratedItems = $items->filter(fn ($i) => $i->reviews_avg_rating !== null);
                    $avgRating = $ratedItems->isNotEmpty()
                        ? round((float) $ratedItems->avg('reviews_avg_rating'), 2)
                        : null;
                    $totalReviews = (int) $items->sum('reviews_count');

                    $shop->setAttribute('items_count', $items->count());
                    $shop->setAttribute('rental_items_count', $rentalCount);
                    $shop->setAttribute('retail_items_count', $retailCount);
                    $shop->setAttribute('reviews_avg_rating', $avgRating);
                    $shop->setAttribute('reviews_count', $totalReviews);

                    return $shop;
                })
                ->sort($rankByReviewsThenDistance)
                ->values();


        $shopItems =
            $shops
                ->flatMap(
                    function ($shop) {

                        return $shop
                            ->items
                            ->map(
                                function ($item) use ($shop) {

                                    $item->setAttribute(
                                        'shop_name',
                                        $shop->shop_name
                                    );

                                    $item->setAttribute(
                                        'distance_meters',
                                        $shop->distance_meters
                                    );

                                    $item->setAttribute(
                                        'latitude',
                                        $shop->latitude
                                    );

                                    $item->setAttribute(
                                        'longitude',
                                        $shop->longitude
                                    );

                                    $item->setRelation(
                                        'shop',
                                        $shop
                                    );


                                    return $item;
                                }
                            );
                    }
                )
                ->sort($rankByReviewsThenDistance)
                ->values();


        return response()->json([
            'success' =>
                true,

            'location' =>
                $data['location'],

            'bundle' => [
                'accommodations' =>
                    $accommodations,

                'restaurants' =>
                    $restaurants,

                'guides' =>
                    $guides,

                'vehicles' =>
                    $vehicles,

                'shops' =>
                    $shops,

                'shop_items' =>
                    $shopItems,
            ],
        ]);
    }


    /*
    |--------------------------------------------------------------------------
    | SHOP DETAILS (PUBLIC)
    |--------------------------------------------------------------------------
    */

    public function showShop(int $id): JsonResponse
    {
        $shop = Shop::query()
            ->select('shops.*')
            ->selectRaw('ST_X(coordinates::geometry) AS longitude, ST_Y(coordinates::geometry) AS latitude')
            ->with([
                'images' => fn ($q) => $q->orderByDesc('is_primary')->orderBy('id'),
                'businessProfile' => fn ($q) => $q
                    ->select(['id', 'role_id', 'display_name', 'description'])
                    ->with('role:id,name,display_name'),
                'items' => fn ($q) => $q
                    ->with(['images' => fn ($iq) => $iq->orderByDesc('is_primary')->orderBy('id')])
                    ->withAvg('reviews', 'rating')
                    ->withCount('reviews')
                    ->orderBy('item_name'),
            ])
            ->findOrFail($id);

        $items = collect($shop->items ?? []);
        $ratedItems = $items->filter(fn ($i) => $i->reviews_avg_rating !== null);

        $shop->setAttribute('items_count', $items->count());
        $shop->setAttribute(
            'rental_items_count',
            $items->filter(fn ($i) => in_array($i->listing_type ?? 'rental', ['rental', 'both'], true))->count()
        );
        $shop->setAttribute(
            'retail_items_count',
            $items->filter(fn ($i) => in_array($i->listing_type ?? 'rental', ['retail', 'both'], true))->count()
        );
        $shop->setAttribute(
            'reviews_avg_rating',
            $ratedItems->isNotEmpty() ? round((float) $ratedItems->avg('reviews_avg_rating'), 2) : null
        );
        $shop->setAttribute('reviews_count', (int) $items->sum('reviews_count'));

        $shop->setAttribute('contact_options', [
            'phone' => filled($shop->contact_number),
            'whatsapp' => filled($shop->whatsapp_number),
            'email' => false,
        ]);

        $shop->makeHidden(['contact_number', 'whatsapp_number']);

        return response()->json($shop);
    }
}