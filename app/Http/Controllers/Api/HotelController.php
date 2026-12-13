<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;

use App\Models\Hotel;

use App\Services\ProviderListingService;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;


class HotelController extends Controller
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

            'hotel_name' => [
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

            'budget_tier' => [
                $required,
                'in:budget,mid_range,luxury',
            ],

            'pricing_model' => [
                $required,
                'in:per_room,per_person',
            ],

            'base_price' => [
                $required,
                'numeric',
                'min:0',
            ],

            'max_total_capacity' => [
                $required,
                'integer',
                'min:1',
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

    public function myHotels(
        Request $request
    ): JsonResponse {

        $profile =
            $this
                ->listingService
                ->profileForUser(
                    $request->user(),
                    'hotel_owner'
                );


        $hotels =
            Hotel::query()
                ->select('hotels.*')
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
            $hotels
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
                    'hotel_owner'
                );


        $validated =
            $request->validate(
                $this->validationRules(
                    true
                )
            );


        $hotel =
            new Hotel();


        $hotel->fill(
            collect($validated)
                ->except([
                    'latitude',
                    'longitude',
                    'images',
                ])
                ->toArray()
        );


        $hotel->business_profile_id =
            $profile->id;


        $this
            ->listingService
            ->setCoordinates(
                $hotel,
                $validated[
                    'latitude'
                ],
                $validated[
                    'longitude'
                ]
            );


        $hotel->save();


        $this
            ->listingService
            ->storeImages(
                $hotel,
                $request
                    ->file(
                        'images'
                    )
            );


        return response()->json(
            [
                'message' =>
                    'Hotel created successfully.',

                'hotel' =>
                    $hotel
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

        $hotel =
            Hotel::findOrFail(
                $id
            );


        $this
            ->listingService
            ->authorizeListingOwner(
                $request->user(),
                $hotel
            );


        $validated =
            $request->validate(
                $this->validationRules(
                    false
                )
            );


        $hotel->fill(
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
                    $hotel,
                    $validated[
                        'latitude'
                    ],
                    $validated[
                        'longitude'
                    ]
                );
        }


        $hotel->save();


        if (
            $request->hasFile(
                'images'
            )
        ) {

            $this
                ->listingService
                ->replaceImages(
                    $hotel,
                    $request
                        ->file(
                            'images'
                        )
                );
        }


        return response()->json([
            'message' =>
                'Hotel updated successfully.',

            'hotel' =>
                $hotel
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

        $hotel =
            Hotel::findOrFail(
                $id
            );


        $this
            ->listingService
            ->authorizeListingOwner(
                $request->user(),
                $hotel
            );


        $hotel->delete();


        return response()->json([
            'message' =>
                'Hotel deleted successfully.'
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
            Hotel::query()
                ->select('hotels.*')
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
                            'hotel_name',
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

        $hotel =
            Hotel::query()
                ->select('hotels.*')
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
            $hotel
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
                    'hotel_owner'
                );


        $hotel =
            new Hotel();


        $hotel->fill(
            collect($validated)
                ->except([
                    'business_profile_id',
                    'latitude',
                    'longitude',
                    'images',
                ])
                ->toArray()
        );


        $hotel->business_profile_id =
            $profile->id;


        $this
            ->listingService
            ->setCoordinates(
                $hotel,
                $validated[
                    'latitude'
                ],
                $validated[
                    'longitude'
                ]
            );


        $hotel->save();


        $this
            ->listingService
            ->storeImages(
                $hotel,
                $request
                    ->file(
                        'images'
                    )
            );


        return response()->json(
            [
                'message' =>
                    'Hotel created by administrator.',

                'hotel' =>
                    $hotel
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

        $hotel =
            Hotel::findOrFail(
                $id
            );


        $validated =
            $request->validate(
                $this->validationRules(
                    false
                )
            );


        $hotel->fill(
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
                    $hotel,
                    $validated[
                        'latitude'
                    ],
                    $validated[
                        'longitude'
                    ]
                );
        }


        $hotel->save();


        if (
            $request->hasFile(
                'images'
            )
        ) {

            $this
                ->listingService
                ->replaceImages(
                    $hotel,
                    $request
                        ->file(
                            'images'
                        )
                );
        }


        return response()->json([
            'message' =>
                'Hotel updated by administrator.',

            'hotel' =>
                $hotel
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

        $hotel =
            Hotel::findOrFail(
                $id
            );


        $hotel->delete();


        return response()->json([
            'message' =>
                'Hotel deleted by administrator.'
        ]);
    }
}