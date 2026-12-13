<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;

use App\Models\Vehicle;

use App\Services\ProviderListingService;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

use Illuminate\Validation\Rule;


class VehicleController extends Controller
{
    public function __construct(
        protected ProviderListingService $listingService
    ) {
    }


    private function validationRules(
        bool $creating,
        ?int $vehicleId = null
    ): array {

        $required =
            $creating
                ? 'required'
                : 'sometimes';


        return [

            'vehicle_make_model' => [
                $required,
                'string',
                'max:255',
            ],

            'registration_number' => [
                $required,
                'string',
                'max:50',

                Rule::unique(
                    'vehicles',
                    'registration_number'
                )->ignore(
                    $vehicleId
                ),
            ],

            'rental_type' => [
                $required,
                'in:self_drive,with_driver',
            ],

            'driver_name' => [
                'nullable',
                'string',
                'max:255',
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

            'vehicle_type' => [
                $required,
                'in:scooter,motorbike,tuk_tuk,sedan_car,safari_jeep,suv_4x4,passenger_van,mini_bus',
            ],

            'terrain_capability' => [
                $required,
                'in:standard_road,off_road_4x4',
            ],

            'pricing_model' => [
                $required,
                'in:per_day,per_km,both',
            ],

            'rate_per_day' => [
                'nullable',
                'numeric',
                'min:0',
            ],

            'rate_per_km' => [
                'nullable',
                'numeric',
                'min:0',
            ],

            'passenger_capacity' => [
                $required,
                'integer',
                'min:1',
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

            'images' => [
                $creating
                    ? 'required'
                    : 'sometimes',
                'array',
                'min:1',
                'max:4',
            ],

            'images.*' => [
                'image',
                'mimes:jpeg,png,jpg,webp',
                'max:8192',
            ],
        ];
    }


    public function myVehicles(
        Request $request
    ): JsonResponse {

        $profile =
            $this
                ->listingService
                ->profileForUser(
                    $request->user(),
                    'vehicle_owner'
                );


        return response()->json(
            Vehicle::query()
                ->select('vehicles.*')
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
                ->get()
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
                    'vehicle_owner'
                );


        $validated =
            $request->validate(
                $this->validationRules(
                    true
                )
            );


        $vehicle =
            new Vehicle();


        $vehicle->fill(
            collect($validated)
                ->except([
                    'latitude',
                    'longitude',
                    'images',
                ])
                ->toArray()
        );


        $vehicle->business_profile_id =
            $profile->id;


        $this
            ->listingService
            ->setCoordinates(
                $vehicle,
                $validated[
                    'latitude'
                ],
                $validated[
                    'longitude'
                ]
            );


        $vehicle->save();


        $this
            ->listingService
            ->storeImages(
                $vehicle,
                $request
                    ->file(
                        'images'
                    )
            );


        return response()->json(
            [
                'message' =>
                    'Vehicle created successfully.',

                'vehicle' =>
                    $vehicle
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

        $vehicle =
            Vehicle::findOrFail(
                $id
            );


        $this
            ->listingService
            ->authorizeListingOwner(
                $request->user(),
                $vehicle
            );


        $validated =
            $request->validate(
                $this->validationRules(
                    false,
                    $vehicle->id
                )
            );


        $vehicle->fill(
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
                    $vehicle,
                    $validated[
                        'latitude'
                    ],
                    $validated[
                        'longitude'
                    ]
                );
        }


        $vehicle->save();


        if (
            $request->hasFile(
                'images'
            )
        ) {

            $this
                ->listingService
                ->replaceImages(
                    $vehicle,
                    $request
                        ->file(
                            'images'
                        )
                );
        }


        return response()->json([
            'message' =>
                'Vehicle updated successfully.',

            'vehicle' =>
                $vehicle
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

        $vehicle =
            Vehicle::findOrFail(
                $id
            );


        $this
            ->listingService
            ->authorizeListingOwner(
                $request->user(),
                $vehicle
            );


        $vehicle->delete();


        return response()->json([
            'message' =>
                'Vehicle deleted successfully.'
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
            Vehicle::query()
                ->select('vehicles.*')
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
                            'vehicle_make_model',
                            'ilike',
                            "%{$search}%"
                        )

                        ->orWhere(
                            'registration_number',
                            'ilike',
                            "%{$search}%"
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

        return response()->json(
            Vehicle::query()
                ->select('vehicles.*')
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
                )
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
                    'vehicle_owner'
                );


        $vehicle =
            new Vehicle();


        $vehicle->fill(
            collect($validated)
                ->except([
                    'business_profile_id',
                    'latitude',
                    'longitude',
                    'images',
                ])
                ->toArray()
        );


        $vehicle->business_profile_id =
            $profile->id;


        $this
            ->listingService
            ->setCoordinates(
                $vehicle,
                $validated[
                    'latitude'
                ],
                $validated[
                    'longitude'
                ]
            );


        $vehicle->save();


        $this
            ->listingService
            ->storeImages(
                $vehicle,
                $request
                    ->file(
                        'images'
                    )
            );


        return response()->json(
            [
                'message' =>
                    'Vehicle created by administrator.',

                'vehicle' =>
                    $vehicle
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

        $vehicle =
            Vehicle::findOrFail(
                $id
            );


        $validated =
            $request->validate(
                $this->validationRules(
                    false,
                    $vehicle->id
                )
            );


        $vehicle->fill(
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
                    $vehicle,
                    $validated[
                        'latitude'
                    ],
                    $validated[
                        'longitude'
                    ]
                );
        }


        $vehicle->save();


        if (
            $request->hasFile(
                'images'
            )
        ) {

            $this
                ->listingService
                ->replaceImages(
                    $vehicle,
                    $request
                        ->file(
                            'images'
                        )
                );
        }


        return response()->json([
            'message' =>
                'Vehicle updated by administrator.',

            'vehicle' =>
                $vehicle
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

        $vehicle =
            Vehicle::findOrFail(
                $id
            );


        $vehicle->delete();


        return response()->json([
            'message' =>
                'Vehicle deleted by administrator.'
        ]);
    }
}