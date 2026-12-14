<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\MorphTo;

class Review extends Model
{
    protected $fillable = [
        'user_id',

        'reviewable_id',
        'reviewable_type',

        'rating',
        'comment',
    ];

    protected $casts = [

        'rating' =>
            'integer',
    ];

    /**
     * User who submitted the review.
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(
            User::class
        );
    }

    /**
     * Reviewable listing.
     *
     * Allowed final targets:
     *
     * Location
     * Accommodation
     * Guide
     * Vehicle
     * ShopItem
     */
    public function reviewable(): MorphTo
    {
        return $this->morphTo();
    }
}