<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Storage;

class GuideGalleryPhoto extends Model
{
    protected $fillable = [
        'guide_id',
        'image_url',
        'caption',
        'location_name',
    ];

    public function guide(): BelongsTo
    {
        return $this->belongsTo(Guide::class);
    }

    protected static function booted(): void
    {
        static::deleting(function (GuideGalleryPhoto $photo) {
            $url = trim((string) $photo->image_url);
            if ($url === '' || str_starts_with($url, 'http://') || str_starts_with($url, 'https://')) {
                return;
            }
            $path = ltrim(str_replace('/storage/', '', $url), '/');
            if ($path !== '' && Storage::disk('public')->exists($path)) {
                Storage::disk('public')->delete($path);
            }
        });
    }
}
