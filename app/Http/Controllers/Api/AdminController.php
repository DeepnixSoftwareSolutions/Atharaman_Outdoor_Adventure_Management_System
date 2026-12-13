<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;

use App\Models\Review;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;


class AdminController extends Controller
{
    /**
     * List all reviews across reviewable entities.
     */
    public function indexReviews(
        Request $request
    ): JsonResponse {

        $query =
            Review::query()
                ->with([
                    'user:id,name,email',
                    'reviewable',
                ])
                ->latest();


        if (
            $rating =
                $request->query(
                    'rating'
                )
        ) {

            if (
                in_array(
                    (int) $rating,
                    [
                        1,
                        2,
                        3,
                        4,
                        5
                    ],
                    true
                )
            ) {

                $query->where(
                    'rating',
                    (int)
                    $rating
                );
            }
        }


        return response()->json(
            $query->paginate(
                min(
                    max(
                        (int)
                        $request->query(
                            'per_page',
                            20
                        ),
                        1
                    ),
                    100
                )
            )
        );
    }


    /**
     * Delete an inappropriate/fraudulent review.
     */
    public function deleteReview(
        int $id
    ): JsonResponse {

        $review =
            Review::findOrFail(
                $id
            );


        $review->delete();


        return response()->json([
            'message' =>
                'Review deleted successfully.'
        ]);
    }
}