<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\MorphMany;

class Guide extends Model
{
    protected $fillable = [
        'business_profile_id',
        
        'location_label',

        'contact_number',
        'whatsapp_number',

        'bio',
        'specialty',

        'languages_spoken',

        'daily_rate',
        'experience_years',
    ];

    protected $casts = [
        'languages_spoken' => 'array',
        'daily_rate' => 'decimal:2',
        'experience_years' => 'integer',
    ];

    /**
     * Guide business profile that owns this listing.
     */
    public function businessProfile(): BelongsTo
    {
        return $this->belongsTo(
            BusinessProfile::class
        );
    }

    /**
     * Locations explicitly served by this guide.
     */
    public function locations(): BelongsToMany
    {
        return $this->belongsToMany(
            Location::class,
            'guide_location'
        );
    }

    /**
     * Reviews written about this Guide listing.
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
     * Guide listing images.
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
            function (Guide $guide) {

                $guide
                    ->images()
                    ->delete();

                $guide
                    ->reviews()
                    ->delete();

                $guide
                    ->interactions()
                    ->delete();

                $guide
                    ->locations()
                    ->detach();
            }
        );
    }
}