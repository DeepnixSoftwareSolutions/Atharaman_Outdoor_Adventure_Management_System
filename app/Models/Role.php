<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;


class Role extends Model
{
    protected $fillable = [
        'name',
        'display_name'
    ];


    /**
     * Users currently holding this business role.
     */
    public function users(): BelongsToMany
    {
        return $this->belongsToMany(User::class)->withTimestamps();
    }


    /**
     * Business profiles created for this role.
     */
    public function businessProfiles(): HasMany
    {
        return $this->hasMany(BusinessProfile::class);
    }


    /**
     * Requests made for this role.
     */
    public function roleRequests(): HasMany
    {
        return $this->hasMany(RoleRequest::class);
    }
}