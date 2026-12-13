<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\BusinessProfile;
use App\Services\BusinessRoleService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class VendorSettingsController extends Controller
{
    public function __construct(
        protected BusinessRoleService $businessRoleService
    ) {
    }

    /**
     * Return all BusinessProfiles owned by the current user.
     */
    public function index(
        Request $request
    ): JsonResponse {

        $profiles =
            $request
                ->user()
                ->businessProfiles()
                ->with(
                    'role:id,name,display_name'
                )
                ->orderBy(
                    'created_at'
                )
                ->get();

        return response()->json(
            $profiles
        );
    }

    /**
     * Update the current user's BusinessProfile for one role.
     */
    public function updateProfile(
        Request $request,
        string $roleName
    ): JsonResponse {

        $user =
            $request->user();

        $role =
            $this
                ->businessRoleService
                ->findRole(
                    $roleName
                );

        abort_unless(
            $user->hasRole(
                $roleName
            ),
            403,
            'You do not have this service role.'
        );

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
                ->firstOrFail();

        $validated =
            $request->validate([

                'display_name' => [
                    'sometimes',
                    'required',
                    'string',
                    'max:255',
                ],

                'business_email' => [
                    'sometimes',
                    'nullable',
                    'email',
                    'max:255',
                ],

                'contact_number' => [
                    'sometimes',
                    'nullable',
                    'string',
                    'max:30',
                ],

                'whatsapp_number' => [
                    'sometimes',
                    'nullable',
                    'string',
                    'max:30',
                ],

                'description' => [
                    'sometimes',
                    'required',
                    'string',
                    'max:5000',
                ],

                'qualifications' => [
                    'sometimes',
                    'nullable',
                    'string',
                    'max:5000',
                ],

                'document' => [
                    'sometimes',
                    'nullable',
                    'file',
                    'mimes:pdf,jpg,jpeg,png',
                    'max:5120',
                ],
            ]);

        $updateData =
            collect(
                $validated
            )
                ->except(
                    'document'
                )
                ->toArray();

        if (
            $request->hasFile(
                'document'
            )
        ) {

            $path =
                $request
                    ->file(
                        'document'
                    )
                    ->store(
                        'vendor_documents',
                        'public'
                    );

            $updateData[
                'document_url'
            ] =
                '/storage/'
                .
                $path;
        }

        $profile->update(
            $updateData
        );

        return response()->json([
            'message' =>
                'Business profile updated successfully.',

            'business_profile' =>
                $profile
                    ->fresh()
                    ->load(
                        'role:id,name,display_name'
                    ),
        ]);
    }

    /**
     * Permanently resign from one provider role.
     */
    public function resignRole(
        Request $request,
        string $roleName
    ): JsonResponse {

        $user =
            $request->user();

        $role =
            $this
                ->businessRoleService
                ->findRole(
                    $roleName
                );

        $this
            ->businessRoleService
            ->revokeRole(
                $user,
                $role
            );

        return response()->json([
            'message' =>
                'You have resigned from this service role. The BusinessProfile and all related listings were permanently deleted.'
        ]);
    }
}