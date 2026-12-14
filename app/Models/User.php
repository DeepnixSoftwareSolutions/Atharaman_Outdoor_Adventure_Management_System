<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasApiTokens, HasFactory, Notifiable;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name', 'email', 'password', 'role', 
        'phone_number', 'nic_passport_number', 'residential_address',
        'date_of_birth', 'gender', 'country'
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'date_of_birth' => 'date',
        ];
    }

    // ========================================================================
    // SYSTEM ACCESS
    // ========================================================================

    /**
     * Determine whether this account is an administrator.
     */
    public function isAdmin(): bool
    {
        return $this->role
            ===
            'admin';
    }

    /**
     * Normal accounts always retain traveller functionality.
     */
    public function isUser(): bool
    {
        return $this->role
            ===
            'user';
    }

    // ========================================================================
    // BUSINESS ROLES
    // ========================================================================

    /**
     * Many-to-many business/service roles.
     */
    public function roles(): BelongsToMany
    {
        return $this
            ->belongsToMany(
                Role::class
            )
            ->withTimestamps();
    }

    /**
     * Check whether this user currently holds a business role.
     */
    public function hasRole(
        string $roleName
    ): bool {

        if (
            $this->relationLoaded(
                'roles'
            )
        ) {

            return $this
                ->roles
                ->contains(
                    'name',
                    $roleName
                );
        }

        return $this
            ->roles()
            ->where(
                'name',
                $roleName
            )
            ->exists();
    }

    /**
     * Check whether the user holds at least one of the given roles.
     */
    public function hasAnyRole(
        array $roleNames
    ): bool {

        if (
            $this->relationLoaded(
                'roles'
            )
        ) {

            return $this
                ->roles
                ->whereIn(
                    'name',
                    $roleNames
                )
                ->isNotEmpty();
        }

        return $this
            ->roles()
            ->whereIn(
                'name',
                $roleNames
            )
            ->exists();
    }

    /**
     * Check whether user has any service-provider capability.
     */
    public function hasBusinessRole(): bool
    {
        return $this->hasAnyRole([
            'guide',
            'accommodation_owner',
            'restaurant_owner',
            'shop_owner',
            'vehicle_owner'
        ]);
    }

    // ========================================================================
    // BUSINESS PROFILES
    // ========================================================================

    /**
     * Business profiles belonging to this account.
     *
     * Maximum expected:
     * 4 — one for each business role.
     */
    public function businessProfiles(): HasMany
    {
        return $this->hasMany(
            BusinessProfile::class
        );
    }

    /**
     * Get one business profile by role name.
     */
    public function businessProfileFor(
        string $roleName
    ): ?BusinessProfile {

        if (
            $this->relationLoaded(
                'businessProfiles'
            )
        ) {

            return $this
                ->businessProfiles
                ->first(
                    fn ($profile) =>
                        $profile->role?->name
                        ===
                        $roleName
                );
        }

        return $this
            ->businessProfiles()
            ->whereHas(
                'role',
                fn ($query) =>
                    $query->where(
                        'name',
                        $roleName
                    )
            )
            ->with('role')
            ->first();
    }

    // ========================================================================
    // ROLE REQUESTS
    // ========================================================================

    /**
     * Business role requests submitted by this account.
     */
    public function roleRequests(): HasMany
    {
        return $this->hasMany(
            RoleRequest::class
        );
    }

    /**
     * Determine whether the user has supplied the identity
     * information required to apply for a business role.
     */
    public function hasCompleteBusinessIdentity(): bool
    {
        return filled($this->name)
            && filled($this->email)
            && filled($this->phone_number)
            && filled($this->nic_passport_number)
            && filled($this->residential_address)
            && filled($this->date_of_birth)
            && filled($this->gender);
    }

    // ========================================================================
    // USER ACTIVITY
    // ========================================================================

    public function reviews(): HasMany
    {
        return $this->hasMany(
            Review::class
        );
    }

    public function interactions(): HasMany
    {
        return $this->hasMany(
            UserInteraction::class
        );
    }

    /**
     * Delete provider portfolios through Eloquent before deleting
     * the User so polymorphic listing resources are cleaned safely.
     */
    protected static function booted(): void
    {
        static::deleting(
            function (User $user) {

                $user
                    ->businessProfiles()
                    ->get()
                    ->each(
                        fn (BusinessProfile $profile) =>
                            $profile->delete()
                    );
            }
        );
    }
}