<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;

use App\Models\Restaurant;

use App\Services\ProviderListingService;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;


class RestaurantController extends Controller
{
    public function __construct(
        protected ProviderListingService $listingService
    ) {
    }


    private function validationRules(
        bool $creating
    ): array {

        $required =
            $creating
                ? 'required'
                : 'sometimes';


        return [

            'restaurant_name' => [
                $required,
                'string',
                'max:255',
            ],

            'description' => [
                'nullable',
                'string',
                'max:5000',
            ],

            'address' => [
                $required,
                'string',
                'max:1000',
            ],

            'contact_number' => [
                $required,
                'string',
                'max:30',
            ],

            'whatsapp_number' => [
                'nullable',
                'string',
                'max:30',
            ],

            'email' => [
                'nullable',
                'email',
                'max:255',
            ],

            'restaurant_type' => [
                $required,
                'in:restaurant,cafe,local_eatery,bakery,street_food',
            ],

            'cuisine' => [
                'nullable',
                'string',
                'max:255',
            ],

            'budget_tier' => [
                $required,
                'in:budget,mid_range,luxury',
            ],

            'avg_price_per_person' => [
                $required,
                'numeric',
                'min:0',
            ],

            'opening_time' => [
                'nullable',
                'date_format:H:i,H:i:s',
            ],

            'closing_time' => [
                'nullable',
                'date_format:H:i,H:i:s',
            ],

            'offers_takeaway' => [
                $creating
                    ? 'nullable'
                    : 'sometimes',
                'boolean',
            ],

            'is_vegetarian_friendly' => [
                $creating
                    ? 'nullable'
                    : 'sometimes',
                'boolean',
            ],

            'is_wheelchair_accessible' => [
                $creating
                    ? 'nullable'
                    : 'sometimes',
                'boolean',
            ],

            'latitude' => [
                $required,
                'numeric',
                'between:-90,90',
                'required_with:longitude',
            ],

            'longitude' => [
                $required,
                'numeric',
                'between:-180,180',
                'required_with:latitude',
            ],

            'images' => [
                $creating
                    ? 'required'
                    : 'sometimes',
                'array',
                'min:1',
                'max:5',
            ],

            'images.*' => [
                'image',
                'mimes:jpeg,png,jpg,webp',
                'max:8192',
            ],
        ];
    }


    /*
    |--------------------------------------------------------------------------
    | VENDOR
    |--------------------------------------------------------------------------
    */

    public function myRestaurants(
        Request $request
    ): JsonResponse {

        $profile =
            $this
                ->listingService
                ->profileForUser(
                    $request->user(),
                    'restaurant_owner'
                );


        $restaurants =
            Restaurant::query()
                ->select('restaurants.*')
                ->selectRaw(
                    '
                    ST_X(coordinates::geometry) AS longitude,
                    ST_Y(coordinates::geometry) AS latitude
                    '
                )
                ->with([
                    'images',
                    'businessProfile.role:id,name,display_name',
                ])
                ->withAvg(
                    'reviews',
                    'rating'
                )
                ->withCount(
                    'reviews'
                )
                ->where(
                    'business_profile_id',
                    $profile->id
                )
                ->latest()
                ->get();


        return response()->json(
            $restaurants
        );
    }


    public function store(
        Request $request
    ): JsonResponse {

        $profile =
            $this
                ->listingService
                ->profileForUser(
                    $request->user(),
                    'restaurant_owner'
                );


        $validated =
            $request->validate(
                $this->validationRules(
                    true
                )
            );


        $restaurant =
            new Restaurant();


        $restaurant->fill(
            collect($validated)
                ->except([
                    'latitude',
                    'longitude',
                    'images',
                ])
                ->toArray()
        );


        $restaurant->business_profile_id =
            $profile->id;


        $this
            ->listingService
            ->setCoordinates(
                $restaurant,
                $validated[
                    'latitude'
                ],
                $validated[
                    'longitude'
                ]
            );


        $restaurant->save();


        $this
            ->listingService
            ->storeImages(
                $restaurant,
                $request
                    ->file(
                        'images'
                    )
            );


        return response()->json(
            [
                'message' =>
                    'Restaurant created successfully.',

                'restaurant' =>
                    $restaurant
                        ->load([
                            'images',
                            'businessProfile.role:id,name,display_name',
                        ]),
            ],
            201
        );
    }


    public function update(
        Request $request,
        int $id
    ): JsonResponse {

        $restaurant =
            Restaurant::findOrFail(
                $id
            );


        $this
            ->listingService
            ->authorizeListingOwner(
                $request->user(),
                $restaurant
            );


        $validated =
            $request->validate(
                $this->validationRules(
                    false
                )
            );


        $restaurant->fill(
            collect($validated)
                ->except([
                    'latitude',
                    'longitude',
                    'images',
                ])
                ->toArray()
        );


        if (
            isset(
                $validated[
                    'latitude'
                ],
                $validated[
                    'longitude'
                ]
            )
        ) {

            $this
                ->listingService
                ->setCoordinates(
                    $restaurant,
                    $validated[
                        'latitude'
                    ],
                    $validated[
                        'longitude'
                    ]
                );
        }


        $restaurant->save();


        if (
            $request->hasFile(
                'images'
            )
        ) {

            $this
                ->listingService
                ->replaceImages(
                    $restaurant,
                    $request
                        ->file(
                            'images'
                        )
                );
        }


        return response()->json([
            'message' =>
                'Restaurant updated successfully.',

            'restaurant' =>
                $restaurant
                    ->fresh()
                    ->load([
                        'images',
                        'businessProfile.role:id,name,display_name',
                    ]),
        ]);
    }


