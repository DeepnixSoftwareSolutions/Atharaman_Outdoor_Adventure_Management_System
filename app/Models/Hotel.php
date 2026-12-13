<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\MorphMany;

class Hotel extends Model
{
    protected $fillable = [
        'business_profile_id',

        'hotel_name',
        'description',
        'address',

        'contact_number',
        'whatsapp_number',
        'email',

        'budget_tier',
        'pricing_model',

        'base_price',
        'max_total_capacity',

        'is_wheelchair_accessible',
    ];

    protected $casts = [
        'base_price' => 'decimal:2',
        'max_total_capacity' => 'integer',
        'is_wheelchair_accessible' => 'boolean',
    ];


    /**
     * Hotel business profile that owns this listing.
     */
    public function businessProfile(): BelongsTo
    {
        return $this->belongsTo(
            BusinessProfile::class
        );
    }

    /**
     * Reviews for this Hotel.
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
     * Hotel images.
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
            function (Hotel $hotel) {

                $hotel
                    ->images()
                    ->delete();

                $hotel
                    ->reviews()
                    ->delete();

                $hotel
                    ->interactions()
                    ->delete();
            }
        );
    }
}