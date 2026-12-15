<?php

namespace App\Models;

use Carbon\CarbonPeriod;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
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
        'availability_status',
        'max_group_size',
        'sltda_license_number',
        'certifications',
        'included_services',
    ];

    protected $casts = [
        'languages_spoken' => 'array',
        'certifications' => 'array',
        'included_services' => 'array',
        'daily_rate' => 'decimal:2',
        'experience_years' => 'integer',
        'max_group_size' => 'integer',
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

    public function trips(): HasMany
    {
        return $this->hasMany(GuideTrip::class)->orderByDesc('trip_date');
    }

    public function galleryPhotos(): HasMany
    {
        return $this->hasMany(GuideGalleryPhoto::class)->latest();
    }

    public function bookingRequests(): HasMany
    {
        return $this->hasMany(GuideBookingRequest::class)->latest();
    }

    public function unavailableDates(): HasMany
    {
        return $this->hasMany(GuideUnavailableDate::class)->orderBy('blocked_date');
    }

    /**
     * Return all YYYY-MM-DD dates covered by accepted bookings.
     */
    public function bookedDateStrings(): array
    {
        $dates = [];
        $accepted = $this->bookingRequests()
            ->where('status', 'accepted')
            ->get(['start_date', 'end_date']);

        foreach ($accepted as $booking) {
            if (!$booking->start_date || !$booking->end_date) {
                continue;
            }
            foreach (CarbonPeriod::create($booking->start_date, $booking->end_date) as $day) {
                $dates[] = $day->format('Y-m-d');
            }
        }

        return array_values(array_unique($dates));
    }

    public function blockedDateStrings(): array
    {
        return $this->unavailableDates()
            ->pluck('blocked_date')
            ->map(fn ($d) => \Carbon\Carbon::parse($d)->format('Y-m-d'))
            ->values()
            ->all();
    }

    protected static function booted(): void
    {
        static::deleting(
            function (Guide $guide) {

                $guide
                    ->trips()
                    ->get()
                    ->each(fn (GuideTrip $trip) => $trip->delete());

                $guide
                    ->galleryPhotos()
                    ->get()
                    ->each(fn (GuideGalleryPhoto $photo) => $photo->delete());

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