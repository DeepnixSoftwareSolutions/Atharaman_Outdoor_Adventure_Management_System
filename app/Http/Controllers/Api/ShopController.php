<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;

use App\Models\Shop;
use App\Models\ShopItem;

use App\Services\ProviderListingService;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;


class ShopController extends Controller
{
    public function __construct(
        protected ProviderListingService $listingService
    ) {
    }


    private function shopRules(
        bool $creating
    ): array {

        $required =
            $creating
                ? 'required'
                : 'sometimes';


        return [

            'shop_name' => [
                $required,
                'string',
                'max:255',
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

            'store_image' => [
                $creating
                    ? 'required'
                    : 'sometimes',
                'image',
                'mimes:jpeg,png,jpg,webp',
                'max:8192',
            ],
        ];
    }


    private function itemRules(
        bool $creating
    ): array {

        $required =
            $creating
                ? 'required'
                : 'sometimes';


        return [

            'item_name' => [
                $required,
                'string',
                'max:255',
            ],

            'item_category' => [
                $required,
                'in:camping_gear,hiking_trekking,water_sports,photography,entertainment,general_travel',
            ],

            'listing_type' => [
                $creating ? 'nullable' : 'sometimes',
                'in:rental,retail,both',
            ],

            'description' => [
                'nullable',
                'string',
                'max:5000',
            ],

            'rental_price_per_day' => [
                'nullable',
                'required_if:listing_type,rental,both',
                'numeric',
                'min:0',
            ],

            'retail_price' => [
                'nullable',
                'required_if:listing_type,retail,both',
                'numeric',
                'min:0',
            ],

            'stock_quantity' => [
                $required,
                'integer',
                'min:0',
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


    /*
    |--------------------------------------------------------------------------
    | VENDOR SHOP CRUD
    |--------------------------------------------------------------------------
    */

    public function myShops(
        Request $request
    ): JsonResponse {

        $profile =
            $this
                ->listingService
                ->profileForUser(
                    $request->user(),
                    'shop_owner'
                );


        return response()->json(
            Shop::query()
                ->select('shops.*')
                ->selectRaw(
                    '
                    ST_X(coordinates::geometry) AS longitude,
                    ST_Y(coordinates::geometry) AS latitude
                    '
                )
                ->with([
                    'images',
                    'items.images',
                    'businessProfile.role:id,name,display_name',
                ])
                ->withCount(
                    'items'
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
                    'shop_owner'
                );


        $validated =
            $request->validate(
                $this->shopRules(
                    true
                )
            );


        $shop =
            new Shop();


        $shop->fill(
            collect($validated)
                ->except([
                    'latitude',
                    'longitude',
                    'store_image',
                ])
                ->toArray()
        );


        $shop->business_profile_id =
            $profile->id;


        $this
            ->listingService
            ->setCoordinates(
                $shop,
                $validated[
                    'latitude'
                ],
                $validated[
                    'longitude'
                ]
            );


        $shop->save();


        $this
            ->listingService
            ->storeSingleImage(
                $shop,
                $request
                    ->file(
                        'store_image'
                    )
            );


        return response()->json(
            [
                'message' =>
                    'Shop created successfully.',

                'shop' =>
                    $shop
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

        $shop =
            Shop::findOrFail(
                $id
            );


        $this
            ->listingService
            ->authorizeListingOwner(
                $request->user(),
                $shop
            );


        $validated =
            $request->validate(
                $this->shopRules(
                    false
                )
            );


        $shop->fill(
            collect($validated)
                ->except([
                    'latitude',
                    'longitude',
                    'store_image',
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
                    $shop,
                    $validated[
                        'latitude'
                    ],
                    $validated[
                        'longitude'
                    ]
                );
        }


        $shop->save();


        if (
            $request->hasFile(
                'store_image'
            )
        ) {

            $this
                ->listingService
                ->replaceSingleImage(
                    $shop,
                    $request
                        ->file(
                            'store_image'
                        )
                );
        }


        return response()->json([
            'message' =>
                'Shop updated successfully.',

            'shop' =>
                $shop
                    ->fresh()
                    ->load([
                        'images',
                        'items.images',
                    ]),
        ]);
    }


    public function destroy(
        Request $request,
        int $id
    ): JsonResponse {

        $shop =
            Shop::findOrFail(
                $id
            );


        $this
            ->listingService
            ->authorizeListingOwner(
                $request->user(),
                $shop
            );


        $shop->delete();


        return response()->json([
            'message' =>
                'Shop and all its items were deleted successfully.'
        ]);
    }


    /*
    |--------------------------------------------------------------------------
    | VENDOR SHOP ITEM CRUD
    |--------------------------------------------------------------------------
    */

    public function myItems(
        Request $request,
        int $shopId
    ): JsonResponse {

        $shop =
            Shop::findOrFail(
                $shopId
            );


        $this
            ->listingService
            ->authorizeListingOwner(
                $request->user(),
                $shop
            );


        return response()->json(
            $shop
                ->items()
                ->with('images')
                ->withAvg(
                    'reviews',
                    'rating'
                )
                ->withCount(
                    'reviews'
                )
                ->latest()
                ->get()
        );
    }


    public function storeItem(
        Request $request,
        int $shopId
    ): JsonResponse {

        $shop =
            Shop::findOrFail(
                $shopId
            );


        $this
            ->listingService
            ->authorizeListingOwner(
                $request->user(),
                $shop
            );


        $validated =
            $request->validate(
                $this->itemRules(
                    true
                )
            );


        $item =
            new ShopItem();


        $item->fill(
            collect($validated)
                ->except(
                    'images'
                )
                ->toArray()
        );


        $item->shop_id =
            $shop->id;


        $item->save();


        $this
            ->listingService
            ->storeImages(
                $item,
                $request->file(
                    'images',
                    []
                )
            );


        return response()->json(
            [
                'message' =>
                    'Shop item created successfully.',

                'item' =>
                    $item->load(
                        'images'
                    ),
            ],
            201
        );
    }


    public function updateItem(
        Request $request,
        int $shopId,
        int $itemId
    ): JsonResponse {

        $shop =
            Shop::findOrFail(
                $shopId
            );


        $this
            ->listingService
            ->authorizeListingOwner(
                $request->user(),
                $shop
            );


        $item =
            ShopItem::query()
                ->where(
                    'shop_id',
                    $shop->id
                )
                ->findOrFail(
                    $itemId
                );


        $validated =
            $request->validate(
                $this->itemRules(
                    false
                )
            );


        $item->fill(
            collect($validated)
                ->except(
                    'images'
                )
                ->toArray()
        );


        $item->save();


        if (
            $request->hasFile(
                'images'
            )
        ) {

            $this
                ->listingService
                ->replaceImages(
                    $item,
                    $request->file(
                        'images',
                        []
                    )
                );
        }


        return response()->json([
            'message' =>
                'Shop item updated successfully.',

            'item' =>
                $item
                    ->fresh()
                    ->load(
                        'images'
                    ),
        ]);
    }


    public function destroyItem(
        Request $request,
        int $shopId,
        int $itemId
    ): JsonResponse {

        $shop =
            Shop::findOrFail(
                $shopId
            );


        $this
            ->listingService
            ->authorizeListingOwner(
                $request->user(),
                $shop
            );


        $item =
            ShopItem::query()
                ->where(
                    'shop_id',
                    $shop->id
                )
                ->findOrFail(
                    $itemId
                );


        $item->delete();


        return response()->json([
            'message' =>
                'Shop item deleted successfully.'
        ]);
    }


    /*
    |--------------------------------------------------------------------------
    | ADMIN SHOP CRUD
    |--------------------------------------------------------------------------
    */

    public function adminIndex(
        Request $request
    ): JsonResponse {

        $query =
            Shop::query()
                ->select('shops.*')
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
                ->withCount(
                    'items'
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
                            'shop_name',
                            'ilike',
                            "%{$search}%"
                        )

                        ->orWhere(
                            'address',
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
            Shop::query()
                ->select('shops.*')
                ->selectRaw(
                    '
                    ST_X(coordinates::geometry) AS longitude,
                    ST_Y(coordinates::geometry) AS latitude
                    '
                )
                ->with([
                    'images',
                    'items.images',

                    'businessProfile' =>
                        fn ($query) =>
                            $query->with([
                                'user:id,name,email,phone_number',
                                'role:id,name,display_name',
                            ]),
                ])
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
                    ->shopRules(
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
                    'shop_owner'
                );


        $shop =
            new Shop();


        $shop->fill(
            collect($validated)
                ->except([
                    'business_profile_id',
                    'latitude',
                    'longitude',
                    'store_image',
                ])
                ->toArray()
        );


        $shop->business_profile_id =
            $profile->id;


        $this
            ->listingService
            ->setCoordinates(
                $shop,
                $validated[
                    'latitude'
                ],
                $validated[
                    'longitude'
                ]
            );


        $shop->save();


        $this
            ->listingService
            ->storeSingleImage(
                $shop,
                $request
                    ->file(
                        'store_image'
                    )
            );


        return response()->json(
            [
                'message' =>
                    'Shop created by administrator.',

                'shop' =>
                    $shop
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

        $shop =
            Shop::findOrFail(
                $id
            );


        $validated =
            $request->validate(
                $this->shopRules(
                    false
                )
            );


        $shop->fill(
            collect($validated)
                ->except([
                    'latitude',
                    'longitude',
                    'store_image',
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
                    $shop,
                    $validated[
                        'latitude'
                    ],
                    $validated[
                        'longitude'
                    ]
                );
        }


        $shop->save();


        if (
            $request->hasFile(
                'store_image'
            )
        ) {

            $this
                ->listingService
                ->replaceSingleImage(
                    $shop,
                    $request
                        ->file(
                            'store_image'
                        )
                );
        }


        return response()->json([
            'message' =>
                'Shop updated by administrator.',

            'shop' =>
                $shop
                    ->fresh()
                    ->load([
                        'images',
                        'items.images',
                        'businessProfile.user:id,name,email',
                    ]),
        ]);
    }


    public function adminDestroy(
        int $id
    ): JsonResponse {

        $shop =
            Shop::findOrFail(
                $id
            );


        $shop->delete();


        return response()->json([
            'message' =>
                'Shop and its items deleted by administrator.'
        ]);
    }


    public function adminItemIndex(
        Request $request
    ): JsonResponse {

        $query =
            ShopItem::query()
                ->with([
                    'images',

                    'shop' =>
                        fn ($query) =>
                            $query->with([
                                'businessProfile' =>
                                    fn ($query) =>
                                        $query->with([
                                            'user:id,name,email',
                                            'role:id,name,display_name',
                                        ]),
                            ]),
                ])
                ->withAvg(
                    'reviews',
                    'rating'
                )
                ->withCount(
                    'reviews'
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
                            'item_name',
                            'ilike',
                            "%{$search}%"
                        )
                        ->orWhere(
                            'item_category',
                            'ilike',
                            "%{$search}%"
                        )
                        ->orWhereHas(
                            'shop',
                            function ($shopQuery) use ($search) {

                                $shopQuery->where(
                                    'shop_name',
                                    'ilike',
                                    "%{$search}%"
                                );
                            }
                        );
                }
            );
        }


        if (
            $shopId =
                $request->query(
                    'shop_id'
                )
        ) {

            $query->where(
                'shop_id',
                (int)
                $shopId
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


    public function adminItemShow(
        int $itemId
    ): JsonResponse {

        $item =
            ShopItem::query()
                ->with([
                    'images',

                    'reviews.user:id,name',

                    'shop' =>
                        fn ($query) =>
                            $query
                                ->select('shops.*')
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
                                                'user:id,name,email,phone_number',
                                                'role:id,name,display_name',
                                            ]),
                                ]),
                ])
                ->withAvg(
                    'reviews',
                    'rating'
                )
                ->withCount(
                    'reviews'
                )
                ->findOrFail(
                    $itemId
                );


        return response()->json(
            $item
        );
    }


    /*
    |--------------------------------------------------------------------------
    | ADMIN ITEM CRUD
    |--------------------------------------------------------------------------
    */

    public function adminItems(
        int $shopId
    ): JsonResponse {

        $shop =
            Shop::findOrFail(
                $shopId
            );


        return response()->json(
            $shop
                ->items()
                ->with([
                    'images',
                    'reviews.user:id,name',
                ])
                ->withAvg(
                    'reviews',
                    'rating'
                )
                ->latest()
                ->get()
        );
    }


    public function adminStoreItem(
        Request $request,
        int $shopId
    ): JsonResponse {

        $shop =
            Shop::findOrFail(
                $shopId
            );


        $validated =
            $request->validate(
                $this->itemRules(
                    true
                )
            );


        $item =
            new ShopItem();


        $item->fill(
            collect($validated)
                ->except(
                    'images'
                )
                ->toArray()
        );


        $item->shop_id =
            $shop->id;


        $item->save();


        $this
            ->listingService
            ->storeImages(
                $item,
                $request->file(
                    'images',
                    []
                )
            );


        return response()->json(
            [
                'message' =>
                    'Shop item created by administrator.',

                'item' =>
                    $item->load(
                        'images'
                    ),
            ],
            201
        );
    }


    public function adminUpdateItem(
        Request $request,
        int $shopId,
        int $itemId
    ): JsonResponse {

        $shop =
            Shop::findOrFail(
                $shopId
            );


        $item =
            ShopItem::query()
                ->where(
                    'shop_id',
                    $shop->id
                )
                ->findOrFail(
                    $itemId
                );


        $validated =
            $request->validate(
                $this->itemRules(
                    false
                )
            );


        $item->fill(
            collect($validated)
                ->except(
                    'images'
                )
                ->toArray()
        );


        $item->save();


        if (
            $request->hasFile(
                'images'
            )
        ) {

            $this
                ->listingService
                ->replaceImages(
                    $item,
                    $request->file(
                        'images',
                        []
                    )
                );
        }


        return response()->json([
            'message' =>
                'Shop item updated by administrator.',

            'item' =>
                $item
                    ->fresh()
                    ->load(
                        'images'
                    ),
        ]);
    }


    public function adminDestroyItem(
        int $shopId,
        int $itemId
    ): JsonResponse {

        $item =
            ShopItem::query()
                ->where(
                    'shop_id',
                    $shopId
                )
                ->findOrFail(
                    $itemId
                );


        $item->delete();


        return response()->json([
            'message' =>
                'Shop item deleted by administrator.'
        ]);
    }
}