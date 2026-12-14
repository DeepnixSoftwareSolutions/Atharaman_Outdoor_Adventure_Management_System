<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;

use App\Models\BusinessProfile;
use App\Models\Guide;
use App\Models\Accommodation;
use App\Models\Restaurant;
use App\Models\Location;
use App\Models\Review;
use App\Models\RoleRequest;
use App\Models\Shop;
use App\Models\ShopItem;
use App\Models\User;
use App\Models\Vehicle;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;


class AdminDashboardController extends Controller
{
    /*
    |--------------------------------------------------------------------------
    | DASHBOARD STATISTICS
    |--------------------------------------------------------------------------
    */

    public function stats(): JsonResponse
    {
        return response()->json([
            'users' => [
                'total' =>
                    User::where(
                        'role',
                        'user'
                    )->count(),

                'admins' =>
                    User::where(
                        'role',
                        'admin'
                    )->count(),
            ],

            'business_profiles' => [
                'total' =>
                    BusinessProfile::count(),

                'guides' =>
                    BusinessProfile::whereHas(
                        'role',
                        fn ($query) =>
                            $query->where(
                                'name',
                                'guide'
                            )
                    )->count(),

                'accommodation_owners' =>
                    BusinessProfile::whereHas(
                        'role',
                        fn ($query) =>
                            $query->where(
                                'name',
                                'accommodation_owner'
                            )
                    )->count(),

                'restaurant_owners' =>
                    BusinessProfile::whereHas(
                        'role',
                        fn ($query) =>
                            $query->where(
                                'name',
                                'restaurant_owner'
                            )
                    )->count(),

                'shop_owners' =>
                    BusinessProfile::whereHas(
                        'role',
                        fn ($query) =>
                            $query->where(
                                'name',
                                'shop_owner'
                            )
                    )->count(),

                'vehicle_owners' =>
                    BusinessProfile::whereHas(
                        'role',
                        fn ($query) =>
                            $query->where(
                                'name',
                                'vehicle_owner'
                            )
                    )->count(),
            ],

            'listings' => [
                'locations' =>
                    Location::count(),

                'guides' =>
                    Guide::count(),

                'accommodations' =>
                    Accommodation::count(),

                'restaurants' =>
                    Restaurant::count(),

                'shops' =>
                    Shop::count(),

                'shop_items' =>
                    ShopItem::count(),

                'vehicles' =>
                    Vehicle::count(),
            ],

            'moderation' => [
                'pending_role_requests' =>
                    RoleRequest::where(
                        'status',
                        'pending'
                    )->count(),

                'reviews' =>
                    Review::count(),
            ],
        ]);
    }


    /*
    |--------------------------------------------------------------------------
    | PROVIDERS BY BUSINESS ROLE
    |--------------------------------------------------------------------------
    */

    public function guideProviders(
        Request $request
    ): JsonResponse {

        return $this->providerList(
            $request,
            'guide'
        );
    }


    public function accommodationOwners(
        Request $request
    ): JsonResponse {

        return $this->providerList(
            $request,
            'accommodation_owner'
        );
    }


    public function restaurantOwners(
        Request $request
    ): JsonResponse {

        return $this->providerList(
            $request,
            'restaurant_owner'
        );
    }


    public function shopOwners(
        Request $request
    ): JsonResponse {

        return $this->providerList(
            $request,
            'shop_owner'
        );
    }


    public function vehicleOwners(
        Request $request
    ): JsonResponse {

        return $this->providerList(
            $request,
            'vehicle_owner'
        );
    }