    public function destroy(
        Request $request,
        int $id
    ): JsonResponse {

        $restaurant =
            Restaurant::findOrFail(
                $id
            );


        $this
            ->listingService
            ->authorizeListingOwner(
                $request->user(),
                $restaurant
            );


        $restaurant->delete();


        return response()->json([
            'message' =>
                'Restaurant deleted successfully.'
        ]);
    }


    /*
    |--------------------------------------------------------------------------
    | ADMIN
    |--------------------------------------------------------------------------
    */

    public function adminIndex(
        Request $request
    ): JsonResponse {

        $query =
            Restaurant::query()
                ->select('restaurants.*')
                ->selectRaw(
                    '
                    ST_X(coordinates::geometry) AS longitude,
                    ST_Y(coordinates::geometry) AS latitude
                    '
                )
                ->with([
                    'images',

                    'businessProfile' =>
                        fn ($query) =>
                            $query->with([
                                'user:id,name,email',
                                'role:id,name,display_name',
                            ]),
                ])
                ->withAvg(
                    'reviews',
                    'rating'
                );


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
                            'restaurant_name',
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
                                $profileQuery
                                    ->where(
                                        'display_name',
                                        'ilike',
                                        "%{$search}%"
                                    )
                                    ->orWhereHas(
                                        'user',
                                        fn ($userQuery) =>
                                            $userQuery->where(
                                                'name',
                                                'ilike',
                                                "%{$search}%"
                                            )
                                    )
                        );
                }
            );
        }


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


    public function adminShow(
        int $id
    ): JsonResponse {

        $restaurant =
            Restaurant::query()
                ->select('restaurants.*')
                ->selectRaw(
                    '
                    ST_X(coordinates::geometry) AS longitude,
                    ST_Y(coordinates::geometry) AS latitude
                    '
                )
                ->with([
                    'images',
                    'reviews.user:id,name',

                    'businessProfile' =>
                        fn ($query) =>
                            $query->with([
                                'user:id,name,email,phone_number',
                                'role:id,name,display_name',
                            ]),
                ])
                ->withAvg(
                    'reviews',
                    'rating'
                )
                ->findOrFail(
                    $id
                );


        return response()->json(
            $restaurant
        );
    }


    public function adminStore(
        Request $request
    ): JsonResponse {

        $validated =
            $request->validate([
                'business_profile_id' => [
                    'required',
                    'integer',
                    'exists:business_profiles,id',
                ],

                ...$this
                    ->validationRules(
                        true
                    ),
            ]);


        $profile =
            $this
                ->listingService
                ->profileForAdmin(
                    $validated[
                        'business_profile_id'
                    ],
                    'restaurant_owner'
                );


        $restaurant =
            new Restaurant();


        $restaurant->fill(
            collect($validated)
                ->except([
                    'business_profile_id',
                    'latitude',
                    'longitude',
                    'images',
                ])
                ->toArray()
        );


        $restaurant->business_profile_id =
            $profile->id;


        $this
            ->listingService
            ->setCoordinates(
                $restaurant,
                $validated[
                    'latitude'
                ],
                $validated[
                    'longitude'
                ]
            );


        $restaurant->save();


        $this
            ->listingService
            ->storeImages(
                $restaurant,
                $request
                    ->file(
                        'images'
                    )
            );


        return response()->json(
            [
                'message' =>
                    'Restaurant created by administrator.',

                'restaurant' =>
                    $restaurant
                        ->load([
                            'images',
                            'businessProfile.user:id,name,email',
                        ]),
            ],
            201
        );
    }


    public function adminUpdate(
        Request $request,
        int $id
    ): JsonResponse {

        $restaurant =
            Restaurant::findOrFail(
                $id
            );


        $validated =
            $request->validate(
                $this->validationRules(
                    false
                )
            );


        $restaurant->fill(
            collect($validated)
                ->except([
                    'latitude',
                    'longitude',
                    'images',
                ])
                ->toArray()
        );


        if (
            isset(
                $validated[
                    'latitude'
                ],
                $validated[
                    'longitude'
                ]
            )
        ) {

            $this
                ->listingService
                ->setCoordinates(
                    $restaurant,
                    $validated[
                        'latitude'
                    ],
                    $validated[
                        'longitude'
                    ]
                );
        }


        $restaurant->save();


        if (
            $request->hasFile(
                'images'
            )
        ) {

            $this
                ->listingService
                ->replaceImages(
                    $restaurant,
                    $request
                        ->file(
                            'images'
                        )
                );
        }


        return response()->json([
            'message' =>
                'Restaurant updated by administrator.',

            'restaurant' =>
                $restaurant
                    ->fresh()
                    ->load([
                        'images',
                        'businessProfile.user:id,name,email',
                    ]),
        ]);
    }


    public function adminDestroy(
        int $id
    ): JsonResponse {

        $restaurant =
            Restaurant::findOrFail(
                $id
            );


        $restaurant->delete();


        return response()->json([
            'message' =>
                'Restaurant deleted by administrator.'
        ]);
    }
}