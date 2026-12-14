<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Location;
use App\Models\Guide;
use App\Models\Accommodation;
use App\Models\Restaurant;
use App\Models\ShopItem;
use App\Models\Vehicle;
use App\Models\Review;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Database\Eloquent\Relations\MorphTo;

class ReviewController extends Controller
{
    public function store(
        Request $request,
        string $entityType,
        int $id
    ): JsonResponse {

        abort_unless(
            $request->user()?->isUser(),
            403,
            'Only traveller accounts can submit reviews.'
        );


        $validated =
            $request->validate([

                'rating' =>
                    'required|integer|min:1|max:5',

                'comment' =>
                    'nullable|string|max:2000',
            ]);


        $modelClass =
            match (
                $entityType
            ) {

                'location' =>
                    Location::class,

                'guide' =>
                    Guide::class,

                'accommodation' =>
                    Accommodation::class,

                'restaurant' =>
                    Restaurant::class,

                'vehicle' =>
                    Vehicle::class,

                'shop_item' =>
                    ShopItem::class,

                default =>
                    abort(
                        404,
                        'Unsupported review type.'
                    ),
            };


        $entity =
            $modelClass::findOrFail(
                $id
            );


        $review =
            Review::updateOrCreate(
                [

                    'user_id' =>
                        $request->user()->id,

                    'reviewable_id' =>
                        $entity->getKey(),

                    'reviewable_type' =>
                        $modelClass,
                ],

                [

                    'rating' =>
                        $validated[
                            'rating'
                        ],

                    'comment' =>
                        $validated[
                            'comment'
                        ]
                        ??
                        null,
                ]
            );


        $review->load(
            'user:id,name'
        );


        return response()->json([

            'success' =>
                true,

            'review' =>
                $review,
        ]);
    }


    // Admin Review Management
    public function adminIndex(
        Request $request
    ): JsonResponse {

        $query =
            Review::query()
                ->with([
                    'user:id,name,email',

                    'reviewable' =>
                        function (MorphTo $morphTo) {

                            $morphTo->morphWith([

                                \App\Models\Guide::class => [
                                    'businessProfile:id,display_name',
                                ],

                            ]);
                        },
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
                            'comment',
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


        if (
            $rating =
                $request->query(
                    'rating'
                )
        ) {

            $query->where(
                'rating',
                (int)
                $rating
            );
        }


        if (
            $entityType =
                $request->query(
                    'entity_type'
                )
        ) {

            $model =
                match (
                    $entityType
                ) {

                    'location' =>
                        \App\Models\Location::class,

                    'guide' =>
                        \App\Models\Guide::class,

                    'accommodation' =>
                        \App\Models\Accommodation::class,

                    'restaurant' =>
                        \App\Models\Restaurant::class,

                    'vehicle' =>
                        \App\Models\Vehicle::class,

                    'shop_item' =>
                        \App\Models\ShopItem::class,

                    default =>
                        null,
                };


            if (
                $model
            ) {

                $query->where(
                    'reviewable_type',
                    $model
                );
            }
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

        $review =
            Review::query()
                ->with([
                    'user:id,name,email,phone_number',

                    'reviewable' =>
                        function (MorphTo $morphTo) {

                            $morphTo->morphWith([

                                \App\Models\Guide::class => [
                                    'businessProfile:id,display_name',
                                ],

                            ]);
                        },
                ])
                ->findOrFail(
                    $id
                );


        return response()->json(
            $review
        );
    }


    public function adminDestroy(
        Request $request,
        int $id
    ): JsonResponse {

        abort_if(
            $request->user()->role !== 'admin',
            403,
            'Only administrators can moderate reviews.'
        );


        $review =
            Review::findOrFail(
                $id
            );


        $review->delete();


        return response()->json([
            'message' =>
                'Review deleted successfully.',
        ]);
    }
}