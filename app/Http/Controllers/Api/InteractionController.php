<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;

use App\Models\Guide;
use App\Models\Accommodation;
use App\Models\Restaurant;
use App\Models\Location;
use App\Models\Shop;
use App\Models\ShopItem;
use App\Models\UserInteraction;
use App\Models\Vehicle;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;


class InteractionController extends Controller
{
    /*
    |--------------------------------------------------------------------------
    | STATUS
    |--------------------------------------------------------------------------
    */

    public function status(
        Request $request,
        string $entityType,
        int $id
    ): JsonResponse {

        $this->ensureTraveller(
            $request
        );


        $entity =
            $this->resolveEntity(
                $entityType,
                $id
            );


        $bookmarked =
            UserInteraction::query()

                ->where(
                    'user_id',
                    $request->user()->id
                )

                ->where(
                    'interactable_type',
                    $entity::class
                )

                ->where(
                    'interactable_id',
                    $entity->getKey()
                )

                ->where(
                    'interaction_type',
                    'bookmarked'
                )

                ->exists();


        return response()->json([
            'bookmarked' =>
                $bookmarked,
        ]);
    }


    /*
    |--------------------------------------------------------------------------
    | BOOKMARK
    |--------------------------------------------------------------------------
    */

    public function bookmark(
        Request $request,
        string $entityType,
        int $id
    ): JsonResponse {

        $this->ensureTraveller(
            $request
        );


        $entity =
            $this->resolveEntity(
                $entityType,
                $id
            );


        UserInteraction::firstOrCreate([

            'user_id' =>
                $request->user()->id,

            'interactable_id' =>
                $entity->getKey(),

            'interactable_type' =>
                $entity::class,

            'interaction_type' =>
                'bookmarked',
        ]);


        return response()->json([
            'bookmarked' =>
                true,
        ]);
    }


    /*
    |--------------------------------------------------------------------------
    | REMOVE BOOKMARK
    |--------------------------------------------------------------------------
    */

    public function unbookmark(
        Request $request,
        string $entityType,
        int $id
    ): JsonResponse {

        $this->ensureTraveller(
            $request
        );


        $entity =
            $this->resolveEntity(
                $entityType,
                $id
            );


        UserInteraction::query()

            ->where(
                'user_id',
                $request->user()->id
            )

            ->where(
                'interactable_type',
                $entity::class
            )

            ->where(
                'interactable_id',
                $entity->getKey()
            )

            ->where(
                'interaction_type',
                'bookmarked'
            )

            ->delete();


        return response()->json([
            'bookmarked' =>
                false,
        ]);
    }


    /*
    |--------------------------------------------------------------------------
    | BOOKMARKED LISTINGS
    |--------------------------------------------------------------------------
    */

    public function bookmarks(
        Request $request
    ): JsonResponse {

        $this->ensureTraveller(
            $request
        );

        $bookmarks =
            UserInteraction::query()
                ->where(
                    'user_id',
                    $request->user()->id
                )
                ->where(
                    'interaction_type',
                    'bookmarked'
                )
                ->latest()
                ->get();

        $typeMap = [
            Location::class => 'location',
            Guide::class => 'guide',
            Accommodation::class => 'accommodation',
            Restaurant::class => 'restaurant',
            Vehicle::class => 'vehicle',
            Shop::class => 'shop',
            ShopItem::class => 'shop_item',
        ];

        $items = [];

        foreach ($bookmarks as $bookmark) {

            $class =
                $bookmark->interactable_type;

            if (
                !isset(
                    $typeMap[$class]
                )
                ||
                !class_exists(
                    $class
                )
            ) {
                continue;
            }

            $query =
                $class::query()
                    ->with([
                        'images' =>
                            fn ($imageQuery) =>
                                $imageQuery
                                    ->orderByDesc(
                                        'is_primary'
                                    )
                                    ->orderBy(
                                        'id'
                                    )
                                    ->limit(
                                        1
                                    ),
                    ])
                    ->withAvg(
                        'reviews',
                        'rating'
                    );

            if (
                in_array(
                    $class,
                    [
                        Guide::class,
                        Accommodation::class,
                        Restaurant::class,
                        Vehicle::class,
                        Shop::class,
                    ],
                    true
                )
            ) {
                $query->with(
                    'businessProfile:id,role_id,display_name'
                );
            }

            if (
                $class === ShopItem::class
            ) {
                $query->with(
                    'shop:id,shop_name,address'
                );
            }

            $entity =
                $query->find(
                    $bookmark->interactable_id
                );

            if (
                !$entity
            ) {
                continue;
            }

            $items[] = [
                'bookmark_id' =>
                    $bookmark->id,

                'entity_type' =>
                    $typeMap[$class],

                'entity' =>
                    $entity,

                'bookmarked_at' =>
                    $bookmark->created_at,
            ];
        }

        return response()->json([
            'items' =>
                $items,
        ]);
    }


    /*
    |--------------------------------------------------------------------------
    | CONTACT INTERACTION
    |--------------------------------------------------------------------------
    |
    | Important:
    |
    | The actual contact value is not returned by the public catalog API.
    | It is only returned here after the authenticated traveller performs
    | an explicit interaction.
    |
    */

