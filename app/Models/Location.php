<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\MorphMany;

class Location extends Model
{
    protected $fillable = [
        'name', 'description', 'province', 'district', 
        'location_type', 'terrain_difficulty', 
        'requires_4x4', 'requires_guide', 'elevation_meters'
    ];

    protected $casts = [
        'requires_4x4' => 'boolean',
        'requires_guide' => 'boolean',
        'elevation_meters' => 'integer',
    ];


    /**
     * Guides explicitly associated with this destination.
     */
    public function guides(): BelongsToMany
    {
        return $this->belongsToMany(
            Guide::class,
            'guide_location'
        );
    }

    /**
     * Reviews submitted for this location.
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
     * Location gallery images.
     */
    public function images(): MorphMany
    {
        return $this->morphMany(
            Image::class,
            'imageable'
        );
    }

    /**
     * Clean polymorphic records before deleting a Location.
     */
    protected static function booted(): void
    {
        static::deleting(
            function (Location $location) {

                $location
                    ->images()
                    ->delete();

                $location
                    ->reviews()
                    ->delete();

                $location
                    ->interactions()
                    ->delete();

                /*
                 * guide_location also has database-level cascade
                 * constraints, but explicitly detaching keeps an
                 * Eloquent deletion clean and predictable.
                 */
                $location
                    ->guides()
                    ->detach();
            }
        );
    }
}