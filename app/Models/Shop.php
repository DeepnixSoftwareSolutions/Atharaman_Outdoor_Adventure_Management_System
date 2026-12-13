<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\MorphMany;

class Shop extends Model
{
    protected $fillable = [
        'business_profile_id',

        'shop_name',
        'address',

        'contact_number',
        'whatsapp_number',
    ];


    /**
     * Shop business profile that owns this listing.
     */
    public function businessProfile(): BelongsTo
    {
        return $this->belongsTo(
            BusinessProfile::class
        );
    }

    /**
     * Equipment/items available from this shop.
     */
    public function items(): HasMany
    {
        return $this->hasMany(
            ShopItem::class
        );
    }

    /**
     * Shop storefront/logo images.
     */
    public function images(): MorphMany
    {
        return $this->morphMany(
            Image::class,
            'imageable'
        );
    }

    protected static function booted(): void
    {
        static::deleting(
            function (Shop $shop) {

                /*
                * Delete items through Eloquent so their own
                * deleting events execute.
                */
                $shop
                    ->items()
                    ->get()
                    ->each(
                        fn (ShopItem $item) =>
                            $item->delete()
                    );

                $shop
                    ->images()
                    ->delete();
            }
        );
    }
}