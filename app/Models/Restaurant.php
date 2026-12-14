<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\MorphMany;

class Restaurant extends Model
{
    protected $fillable = [
        'business_profile_id',

        'restaurant_name',
        'description',
        'address',

        'contact_number',
        'whatsapp_number',
        'email',

        'restaurant_type',
        'cuisine',

        'budget_tier',
        'avg_price_per_person',

        'opening_time',
        'closing_time',

        'offers_takeaway',
        'is_vegetarian_friendly',
        'is_wheelchair_accessible',
    ];

    protected $casts = [
        'avg_price_per_person' => 'decimal:2',
        'offers_takeaway' => 'boolean',
        'is_vegetarian_friendly' => 'boolean',
        'is_wheelchair_accessible' => 'boolean',
    ];


    /**
     * Restaurant business profile that owns this listing.
     */
    public function businessProfile(): BelongsTo
    {
        return $this->belongsTo(
            BusinessProfile::class
        );
    }

    /**
     * Reviews for this Restaurant.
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

    /**
     * Restaurant images.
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
            function (Restaurant $restaurant) {

                $restaurant
                    ->images()
                    ->delete();

                $restaurant
                    ->reviews()
                    ->delete();

                $restaurant
                    ->interactions()
                    ->delete();
            }
        );
    }
}