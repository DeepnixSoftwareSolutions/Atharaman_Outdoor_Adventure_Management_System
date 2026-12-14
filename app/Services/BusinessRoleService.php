<?php

namespace App\Services;

use App\Models\BusinessProfile;
use App\Models\Role;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class BusinessRoleService
{
    public const BUSINESS_ROLES = [
        'guide',
        'accommodation_owner',
        'restaurant_owner',
        'shop_owner',
        'vehicle_owner',
    ];

    /**
     * Return whether the supplied role is a valid provider role.
     */
    public function isBusinessRole(
        string $roleName
    ): bool {

        return in_array(
            $roleName,
            self::BUSINESS_ROLES,
            true
        );
    }

    /**
     * Find a business role by name.
     */
    public function findRole(
        string $roleName
    ): Role {

        abort_unless(
            $this->isBusinessRole(
                $roleName
            ),
            404,
            'Unknown business role.'
        );

        return Role::query()
            ->where(
                'name',
                $roleName
            )
            ->firstOrFail();
    }

    /**
     * Grant one business role to a user and create
     * the corresponding BusinessProfile.
     *
     * Used by:
     *
     * - Role request approval
     * - Direct Admin role assignment
     */
    public function grantRole(
        User $user,
        Role $role,
        array $profileData
    ): BusinessProfile {

        abort_if(
            $user->isAdmin(),
            422,
            'Administrator accounts cannot hold provider roles.'
        );

        abort_unless(
            $this->isBusinessRole(
                $role->name
            ),
            422,
            'Invalid business role.'
        );

        if (
            !$user
                ->hasCompleteBusinessIdentity()
        ) {
            abort(
                422,
                'The user must have complete business identity details before a provider role can be granted.'
            );
        }

        if (
            $user->hasRole(
                $role->name
            )
        ) {
            abort(
                422,
                'The user already has this business role.'
            );
        }

        $existingProfile =
            BusinessProfile::query()
                ->where(
                    'user_id',
                    $user->id
                )
                ->where(
                    'role_id',
                    $role->id
                )
                ->exists();

        if (
            $existingProfile
        ) {
            abort(
                422,
                'A business profile already exists for this user and role.'
            );
        }

        return DB::transaction(
            function () use (
                $user,
                $role,
                $profileData
            ) {

                $profile =
                    BusinessProfile::create([

                        'user_id' =>
                            $user->id,

                        'role_id' =>
                            $role->id,

                        'display_name' =>
                            $profileData[
                                'display_name'
                            ],

                        'business_email' =>
                            $profileData[
                                'business_email'
                            ]
                            ??
                            null,

                        'contact_number' =>
                            $profileData[
                                'contact_number'
                            ]
                            ??
                            null,

                        'whatsapp_number' =>
                            $profileData[
                                'whatsapp_number'
                            ]
                            ??
                            null,

                        'description' =>
                            $profileData[
                                'description'
                            ],

                        'qualifications' =>
                            $profileData[
                                'qualifications'
                            ]
                            ??
                            null,

                        'document_url' =>
                            $profileData[
                                'document_url'
                            ]
                            ??
                            null,

                        'approved_at' =>
                            now(),
                    ]);

                $user
                    ->roles()
                    ->syncWithoutDetaching([
                        $role->id
                    ]);

                return $profile;
            }
        );
    }

    /**
     * Permanently revoke one provider role.
     *
     * Deletes:
     *
     * BusinessProfile
     * → Guide/Accommodations/Restaurants/Shops/Vehicles
     * → ShopItems
     * → related images/reviews
     *
     * Then detaches the role.
     */
    public function revokeRole(
        User $user,
        Role $role
    ): void {

        abort_unless(
            $user->hasRole(
                $role->name
            ),
            422,
            'The user does not currently have this business role.'
        );

        DB::transaction(
            function () use (
                $user,
                $role
            ) {

                $profile =
                    BusinessProfile::query()
                        ->where(
                            'user_id',
                            $user->id
                        )
                        ->where(
                            'role_id',
                            $role->id
                        )
                        ->first();

                if (
                    $profile
                ) {

                    $profile->delete();
                }

                $user
                    ->roles()
                    ->detach(
                        $role->id
                    );
            }
        );
    }

    /**
     * Return the required business-identity fields
     * missing from the user.
     */
    public function missingBusinessIdentityFields(
        User $user
    ): array {

        $required = [

            'name' =>
                $user->name,

            'email' =>
                $user->email,

            'phone_number' =>
                $user->phone_number,

            'nic_passport_number' =>
                $user->nic_passport_number,

            'residential_address' =>
                $user->residential_address,

            'date_of_birth' =>
                $user->date_of_birth,

            'gender' =>
                $user->gender,
        ];

        return collect(
            $required
        )
            ->filter(
                fn ($value) =>
                    blank(
                        $value
                    )
            )
            ->keys()
            ->values()
            ->all();
    }
}