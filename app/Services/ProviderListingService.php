<?php

namespace App\Services;

use App\Models\BusinessProfile;
use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;

class ProviderListingService
{
    /**
     * Resolve one BusinessProfile belonging to the current user.
     */
    public function profileForUser(
        User $user,
        string $roleName
    ): BusinessProfile {

        abort_unless(
            $user->hasRole($roleName),
            403,
            'You do not have the required business role.'
        );

        $profile =
            $user->businessProfileFor(
                $roleName
            );

        abort_unless(
            $profile,
            403,
            'The required business profile could not be found.'
        );

        return $profile;
    }

    /**
     * Resolve a BusinessProfile selected by an administrator
     * and make sure it represents the expected business role.
     */
    public function profileForAdmin(
        int $businessProfileId,
        string $roleName
    ): BusinessProfile {

        $profile =
            BusinessProfile::query()
                ->with([
                    'role:id,name,display_name',
                    'user:id,name,email'
                ])
                ->findOrFail(
                    $businessProfileId
                );

        abort_unless(
            $profile->role
            &&
            $profile->role->name
                ===
                $roleName,
            422,
            "The selected business profile is not a {$roleName} profile."
        );

        return $profile;
    }

    /**
     * Ensure a listing belongs to the current user's
     * BusinessProfile.
     */
    public function authorizeListingOwner(
        User $user,
        Model $listing
    ): void {

        $listing->loadMissing(
            'businessProfile'
        );

        abort_unless(
            $listing->businessProfile
            &&
            $listing
                ->businessProfile
                ->user_id
                ===
                $user->id,
            403,
            'You do not own this listing.'
        );
    }

    /**
     * Apply a PostGIS geography Point.
     */
    public function setCoordinates(
        Model $model,
        float $latitude,
        float $longitude
    ): void {

        $lat =
            (float)
            $latitude;

        $lng =
            (float)
            $longitude;

        $model->coordinates =
            DB::raw(
                "ST_SetSRID(ST_MakePoint({$lng}, {$lat}), 4326)::geography"
            );
    }

    /**
     * Store one image.
     */
    public function storeSingleImage(
        Model $model,
        UploadedFile $file
    ): void {

        $imageUrl =
            app(ImageStorageService::class)
                ->store(
                    $file,
                    'vendor_images'
                );

        $model
            ->images()
            ->create([
                'image_url' =>
                    $imageUrl,

                'is_primary' =>
                    true,
            ]);
    }

    /**
     * Replace all images with one image.
     */
    public function replaceSingleImage(
        Model $model,
        UploadedFile $file
    ): void {

        $model
            ->images()
            ->get()
            ->each(
                fn ($image) =>
                    $image->delete()
            );

        $this->storeSingleImage(
            $model,
            $file
        );
    }

    /**
     * Store an image collection.
     */
    public function storeImages(
        Model $model,
        array $files
    ): void {

        foreach (
            $files
            as
            $index => $file
        ) {

            $imageUrl =
                app(ImageStorageService::class)
                    ->store(
                        $file,
                        'vendor_images'
                    );

            $model
                ->images()
                ->create([
                    'image_url' =>
                        $imageUrl,

                    'is_primary' =>
                        $index === 0,
                ]);
        }
    }

    /**
     * Replace the complete image collection.
     */
    public function replaceImages(
        Model $model,
        array $files
    ): void {

        $model
            ->images()
            ->get()
            ->each(
                fn ($image) =>
                    $image->delete()
            );

        $this->storeImages(
            $model,
            $files
        );
    }
}