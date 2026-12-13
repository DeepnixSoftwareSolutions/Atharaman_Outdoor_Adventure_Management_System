<?php

namespace Database\Seeders\Concerns;

use App\Models\BusinessProfile;
use App\Models\Role;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use RuntimeException;

trait SeedsResearchProviders
{
    public const RESEARCH_PROVIDER_DOMAIN = '@catalogue.research.atharaman.test';

    protected function researchBusinessProfile(array $data, string $roleName, string $displayName): BusinessProfile
    {
        $role = Role::query()->where('name', $roleName)->first();

        if (! $role) {
            throw new RuntimeException("Business role '{$roleName}' is missing. Run RoleSeeder first.");
        }

        $slug = Str::slug($data['owner_name'] ?? $displayName);
        $email = "{$slug}.{$roleName}" . self::RESEARCH_PROVIDER_DOMAIN;

        $user = User::updateOrCreate(
            ['email' => $email],
            [
                'name' => $data['owner_name'] ?? $displayName,
                'password' => Hash::make('Research123!'),
                'role' => 'user',
                'email_verified_at' => now(),
            ]
        );

        $user->roles()->syncWithoutDetaching([$role->id]);

        return BusinessProfile::updateOrCreate(
            [
                'user_id' => $user->id,
                'role_id' => $role->id,
            ],
            [
                'display_name' => $displayName,
                'business_email' => $email,
                'contact_number' => $data['contact_number'] ?? null,
                'whatsapp_number' => $data['whatsapp_number'] ?? null,
                'description' => 'Sample provider profile used by the optional local catalogue seeders.',
                'qualifications' => null,
                'document_url' => null,
                'approved_at' => now(),
            ]
        );
    }
}
