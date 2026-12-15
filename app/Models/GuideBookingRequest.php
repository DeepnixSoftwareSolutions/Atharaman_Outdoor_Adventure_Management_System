<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class GuideBookingRequest extends Model
{
    protected $fillable = [
        'guide_id',
        'user_id',
        'location_id',
        'start_date',
        'end_date',
        'group_size',
        'traveler_name',
        'traveler_phone',
        'traveler_whatsapp',
        'notes',
        'status',
        'guide_response_note',
        'responded_at',
    ];

    protected $casts = [
        'start_date' => 'date:Y-m-d',
        'end_date' => 'date:Y-m-d',
        'group_size' => 'integer',
        'responded_at' => 'datetime',
    ];

    public function guide(): BelongsTo
    {
        return $this->belongsTo(Guide::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function location(): BelongsTo
    {
        return $this->belongsTo(Location::class);
    }
}