    protected function providerList(
        Request $request,
        string $roleName
    ): JsonResponse {

        $query =
            BusinessProfile::query()

                ->whereHas(
                    'role',
                    fn ($roleQuery) =>
                        $roleQuery->where(
                            'name',
                            $roleName
                        )
                )

                ->with([
                    'role:id,name,display_name',

                    'user:id,name,email,phone_number,nic_passport_number',
                ]);


        if (
            $search =
                trim(
                    (string)
                    $request->query(
                        'search'
                    )
                )
        ) {

            $query->where(
                function ($inner) use ($search) {

                    $inner
                        ->where(
                            'display_name',
                            'ilike',
                            "%{$search}%"
                        )

                        ->orWhere(
                            'business_email',
                            'ilike',
                            "%{$search}%"
                        )

                        ->orWhereHas(
                            'user',
                            function ($userQuery) use ($search) {

                                $userQuery
                                    ->where(
                                        'name',
                                        'ilike',
                                        "%{$search}%"
                                    )

                                    ->orWhere(
                                        'email',
                                        'ilike',
                                        "%{$search}%"
                                    );
                            }
                        );
                }
            );
        }


        match ($roleName) {

            'guide' =>
                $query->with(
                    'guide.images'
                ),

            'accommodation_owner' =>
                $query->withCount(
                    'accommodations'
                ),

            'restaurant_owner' =>
                $query->withCount(
                    'restaurants'
                ),

            'shop_owner' =>
                $query->withCount(
                    'shops'
                ),

            'vehicle_owner' =>
                $query->withCount(
                    'vehicles'
                ),

            default =>
                null,
        };


        return response()->json(
            $query
                ->latest()
                ->paginate(
                    min(
                        max(
                            (int)
                            $request->query(
                                'per_page',
                                15
                            ),
                            1
                        ),
                        100
                    )
                )
        );
    }


    /*
    |--------------------------------------------------------------------------
    | ONE BUSINESS PROFILE + ITS LISTINGS
    |--------------------------------------------------------------------------
    */

    public function businessProfile(
        int $id
    ): JsonResponse {

        $profile =
            BusinessProfile::query()

                ->with([
                    'role:id,name,display_name',

                    'user:id,name,email,phone_number,nic_passport_number,residential_address,date_of_birth,gender,country',
                ])

                ->findOrFail(
                    $id
                );


        $roleName =
            $profile
                ->role
                ->name;


        switch (
            $roleName
        ) {

            case 'guide':

                $profile->load([
                    'guide' =>
                        fn ($query) =>
                            $query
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
                                    'images',
                                    'locations:id,name',
                                ])

                                ->withAvg(
                                    'reviews',
                                    'rating'
                                )

                                ->withCount(
                                    'reviews'
                                ),
                ]);

                break;


            case 'accommodation_owner':

                $profile->load([
                    'accommodations' =>
                        fn ($query) =>
                            $query
                                ->select(
                                    'accommodations.*'
                                )

                                ->selectRaw(
                                    '
                                    ST_X(coordinates::geometry) AS longitude,
                                    ST_Y(coordinates::geometry) AS latitude
                                    '
                                )

                                ->with(
                                    'images'
                                )

                                ->withAvg(
                                    'reviews',
                                    'rating'
                                )

                                ->withCount(
                                    'reviews'
                                ),
                ]);

                break;


            case 'restaurant_owner':

                $profile->load([
                    'restaurants' =>
                        fn ($query) =>
                            $query
                                ->select(
                                    'restaurants.*'
                                )

                                ->selectRaw(
                                    '
                                    ST_X(coordinates::geometry) AS longitude,
                                    ST_Y(coordinates::geometry) AS latitude
                                    '
                                )

                                ->with(
                                    'images'
                                )

                                ->withAvg(
                                    'reviews',
                                    'rating'
                                )

                                ->withCount(
                                    'reviews'
                                ),
                ]);

                break;


            case 'shop_owner':

                $profile->load([
                    'shops' =>
                        fn ($query) =>
                            $query
                                ->select(
                                    'shops.*'
                                )

                                ->selectRaw(
                                    '
                                    ST_X(coordinates::geometry) AS longitude,
                                    ST_Y(coordinates::geometry) AS latitude
                                    '
                                )

                                ->with([
                                    'images',

                                    'items' =>
                                        fn ($itemQuery) =>
                                            $itemQuery
                                                ->with(
                                                    'images'
                                                )

                                                ->withAvg(
                                                    'reviews',
                                                    'rating'
                                                )

                                                ->withCount(
                                                    'reviews'
                                                ),
                                ])

                                ->withCount(
                                    'items'
                                ),
                ]);

                break;


            case 'vehicle_owner':

                $profile->load([
                    'vehicles' =>
                        fn ($query) =>
                            $query
                                ->select(
                                    'vehicles.*'
                                )

                                ->selectRaw(
                                    '
                                    ST_X(coordinates::geometry) AS longitude,
                                    ST_Y(coordinates::geometry) AS latitude
                                    '
                                )

                                ->with(
                                    'images'
                                )

                                ->withAvg(
                                    'reviews',
                                    'rating'
                                )

                                ->withCount(
                                    'reviews'
                                ),
                ]);

                break;
        }


        return response()->json(
            $profile
        );
    }
}