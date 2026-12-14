<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Location;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class LocationController extends Controller
{
    /*
    |--------------------------------------------------------------------------
    | ADMIN INDEX
    |--------------------------------------------------------------------------
    */

    public function index(
        Request $request
    ): JsonResponse {

        $query =
            Location::query()
                ->select('locations.*')
                ->selectRaw(
                    '
                    ST_X(coordinates::geometry) AS longitude,
                    ST_Y(coordinates::geometry) AS latitude
                    '
                )
                ->withAvg(
                    'reviews',
                    'rating'
                )
                ->withCount([
                    'reviews',
                    'guides',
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
                            'name',
                            'ilike',
                            "%{$search}%"
                        )
                        ->orWhere(
                            'district',
                            'ilike',
                            "%{$search}%"
                        )
                        ->orWhere(
                            'province',
                            'ilike',
                            "%{$search}%"
                        );
                }
            );
        }


        if (
            $locationType =
                $request->query(
                    'location_type'
                )
        ) {

            $query->where(
                'location_type',
                $locationType
            );
        }


        if (
            $terrain =
                $request->query(
                    'terrain_difficulty'
                )
        ) {

            $query->where(
                'terrain_difficulty',
                $terrain
            );
        }


        return response()->json(
            $query
                ->orderBy(
                    'name'
                )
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
                        500
                    )
                )
        );
    }


    /*
    |--------------------------------------------------------------------------
    | ADMIN SHOW
    |--------------------------------------------------------------------------
    */

    public function show(
        int $id
    ): JsonResponse {

        $location =
            Location::query()
                ->select('locations.*')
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

                    'guides.businessProfile:id,display_name',
                ])
                ->withAvg(
                    'reviews',
                    'rating'
                )
                ->withCount([
                    'reviews',
                    'guides',
                ])
                ->findOrFail(
                    $id
                );


        return response()->json(
            $location
        );
    }


    /*
    |--------------------------------------------------------------------------
    | CREATE
    |--------------------------------------------------------------------------
    */

    public function store(
        Request $request
    ): JsonResponse {

        abort_if(
            $request->user()->role !== 'admin',
            403,
            'Only administrators can create locations.'
        );


        $validated =
            $request->validate([

                'name' =>
                    'required|string|max:255',

                'description' =>
                    'nullable|string',

                'province' =>
                    'required|string|max:255',

                'district' =>
                    'required|string|max:255',

                'location_type' =>
                    'required|in:mountain_trek,waterfall,tea_estate,lake_reservoir,beach_coastal,wildlife_safari,rainforest,ancient_ruins,religious_site,botanical_garden,urban_city,campsite,village_getaway',

                'terrain_difficulty' =>
                    'required|in:easy,moderate,challenging,extreme',

                'requires_4x4' =>
                    'boolean',

                'requires_guide' =>
                    'boolean',

                'elevation_meters' =>
                    'nullable|integer',

                'latitude' =>
                    'required|numeric|between:-90,90',

                'longitude' =>
                    'required|numeric|between:-180,180',

                'images' =>
                    'required|array|min:1|max:10',

                'images.*' =>
                    'image|mimes:jpeg,png,jpg|max:8192',
            ]);


        $location =
            new Location();


        $location->fill(
            $validated
        );


        $latitude =
            (float)
            $validated[
                'latitude'
            ];


        $longitude =
            (float)
            $validated[
                'longitude'
            ];


        $location->coordinates =
            DB::raw(
                "ST_SetSRID(ST_MakePoint({$longitude}, {$latitude}), 4326)::geography"
            );


        $location->save();


        foreach (
            $request->file(
                'images',
                []
            )
            as $index => $file
        ) {

            $imageUrl =
                app(\App\Services\ImageStorageService::class)
                    ->store(
                        $file,
                        'location_images'
                    );


            $location
                ->images()
                ->create([

                    'image_url' =>
                        $imageUrl,

                    'is_primary' =>
                        $index === 0,
                ]);
        }


        return response()->json(
            [
                'message' =>
                    'Location created successfully.',

                'location' =>
                    $location->load(
                        'images'
                    ),
            ],
            201
        );
    }


    /*
    |--------------------------------------------------------------------------
    | UPDATE
    |--------------------------------------------------------------------------
    */

    public function update(
        Request $request,
        int $id
    ): JsonResponse {

        abort_if(
            $request->user()->role !== 'admin',
            403,
            'Only administrators can update locations.'
        );


        $location =
            Location::findOrFail(
                $id
            );


        $validated =
            $request->validate([

                'name' =>
                    'sometimes|required|string|max:255',

                'description' =>
                    'nullable|string',

                'province' =>
                    'sometimes|required|string|max:255',

                'district' =>
                    'sometimes|required|string|max:255',

                'location_type' =>
                    'sometimes|required|in:mountain_trek,waterfall,tea_estate,lake_reservoir,beach_coastal,wildlife_safari,rainforest,ancient_ruins,religious_site,botanical_garden,urban_city,campsite,village_getaway',

                'terrain_difficulty' =>
                    'sometimes|required|in:easy,moderate,challenging,extreme',

                'requires_4x4' =>
                    'sometimes|boolean',

                'requires_guide' =>
                    'sometimes|boolean',

                'elevation_meters' =>
                    'nullable|integer',

                'latitude' =>
                    'sometimes|required|numeric|between:-90,90',

                'longitude' =>
                    'sometimes|required|numeric|between:-180,180',

                'images' =>
                    'sometimes|array|min:1|max:10',

                'images.*' =>
                    'image|mimes:jpeg,png,jpg|max:8192',
            ]);


        $location->fill(
            collect(
                $validated
            )
                ->except([
                    'latitude',
                    'longitude',
                    'images',
                ])
                ->all()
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

            $latitude =
                (float)
                $validated[
                    'latitude'
                ];


            $longitude =
                (float)
                $validated[
                    'longitude'
                ];


            $location->coordinates =
                DB::raw(
                    "ST_SetSRID(ST_MakePoint({$longitude}, {$latitude}), 4326)::geography"
                );
        }


        $location->save();


        /*
         * New images replace the current gallery.
         * If no new images are supplied, the existing gallery stays unchanged.
         */
        if (
            $request->hasFile(
                'images'
            )
        ) {

            $location
                ->images
                ->each(
                    fn ($image) =>
                        $image->delete()
                );


            foreach (
                $request->file(
                    'images'
                )
                as $index => $file
            ) {

                $imageUrl =
                    app(\App\Services\ImageStorageService::class)
                        ->store(
                            $file,
                            'location_images'
                        );


                $location
                    ->images()
                    ->create([

                        'image_url' =>
                            $imageUrl,

                        'is_primary' =>
                            $index === 0,
                    ]);
            }
        }


        return response()->json([
            'message' =>
                'Location updated successfully.',

            'location' =>
                $location
                    ->fresh()
                    ->load(
                        'images'
                    ),
        ]);
    }


    /*
    |--------------------------------------------------------------------------
    | DELETE
    |--------------------------------------------------------------------------
    */

    public function destroy(
        Request $request,
        int $id
    ): JsonResponse {

        abort_if(
            $request->user()->role !== 'admin',
            403,
            'Only administrators can delete locations.'
        );


        $location =
            Location::findOrFail(
                $id
            );


        /*
         * Location model cleanup handles:
         * - images
         * - reviews
         * - guide_location relationships
         */
        $location->delete();


        return response()->json([
            'message' =>
                'Location deleted successfully.',
        ]);
    }
}