<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;


class BusinessProfile extends Model
{
    protected $fillable = [
        'user_id',
        'role_id',

        'display_name',

        'business_email',
        'contact_number',
        'whatsapp_number',

        'description',
        'qualifications',
        'document_url',

        'approved_at',
    ];

    protected function casts(): array
    {
        return [
            'approved_at' => 'datetime',
        ];
    }


    /**
     * Account that owns this business role.
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Business/service role represented by this profile.
     */
    public function role(): BelongsTo
    {
        return $this->belongsTo(Role::class);
    }

    /**
     * Guide listing.
     *
     * Only one guide listing is allowed per Guide BusinessProfile.
     */
    public function guide(): HasOne
    {
        return $this->hasOne(Guide::class);
    }

    /**
     * Accommodation listings.
     */
    public function accommodations(): HasMany
    {
        return $this->hasMany(Accommodation::class);
    }

    /**
     * Restaurant & Cafe listings.
     */
    public function restaurants(): HasMany
    {
        return $this->hasMany(Restaurant::class);
    }

    /**
     * Shop listings.
     */
    public function shops(): HasMany
    {
        return $this->hasMany(Shop::class);
    }

    /**
     * Vehicle listings.
     */
    public function vehicles(): HasMany
    {
        return $this->hasMany(Vehicle::class);
    }

    /**
     * Convenience helper.
     */
    public function isRole(
        string $roleName
    ): bool {

        if (
            $this->relationLoaded(
                'role'
            )
        ) {

            return $this->role?->name
                ===
                $roleName;
        }

        return $this
            ->role()
            ->where(
                'name',
                $roleName
            )
            ->exists();
    }

    protected static function booted(): void
    {
        static::deleting(
            function (BusinessProfile $profile) {

                /*
                * Guide
                */
                if (
                    $profile->guide
                ) {

                    $profile
                        ->guide
                        ->delete();
                }


                /*
                * Accommodations
                */
                $profile
                    ->accommodations()
                    ->get()
                    ->each(
                        fn (Accommodation $accommodation) =>
                            $accommodation->delete()
                    );


                /*
                * Restaurants & Cafes
                */
                $profile
                    ->restaurants()
                    ->get()
                    ->each(
                        fn (Restaurant $restaurant) =>
                            $restaurant->delete()
                    );


                /*
                * Shops
                */
                $profile
                    ->shops()
                    ->get()
                    ->each(
                        fn (Shop $shop) =>
                            $shop->delete()
                    );


                /*
                * Vehicles
                */
                $profile
                    ->vehicles()
                    ->get()
                    ->each(
                        fn (Vehicle $vehicle) =>
                            $vehicle->delete()
                    );
            }
        );
    }
}