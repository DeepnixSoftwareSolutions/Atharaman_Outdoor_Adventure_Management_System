<?php

namespace App\Services;

use App\Models\Guide;
use App\Models\Accommodation;
use App\Models\Location;
use App\Models\Restaurant;
use App\Models\Shop;
use App\Models\Vehicle;


class SpatialSearchService
{
    /**
     * Fixed system candidate radius.
     *
     * Nearby-service discovery uses a fixed 30 km boundary. The frontend
     * cannot override this radius, and every returned service must originate
     * within this PostGIS distance of the selected Location.
     */
    public const RADIUS_METERS = 30000.0;


    public function getNearbyCandidates(
        Location $location
    ): array {

        $radius =
            self::RADIUS_METERS;


        /*
        |--------------------------------------------------------------------------
        | ACCOMMODATIONS
        |--------------------------------------------------------------------------
        */

        $accommodations =
            Accommodation::query()

                ->select(
                    'accommodations.*'
                )

                ->selectRaw(
                    '
                    ST_X(coordinates::geometry) AS longitude,
                    ST_Y(coordinates::geometry) AS latitude,

                    ST_Distance(
                        coordinates,
                        (
                            SELECT coordinates
                            FROM locations
                            WHERE id = ?
                        )
                    ) AS distance_meters
                    ',
                    [
                        $location->id
                    ]
                )

                ->whereRaw(
                    '
                    ST_DWithin(
                        coordinates,
                        (
                            SELECT coordinates
                            FROM locations
                            WHERE id = ?
                        ),
                        ?
                    )
                    ',
                    [
                        $location->id,
                        $radius,
                    ]
                )

                ->with([
                    'images' =>
                        fn ($query) =>
                            $query->where(
                                'is_primary',
                                true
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

                ->orderBy(
                    'distance_meters'
                )

                ->get();


        $accommodations->each(
            fn (Accommodation $accommodation) =>
                $accommodation->makeHidden([
                    'contact_number',
                    'whatsapp_number',
                    'email',
                ])
        );


        /*
        |--------------------------------------------------------------------------
        | RESTAURANTS & CAFES
        |--------------------------------------------------------------------------
        */

        $restaurants =
            Restaurant::query()

                ->select(
                    'restaurants.*'
                )

                ->selectRaw(
                    '
                    ST_X(coordinates::geometry) AS longitude,
                    ST_Y(coordinates::geometry) AS latitude,

                    ST_Distance(
                        coordinates,
                        (
                            SELECT coordinates
                            FROM locations
                            WHERE id = ?
                        )
                    ) AS distance_meters
                    ',
                    [
                        $location->id
                    ]
                )

                ->whereRaw(
                    '
                    ST_DWithin(
                        coordinates,
                        (
                            SELECT coordinates
                            FROM locations
                            WHERE id = ?
                        ),
                        ?
                    )
                    ',
                    [
                        $location->id,
                        $radius,
                    ]
                )

                ->with([
                    'images' =>
                        fn ($query) =>
                            $query->where(
                                'is_primary',
                                true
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

                ->orderBy(
                    'distance_meters'
                )

                ->get();


        $restaurants->each(
            fn (Restaurant $restaurant) =>
                $restaurant->makeHidden([
                    'contact_number',
                    'whatsapp_number',
                    'email',
                ])
        );


        /*
        |--------------------------------------------------------------------------
        | GUIDES
        |--------------------------------------------------------------------------
        |
        | A Guide may be explicitly linked to a Location, but that relationship
        | must never bypass the global 30 km candidate boundary. The previous
        | implementation returned linked Guides without a distance calculation,
        | which meant distant Guides could enter nearby results without a
        | valid distance. All Guides now pass through the same PostGIS radius query.
        |
        */

        $guides =
            Guide::query()

                ->select(
                    'guides.*'
                )

                ->selectRaw(
                    '
                    ST_X(coordinates::geometry) AS longitude,
                    ST_Y(coordinates::geometry) AS latitude,

                    ST_Distance(
                        coordinates,
                        (
                            SELECT coordinates
                            FROM locations
                            WHERE id = ?
                        )
                    ) AS distance_meters
                    ',
                    [
                        $location->id
                    ]
                )

                ->whereRaw(
                    '
                    ST_DWithin(
                        coordinates,
                        (
                            SELECT coordinates
                            FROM locations
                            WHERE id = ?
                        ),
                        ?
                    )
                    ',
                    [
                        $location->id,
                        $radius,
                    ]
                )

                ->with([
                    'images' =>
                        fn ($query) =>
                            $query->where(
                                'is_primary',
                                true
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

                ->orderBy(
                    'distance_meters'
                )

                ->get();


        $guides->each(
            fn (Guide $guide) =>
                $guide->makeHidden([
                    'contact_number',
                    'whatsapp_number',
                ])
        );


        /*
        |--------------------------------------------------------------------------
        | VEHICLES
        |--------------------------------------------------------------------------
        |
        | The 30 km spatial boundary is always applied first. If the selected
        | Location explicitly requires 4x4 access, incompatible road-only
        | Vehicles are then removed as a hard feasibility constraint.
        |
        */

        $vehiclesQuery =
            Vehicle::query()

                ->select(
                    'vehicles.*'
                )

                ->selectRaw(
                    '
                    ST_X(coordinates::geometry) AS longitude,
                    ST_Y(coordinates::geometry) AS latitude,

                    ST_Distance(
                        coordinates,
                        (
                            SELECT coordinates
                            FROM locations
                            WHERE id = ?
                        )
                    ) AS distance_meters
                    ',
                    [
                        $location->id
                    ]
                )

                ->whereRaw(
                    '
                    ST_DWithin(
                        coordinates,
                        (
                            SELECT coordinates
                            FROM locations
                            WHERE id = ?
                        ),
                        ?
                    )
                    ',
                    [
                        $location->id,
                        $radius,
                    ]
                )

                ->with([
                    'images' =>
                        fn ($query) =>
                            $query->where(
                                'is_primary',
                                true
                            ),

                    'businessProfile:id,role_id,display_name',
                ])

                ->withAvg(
                    'reviews',
                    'rating'
                )

                ->withCount(
                    'reviews'
                );


        if (
            $location->requires_4x4
        ) {

            $vehiclesQuery->where(
                'terrain_capability',
                'off_road_4x4'
            );
        }


        $vehicles =
            $vehiclesQuery

                ->orderBy(
                    'distance_meters'
                )

                ->get();


        $vehicles->each(
            fn (Vehicle $vehicle) =>
                $vehicle->makeHidden([
                    'contact_number',
                    'whatsapp_number',
                ])
        );


        /*
        |--------------------------------------------------------------------------
        | SHOPS + AVAILABLE SHOP ITEMS
        |--------------------------------------------------------------------------
        |
        | Shop is only the spatial parent/container. Only in-stock ShopItems are
        | recommendable, and Shops with no available items are discarded before
        | the nearby-service response is built.
        |
        */

        $shops =
            Shop::query()

                ->select(
                    'shops.*'
                )

                ->selectRaw(
                    '
                    ST_X(coordinates::geometry) AS longitude,
                    ST_Y(coordinates::geometry) AS latitude,

                    ST_Distance(
                        coordinates,
                        (
                            SELECT coordinates
                            FROM locations
                            WHERE id = ?
                        )
                    ) AS distance_meters
                    ',
                    [
                        $location->id
                    ]
                )

                ->whereRaw(
                    '
                    ST_DWithin(
                        coordinates,
                        (
                            SELECT coordinates
                            FROM locations
                            WHERE id = ?
                        ),
                        ?
                    )
                    ',
                    [
                        $location->id,
                        $radius,
                    ]
                )

                ->whereHas(
                    'items',
                    fn ($query) =>
                        $query->where(
                            'stock_quantity',
                            '>',
                            0
                        )
                )

                ->with([
                    'businessProfile:id,role_id,display_name',

                    'items' =>
                        function ($query) {

                            $query
                                ->where(
                                    'stock_quantity',
                                    '>',
                                    0
                                )

                                ->with([
                                    'images' =>
                                        fn ($imageQuery) =>
                                            $imageQuery->where(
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
                                );
                        },
                ])

                ->orderBy(
                    'distance_meters'
                )

                ->get();


        $shops->each(
            fn (Shop $shop) =>
                $shop->makeHidden([
                    'contact_number',
                    'whatsapp_number',
                ])
        );


        $shopItemCount =
            $shops->sum(
                fn (Shop $shop) =>
                    $shop->items->count()
            );


        return [
            'meta' => [
                'radius_meters' =>
                    $radius,

                'candidate_counts' => [
                    'accommodations' =>
                        $accommodations->count(),

                    'restaurants' =>
                        $restaurants->count(),

                    'guides' =>
                        $guides->count(),

                    'vehicles' =>
                        $vehicles->count(),

                    'shop_items' =>
                        $shopItemCount,
                ],
            ],

            'location' => [
                'id' =>
                    $location->id,

                'name' =>
                    $location->name,

                'location_type' =>
                    $location->location_type,

                'terrain_difficulty' =>
                    $location->terrain_difficulty,

                'requires_guide' =>
                    $location->requires_guide,

                'requires_4x4' =>
                    $location->requires_4x4,

                'elevation_meters' =>
                    $location->elevation_meters,
            ],

            'candidates' => [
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
            ],
        ];
    }
}
