<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;

use App\Models\Guide;

use App\Services\ProviderListingService;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;


class GuideController extends Controller
{
    public function __construct(
        protected ProviderListingService $listingService
    ) {
    }


    /*
    |--------------------------------------------------------------------------
    | Validation
    |--------------------------------------------------------------------------
    */

    private function validationRules(
        bool $creating
    ): array {

        $required =
            $creating
                ? 'required'
                : 'sometimes';


        return [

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

            'bio' => [
                'nullable',
                'string',
                'max:5000',
            ],

            'specialty' => [
                $required,
                'string',
                'max:255',
            ],

            'languages_spoken' => [
                $required,
                'array',
                'min:1',
                'max:10',
            ],

            'languages_spoken.*' => [
                'string',
                'max:50',
                'distinct',
            ],

            'daily_rate' => [
                $required,
                'numeric',
                'min:0',
            ],

            'experience_years' => [
                $required,
                'integer',
                'min:0',
                'max:80',
            ],

            'availability_status' => [
                'nullable',
                'in:available,on_tour,unavailable',
            ],

            'max_group_size' => [
                'nullable',
                'integer',
                'min:1',
                'max:50',
            ],

            'sltda_license_number' => [
                'nullable',
                'string',
                'max:100',
            ],

            'certifications' => [
                'nullable',
                'array',
                'max:15',
            ],

            'certifications.*' => [
                'string',
                'max:100',
            ],

            'included_services' => [
                'nullable',
                'array',
                'max:15',
            ],

            'included_services.*' => [
                'string',
                'max:100',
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

            'location_label' => [
                'nullable',
                'string',
                'max:1000',
            ],

            'location_ids' => [
                'nullable',
                'array',
            ],

            'location_ids.*' => [
                'integer',
                'distinct',
                'exists:locations,id',
            ],

            'profile_picture' => [
                $creating
                    ? 'required'
                    : 'sometimes',
                'image',
                'mimes:jpeg,png,jpg,webp',
                'max:8192',
            ],
        ];
    }


    /*
    |--------------------------------------------------------------------------
    | VENDOR CRUD
    |--------------------------------------------------------------------------
    */

    public function myGuide(
        Request $request
    ): JsonResponse {

        $profile =
            $this
                ->listingService
                ->profileForUser(
                    $request->user(),
                    'guide'
                );


        $guide =
            Guide::query()
                ->select('guides.*')
                ->selectRaw(
                    '
                    ST_X(coordinates::geometry) AS longitude,
                    ST_Y(coordinates::geometry) AS latitude
                    '
                )
                ->with([
                    'images',
                    'locations:id,name',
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
                ->first();


        return response()->json(
            $guide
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
                    'guide'
                );


        abort_if(
            $profile
                ->guide()
                ->exists(),
            422,
            'This Guide BusinessProfile already has a Guide listing.'
        );


        $validated =
            $request->validate(
                $this->validationRules(
                    true
                )
            );


        $guide =
            new Guide();


        $guide->fill(
            collect($validated)
                ->except([
                    'latitude',
                    'longitude',
                    'location_ids',
                    'profile_picture',
                ])
                ->toArray()
        );


        $guide->business_profile_id =
            $profile->id;


        $this
            ->listingService
            ->setCoordinates(
                $guide,
                $validated[
                    'latitude'
                ],
                $validated[
                    'longitude'
                ]
            );


        $guide->save();


        $guide
            ->locations()
            ->sync(
                $validated[
                    'location_ids'
                ]
                ??
                []
            );


        $this
            ->listingService
            ->storeSingleImage(
                $guide,
                $request
                    ->file(
                        'profile_picture'
                    )
            );


        return response()->json(
            [
                'message' =>
                    'Guide listing created successfully.',

                'guide' =>
                    $guide
                        ->load([
                            'images',
                            'locations:id,name',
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

        $guide =
            Guide::findOrFail(
                $id
            );


        $this
            ->listingService
            ->authorizeListingOwner(
                $request->user(),
                $guide
            );


        abort_unless(
            $guide
                ->businessProfile
                ->isRole(
                    'guide'
                ),
            403
        );


        $validated =
            $request->validate(
                $this->validationRules(
                    false
                )
            );


        $guide->fill(
            collect($validated)
                ->except([
                    'latitude',
                    'longitude',
                    'location_ids',
                    'profile_picture',
                ])
                ->toArray()
        );


        if (
            array_key_exists(
                'latitude',
                $validated
            )
            &&
            array_key_exists(
                'longitude',
                $validated
            )
        ) {

            $this
                ->listingService
                ->setCoordinates(
                    $guide,
                    $validated[
                        'latitude'
                    ],
                    $validated[
                        'longitude'
                    ]
                );
        }


        $guide->save();


        if (
            array_key_exists(
                'location_ids',
                $validated
            )
        ) {

            $guide
                ->locations()
                ->sync(
                    $validated[
                        'location_ids'
                    ]
                    ??
                    []
                );
        }


        if (
            $request->hasFile(
                'profile_picture'
            )
        ) {

            $this
                ->listingService
                ->replaceSingleImage(
                    $guide,
                    $request
                        ->file(
                            'profile_picture'
                        )
                );
        }


        return response()->json([
            'message' =>
                'Guide listing updated successfully.',

            'guide' =>
                $guide
                    ->fresh()
                    ->load([
                        'images',
                        'locations:id,name',
                        'businessProfile.role:id,name,display_name',
                    ]),
        ]);
    }


    public function destroy(
        Request $request,
        int $id
    ): JsonResponse {

        $guide =
            Guide::findOrFail(
                $id
            );


        $this
            ->listingService
            ->authorizeListingOwner(
                $request->user(),
                $guide
            );


        $guide->delete();


        return response()->json([
            'message' =>
                'Guide listing deleted successfully.'
        ]);
    }


    /*
    |--------------------------------------------------------------------------
    | ADMIN CRUD
    |--------------------------------------------------------------------------
    */

    public function adminIndex(
        Request $request
    ): JsonResponse {

        $query =
            Guide::query()
                ->select('guides.*')
                ->selectRaw(
                    '
                    ST_X(coordinates::geometry) AS longitude,
                    ST_Y(coordinates::geometry) AS latitude
                    '
                )
                ->with([
                    'images',
                    'locations:id,name',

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
                            'specialty',
                            'ilike',
                            "%{$search}%"
                        )

                        ->orWhere(
                            'bio',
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

        $guide =
            Guide::query()
                ->select('guides.*')
                ->selectRaw(
                    '
                    ST_X(coordinates::geometry) AS longitude,
                    ST_Y(coordinates::geometry) AS latitude
                    '
                )
                ->with([
                    'images',
                    'locations:id,name',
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
            $guide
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
                    'guide'
                );


        abort_if(
            $profile
                ->guide()
                ->exists(),
            422,
            'The selected Guide BusinessProfile already has a Guide listing.'
        );


        $guide =
            new Guide();


        $guide->fill(
            collect($validated)
                ->except([
                    'business_profile_id',
                    'latitude',
                    'longitude',
                    'location_ids',
                    'profile_picture',
                ])
                ->toArray()
        );


        $guide->business_profile_id =
            $profile->id;


        $this
            ->listingService
            ->setCoordinates(
                $guide,
                $validated[
                    'latitude'
                ],
                $validated[
                    'longitude'
                ]
            );


        $guide->save();


        $guide
            ->locations()
            ->sync(
                $validated[
                    'location_ids'
                ]
                ??
                []
            );


        $this
            ->listingService
            ->storeSingleImage(
                $guide,
                $request
                    ->file(
                        'profile_picture'
                    )
            );


        return response()->json(
            [
                'message' =>
                    'Guide listing created by administrator.',

                'guide' =>
                    $guide
                        ->load([
                            'images',
                            'locations:id,name',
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

        $guide =
            Guide::findOrFail(
                $id
            );


        $validated =
            $request->validate(
                $this->validationRules(
                    false
                )
            );


        $guide->fill(
            collect($validated)
                ->except([
                    'latitude',
                    'longitude',
                    'location_ids',
                    'profile_picture',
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
                    $guide,
                    $validated[
                        'latitude'
                    ],
                    $validated[
                        'longitude'
                    ]
                );
        }


        $guide->save();


        if (
            array_key_exists(
                'location_ids',
                $validated
            )
        ) {

            $guide
                ->locations()
                ->sync(
                    $validated[
                        'location_ids'
                    ]
                    ??
                    []
                );
        }


        if (
            $request->hasFile(
                'profile_picture'
            )
        ) {

            $this
                ->listingService
                ->replaceSingleImage(
                    $guide,
                    $request
                        ->file(
                            'profile_picture'
                        )
                );
        }


        return response()->json([
            'message' =>
                'Guide listing updated by administrator.',

            'guide' =>
                $guide
                    ->fresh()
                    ->load([
                        'images',
                        'locations:id,name',
                        'businessProfile.user:id,name,email',
                    ]),
        ]);
    }


    public function adminDestroy(
        int $id
    ): JsonResponse {

        $guide =
            Guide::findOrFail(
                $id
            );


        $guide->delete();


        return response()->json([
            'message' =>
                'Guide listing deleted by administrator.'
        ]);
    }
}