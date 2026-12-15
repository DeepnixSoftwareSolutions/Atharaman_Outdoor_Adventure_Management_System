<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\MorphMany;

class GuideTrip extends Model
{
    protected $fillable = [
        'guide_id',
        'location_id',
        'title',
        'trip_date',
        'duration_days',
        'group_size',
        'highlights',
    ];

    protected $casts = [
        'trip_date' => 'date:Y-m-d',
        'duration_days' => 'integer',
        'group_size' => 'integer',
    ];

    public function guide(): BelongsTo
    {
        return $this->belongsTo(Guide::class);
    }

    public function location(): BelongsTo
    {
        return $this->belongsTo(Location::class);
    }

    public function images(): MorphMany
    {
        return $this->morphMany(Image::class, 'imageable');
    }

    protected static function booted(): void
    {
        static::deleting(function (GuideTrip $trip) {
            $trip->images()->get()->each(fn (Image $img) => $img->delete());
        });
    }
}
