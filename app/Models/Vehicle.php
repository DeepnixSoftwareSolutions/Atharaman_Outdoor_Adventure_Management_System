<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\MorphMany;

class Vehicle extends Model
{
    protected $fillable = [
        'business_profile_id',

        'vehicle_make_model',
        'registration_number',

        'rental_type',
        'driver_name',

        'location_label',

        'contact_number',
        'whatsapp_number',

        'vehicle_type',
        'terrain_capability',

        'pricing_model',

        'rate_per_day',
        'rate_per_km',
        'with_driver_rate_per_day',
        'with_driver_rate_per_km',
        'self_drive_rate_per_day',
        'self_drive_rate_per_km',

        'passenger_capacity',
    ];

    protected $casts = [
        'rate_per_day' => 'decimal:2',
        'rate_per_km' => 'decimal:2',
        'with_driver_rate_per_day' => 'decimal:2',
        'with_driver_rate_per_km' => 'decimal:2',
        'self_drive_rate_per_day' => 'decimal:2',
        'self_drive_rate_per_km' => 'decimal:2',
        'passenger_capacity' => 'integer',
    ];


    /**
     * Vehicle-owner business profile that owns this listing.
     */
    public function businessProfile(): BelongsTo
    {
        return $this->belongsTo(
            BusinessProfile::class
        );
    }

    /**
     * Reviews for this Vehicle.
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
     * Vehicle images.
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
            function (Vehicle $vehicle) {

                $vehicle
                    ->images()
                    ->delete();

                $vehicle
                    ->reviews()
                    ->delete();

                $vehicle
                    ->interactions()
                    ->delete();
            }
        );
    }
}