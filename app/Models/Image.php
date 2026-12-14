<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\MorphTo;
use Illuminate\Support\Facades\Storage;

class Image extends Model
{
    use HasFactory;

    protected $fillable = [
        'imageable_id',
        'imageable_type',
        'image_url',
        'is_primary'
    ];

    protected $casts = [
        'is_primary' => 'boolean',
    ];

    /**
     * Parent entity owning this image.
     */
    public function imageable(): MorphTo
    {
        return $this->morphTo();
    }

    /**
     * Delete the physical image file whenever
     * the Image database record is deleted.
     */
    protected static function booted(): void
    {
        static::deleting(
            function (Image $image) {
                app(\App\Services\ImageStorageService::class)
                    ->delete($image->image_url);
            }
        );
    }
}