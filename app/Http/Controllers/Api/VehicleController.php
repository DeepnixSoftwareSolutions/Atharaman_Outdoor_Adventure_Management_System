<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;

use App\Models\Vehicle;

use App\Services\ProviderListingService;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;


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
                'in:self_drive,with_driver,both',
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
                'nullable',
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

            'with_driver_rate_per_day' => [
                'nullable',
                'numeric',
                'min:0',
            ],

            'with_driver_rate_per_km' => [
                'nullable',
                'numeric',
                'min:0',
            ],

            'self_drive_rate_per_day' => [
                'nullable',
                'numeric',
                'min:0',
            ],

            'self_drive_rate_per_km' => [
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

        $this->applyPricing($vehicle);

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

        $this->applyPricing($vehicle);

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

        $this->applyPricing($vehicle);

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

        $this->applyPricing($vehicle);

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


    private function applyPricing(Vehicle $vehicle): void
    {
        $num = fn ($v) => ($v !== null && $v !== '') ? (float) $v : null;

        if ($vehicle->rental_type === 'both') {
            $wdDay = $num($vehicle->with_driver_rate_per_day);
            $wdKm = $num($vehicle->with_driver_rate_per_km);
            $sdDay = $num($vehicle->self_drive_rate_per_day);
            $sdKm = $num($vehicle->self_drive_rate_per_km);

            $errors = [];
            if ($wdDay === null && $wdKm === null) {
                $errors['with_driver_rate_per_day'] = [
                    'Enter at least one rate (Per Day or Per Km) for With Driver.',
                ];
            }
            if ($sdDay === null && $sdKm === null) {
                $errors['self_drive_rate_per_day'] = [
                    'Enter at least one rate (Per Day or Per Km) for Self Drive.',
                ];
            }
            if (!empty($errors)) {
                throw ValidationException::withMessages($errors);
            }

            $vehicle->with_driver_rate_per_day = $wdDay;
            $vehicle->with_driver_rate_per_km = $wdKm;
            $vehicle->self_drive_rate_per_day = $sdDay;
            $vehicle->self_drive_rate_per_km = $sdKm;

            $days = array_values(array_filter([$sdDay, $wdDay], fn ($v) => $v !== null));
            $kms = array_values(array_filter([$sdKm, $wdKm], fn ($v) => $v !== null));

            $vehicle->rate_per_day = !empty($days) ? min($days) : null;
            $vehicle->rate_per_km = !empty($kms) ? min($kms) : null;
            $vehicle->pricing_model =
                (!empty($days) && !empty($kms))
                    ? 'both'
                    : (!empty($days) ? 'per_day' : 'per_km');

            return;
        }

        if ($vehicle->rental_type === 'with_driver') {
            $day = $num($vehicle->with_driver_rate_per_day) ?? $num($vehicle->rate_per_day);
            $km = $num($vehicle->with_driver_rate_per_km) ?? $num($vehicle->rate_per_km);

            if ($day === null && $km === null) {
                throw ValidationException::withMessages([
                    'rate_per_day' => ['Enter at least one rate (Per Day or Per Km).'],
                ]);
            }

            $vehicle->rate_per_day = $day;
            $vehicle->rate_per_km = $km;
            $vehicle->with_driver_rate_per_day = $day;
            $vehicle->with_driver_rate_per_km = $km;
            $vehicle->self_drive_rate_per_day = null;
            $vehicle->self_drive_rate_per_km = null;
            $vehicle->pricing_model =
                ($day !== null && $km !== null)
                    ? 'both'
                    : ($day !== null ? 'per_day' : 'per_km');

            return;
        }

        // self_drive
        $day = $num($vehicle->self_drive_rate_per_day) ?? $num($vehicle->rate_per_day);
        $km = $num($vehicle->self_drive_rate_per_km) ?? $num($vehicle->rate_per_km);

        if ($day === null && $km === null) {
            throw ValidationException::withMessages([
                'rate_per_day' => ['Enter at least one rate (Per Day or Per Km).'],
            ]);
        }

        $vehicle->driver_name = null;
        $vehicle->rate_per_day = $day;
        $vehicle->rate_per_km = $km;
        $vehicle->self_drive_rate_per_day = $day;
        $vehicle->self_drive_rate_per_km = $km;
        $vehicle->with_driver_rate_per_day = null;
        $vehicle->with_driver_rate_per_km = null;
        $vehicle->pricing_model =
            ($day !== null && $km !== null)
                ? 'both'
                : ($day !== null ? 'per_day' : 'per_km');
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