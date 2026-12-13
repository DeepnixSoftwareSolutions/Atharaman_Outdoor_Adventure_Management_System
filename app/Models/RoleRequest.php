<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class RoleRequest extends Model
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

        'status', 
        'admin_notes'
    ];

    /**
     * User requesting the role.
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(
            User::class
        );
    }


    /**
     * Business role being requested.
     */
    public function role(): BelongsTo
    {
        return $this->belongsTo(
            Role::class
        );
    }


    /**
     * Convenience helpers.
     */
    public function isPending(): bool
    {
        return $this->status
            ===
            'pending';
    }


    public function isApproved(): bool
    {
        return $this->status
            ===
            'approved';
    }


    public function isDeclined(): bool
    {
        return $this->status
            ===
            'declined';
    }
}