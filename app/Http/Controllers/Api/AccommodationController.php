<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;

use App\Models\Accommodation;

use App\Services\ProviderListingService;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;


class AccommodationController extends Controller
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

            'accommodation_name' => [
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

    public function myAccommodations(
        Request $request
    ): JsonResponse {

        $profile =
            $this
                ->listingService
                ->profileForUser(
                    $request->user(),
                    'accommodation_owner'
                );


        $accommodations =
            Accommodation::query()
                ->select('accommodations.*')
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
            $accommodations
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
                    'accommodation_owner'
                );


        $validated =
            $request->validate(
                $this->validationRules(
                    true
                )
            );


        $accommodation =
            new Accommodation();


        $accommodation->fill(
            collect($validated)
                ->except([
                    'latitude',
                    'longitude',
                    'images',
                ])
                ->toArray()
        );


        $accommodation->business_profile_id =
            $profile->id;


        $this
            ->listingService
            ->setCoordinates(
                $accommodation,
                $validated[
                    'latitude'
                ],
                $validated[
                    'longitude'
                ]
            );


        $accommodation->save();


        $this
            ->listingService
            ->storeImages(
                $accommodation,
                $request
                    ->file(
                        'images'
                    )
            );


        return response()->json(
            [
                'message' =>
                    'Accommodation created successfully.',

                'accommodation' =>
                    $accommodation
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

        $accommodation =
            Accommodation::findOrFail(
                $id
            );


        $this
            ->listingService
            ->authorizeListingOwner(
                $request->user(),
                $accommodation
            );


        $validated =
            $request->validate(
                $this->validationRules(
                    false
                )
            );


        $accommodation->fill(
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
                    $accommodation,
                    $validated[
                        'latitude'
                    ],
                    $validated[
                        'longitude'
                    ]
                );
        }


        $accommodation->save();


        if (
            $request->hasFile(
                'images'
            )
        ) {

            $this
                ->listingService
                ->replaceImages(
                    $accommodation,
                    $request
                        ->file(
                            'images'
                        )
                );
        }


        return response()->json([
            'message' =>
                'Accommodation updated successfully.',

            'accommodation' =>
                $accommodation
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

        $accommodation =
            Accommodation::findOrFail(
                $id
            );


        $this
            ->listingService
            ->authorizeListingOwner(
                $request->user(),
                $accommodation
            );


        $accommodation->delete();


        return response()->json([
            'message' =>
                'Accommodation deleted successfully.'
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
            Accommodation::query()
                ->select('accommodations.*')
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
                            'accommodation_name',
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

        $accommodation =
            Accommodation::query()
                ->select('accommodations.*')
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
            $accommodation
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
                    'accommodation_owner'
                );


        $accommodation =
            new Accommodation();


        $accommodation->fill(
            collect($validated)
                ->except([
                    'business_profile_id',
                    'latitude',
                    'longitude',
                    'images',
                ])
                ->toArray()
        );


        $accommodation->business_profile_id =
            $profile->id;


        $this
            ->listingService
            ->setCoordinates(
                $accommodation,
                $validated[
                    'latitude'
                ],
                $validated[
                    'longitude'
                ]
            );


        $accommodation->save();


        $this
            ->listingService
            ->storeImages(
                $accommodation,
                $request
                    ->file(
                        'images'
                    )
            );


        return response()->json(
            [
                'message' =>
                    'Accommodation created by administrator.',

                'accommodation' =>
                    $accommodation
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

        $accommodation =
            Accommodation::findOrFail(
                $id
            );


        $validated =
            $request->validate(
                $this->validationRules(
                    false
                )
            );


        $accommodation->fill(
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
                    $accommodation,
                    $validated[
                        'latitude'
                    ],
                    $validated[
                        'longitude'
                    ]
                );
        }


        $accommodation->save();


        if (
            $request->hasFile(
                'images'
            )
        ) {

            $this
                ->listingService
                ->replaceImages(
                    $accommodation,
                    $request
                        ->file(
                            'images'
                        )
                );
        }


        return response()->json([
            'message' =>
                'Accommodation updated by administrator.',

            'accommodation' =>
                $accommodation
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

        $accommodation =
            Accommodation::findOrFail(
                $id
            );


        $accommodation->delete();


        return response()->json([
            'message' =>
                'Accommodation deleted by administrator.'
        ]);
    }
}