    public function revealContact(
        Request $request,
        string $entityType,
        int $id,
        string $contactType
    ): JsonResponse {

        $this->ensureTraveller(
            $request
        );


        $entity =
            $this->resolveEntity(
                $entityType,
                $id
            );


        $supportedContacts =
            $this->supportedContacts(
                $entityType
            );


        abort_unless(
            in_array(
                $contactType,
                $supportedContacts,
                true
            ),
            422,
            'This contact option is not supported for this listing type.'
        );


        $contact =
            $this->contactValue(
                $entityType,
                $entity,
                $contactType
            );


        abort_if(
            blank(
                $contact
            ),
            404,
            'This contact option is not available.'
        );


        $interactionType =
            match (
                $contactType
            ) {

                'phone' =>
                    'phone_revealed',

                'whatsapp' =>
                    'whatsapp_clicked',

                'email' =>
                    'email_clicked',
            };


        UserInteraction::firstOrCreate([

            'user_id' =>
                $request->user()->id,

            'interactable_id' =>
                $entity->getKey(),

            'interactable_type' =>
                $entity::class,

            'interaction_type' =>
                $interactionType,
        ]);


        return response()->json([

            'contact_type' =>
                $contactType,

            'value' =>
                $contact,

            'url' =>
                $this->contactUrl(
                    $contactType,
                    $contact
                ),
        ]);
    }


    /*
    |--------------------------------------------------------------------------
    | AUTHORIZATION
    |--------------------------------------------------------------------------
    */

    private function ensureTraveller(
        Request $request
    ): void {

        abort_unless(
            $request->user()?->isUser(),
            403,
            'Only traveller accounts can record listing interactions.'
        );
    }


    /*
    |--------------------------------------------------------------------------
    | ENTITY RESOLUTION
    |--------------------------------------------------------------------------
    */

    private function resolveEntity(
        string $entityType,
        int $id
    ): Model {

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

                'shop' =>
                    Shop::class,

                'shop_item' =>
                    ShopItem::class,

                default =>
                    abort(
                        404,
                        'Unsupported listing type.'
                    ),
            };


        return $modelClass::findOrFail(
            $id
        );
    }


    /*
    |--------------------------------------------------------------------------
    | SUPPORTED CONTACT TYPES
    |--------------------------------------------------------------------------
    */

    private function supportedContacts(
        string $entityType
    ): array {

        return match (
            $entityType
        ) {

            'guide',
            'accommodation',
            'restaurant' => [
                'phone',
                'whatsapp',
                'email',
            ],

            'vehicle',
            'shop',
            'shop_item' => [
                'phone',
                'whatsapp',
            ],

            'location' =>
                [],

            default =>
                [],
        };
    }


    /*
    |--------------------------------------------------------------------------
    | CONTACT LOOKUP
    |--------------------------------------------------------------------------
    */

    private function contactValue(
        string $entityType,
        Model $entity,
        string $contactType
    ): ?string {

        return match (
            $entityType
        ) {

            'guide' =>
                $this->guideContact(
                    $entity,
                    $contactType
                ),

            'accommodation',
            'restaurant' =>
                match (
                    $contactType
                ) {

                    'phone' =>
                        $entity->contact_number,

                    'whatsapp' =>
                        $entity->whatsapp_number,

                    'email' =>
                        $entity->email,
                },

            'vehicle',
            'shop' =>
                match (
                    $contactType
                ) {

                    'phone' =>
                        $entity->contact_number,

                    'whatsapp' =>
                        $entity->whatsapp_number,
                },

            'shop_item' =>
                $this->shopItemContact(
                    $entity,
                    $contactType
                ),

            default =>
                null,
        };
    }


    /*
    |--------------------------------------------------------------------------
    | GUIDE CONTACT
    |--------------------------------------------------------------------------
    */

    private function guideContact(
        Guide $guide,
        string $contactType
    ): ?string {

        $guide->loadMissing(
            'businessProfile:id,business_email,contact_number,whatsapp_number'
        );


        return match (
            $contactType
        ) {

            'phone' =>
                $guide->contact_number
                ??
                $guide->businessProfile?->contact_number,

            'whatsapp' =>
                $guide->whatsapp_number
                ??
                $guide->businessProfile?->whatsapp_number,

            'email' =>
                $guide->businessProfile?->business_email,
        };
    }


    /*
    |--------------------------------------------------------------------------
    | SHOP ITEM CONTACT
    |--------------------------------------------------------------------------
    |
    | Contact data comes from the parent Shop, but the interaction remains
    | attached to the ShopItem.
    |
    */

    private function shopItemContact(
        ShopItem $item,
        string $contactType
    ): ?string {

        $item->loadMissing(
            'shop:id,contact_number,whatsapp_number'
        );


        return match (
            $contactType
        ) {

            'phone' =>
                $item->shop?->contact_number,

            'whatsapp' =>
                $item->shop?->whatsapp_number,
        };
    }


    /*
    |--------------------------------------------------------------------------
    | CONTACT URL
    |--------------------------------------------------------------------------
    */

    private function contactUrl(
        string $contactType,
        string $value
    ): string {

        return match (
            $contactType
        ) {

            'phone' =>
                'tel:'
                .
                $value,

            'email' =>
                'mailto:'
                .
                $value,

            'whatsapp' =>
                'https://wa.me/'
                .
                preg_replace(
                    '/\D+/',
                    '',
                    $value
                ),
        };
    }
}