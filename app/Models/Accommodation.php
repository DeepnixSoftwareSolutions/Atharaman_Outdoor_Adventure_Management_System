<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\MorphMany;

class Accommodation extends Model
{
    protected $fillable = [
        'business_profile_id',

        'accommodation_name',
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
     * Accommodation business profile that owns this listing.
     */
    public function businessProfile(): BelongsTo
    {
        return $this->belongsTo(
            BusinessProfile::class
        );
    }

    /**
     * Reviews for this Accommodation.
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
     * Accommodation images.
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
            function (Accommodation $accommodation) {

                $accommodation
                    ->images()
                    ->delete();

                $accommodation
                    ->reviews()
                    ->delete();

                $accommodation
                    ->interactions()
                    ->delete();
            }
        );
    }
}