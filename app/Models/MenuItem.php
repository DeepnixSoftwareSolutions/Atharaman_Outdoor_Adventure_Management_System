<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\MorphMany;

class MenuItem extends Model
{
    protected $fillable = [
        'restaurant_id',
        'item_name',
        'category',
        'description',
        'price',
        'is_vegetarian',
        'is_available',
    ];

    protected $casts = [
        'price' => 'decimal:2',
        'is_vegetarian' => 'boolean',
        'is_available' => 'boolean',
    ];

    public function restaurant(): BelongsTo
    {
        return $this->belongsTo(Restaurant::class);
    }

    public function images(): MorphMany
    {
        return $this->morphMany(Image::class, 'imageable');
    }

    protected static function booted(): void
    {
        static::deleting(function (MenuItem $item) {
            $item->images()->get()->each(fn (Image $image) => $image->delete());
        });
    }
}
