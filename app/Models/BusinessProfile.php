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
     * Hotel listings.
     */
    public function hotels(): HasMany
    {
        return $this->hasMany(Hotel::class);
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
                * Hotels
                */
                $profile
                    ->hotels()
                    ->get()
                    ->each(
                        fn (Hotel $hotel) =>
                            $hotel->delete()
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