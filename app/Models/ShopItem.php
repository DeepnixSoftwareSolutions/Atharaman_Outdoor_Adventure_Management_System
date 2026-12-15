<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\MorphMany;

class ShopItem extends Model
{
    protected $fillable = [
        'shop_id',

        'item_name',
        'item_category',
        'listing_type',

        'description',

        'rental_price_per_day',
        'retail_price',
        'stock_quantity',
    ];

    protected $casts = [
        'rental_price_per_day' => 'decimal:2',
        'retail_price' => 'decimal:2',
        'stock_quantity' => 'integer',
    ];


    /**
     * Shop that owns this equipment item.
     */
    public function shop(): BelongsTo
    {
        return $this->belongsTo(
            Shop::class
        );
    }

    /**
     * Item images.
     */
    public function images(): MorphMany
    {
        return $this->morphMany(
            Image::class,
            'imageable'
        );
    }

    /**
     * Reviews for this rental equipment item.
     */
    public function reviews(): MorphMany
    {
        return $this->morphMany(
            Review::class,
            'reviewable'
        );
    }

    public function interactions(): MorphMany
    {
        return $this->morphMany(
            UserInteraction::class,
            'interactable'
        );
    }

    protected static function booted(): void
    {
        static::deleting(
            function (ShopItem $item) {

                $item
                    ->images()
                    ->delete();

                $item
                    ->reviews()
                    ->delete();

                $item
                    ->interactions()
                    ->delete();
            }
        );
    }
}