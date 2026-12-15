<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class GuideUnavailableDate extends Model
{
    protected $fillable = [
        'guide_id',
        'blocked_date',
        'reason',
    ];

    protected $casts = [
        'blocked_date' => 'date:Y-m-d',
    ];

    public function guide(): BelongsTo
    {
        return $this->belongsTo(Guide::class);
    }
}
