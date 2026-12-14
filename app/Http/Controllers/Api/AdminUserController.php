<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\BusinessProfile;
use App\Models\RoleRequest;
use App\Models\User;
use App\Services\BusinessRoleService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;

class AdminUserController extends Controller
{
    public function __construct(
        protected BusinessRoleService $businessRoleService
    ) {
    }

    /**
     * List all users.
     */
    public function index(
        Request $request
    ): JsonResponse {

        $query =
            User::query()
                ->with([
                    'roles:id,name,display_name',

                    'businessProfiles' =>
                        fn ($query) =>
                            $query
                                ->with(
                                    'role:id,name,display_name'
                                ),
                ]);

        if (
            $search =
                trim(
                    (string)
                    $request->query(
                        'search'
                    )
                )
        ) {

            $query->where(
                function ($inner) use ($search) {

                    $inner
                        ->where(
                            'name',
                            'ilike',
                            "%{$search}%"
                        )

                        ->orWhere(
                            'email',
                            'ilike',
                            "%{$search}%"
                        )

                        ->orWhere(
                            'phone_number',
                            'ilike',
                            "%{$search}%"
                        )

                        ->orWhere(
                            'nic_passport_number',
                            'ilike',
                            "%{$search}%"
                        )

                        ->orWhere(
                            'country',
                            'ilike',
                            "%{$search}%"
                        );
                }
            );
        }

        if (
            $systemRole =
                $request->query(
                    'system_role'
                )
        ) {

            if (
                in_array(
                    $systemRole,
                    [
                        'user',
                        'admin'
                    ],
                    true
                )
            ) {

                $query->where(
                    'role',
                    $systemRole
                );
            }
        }

        if (
            $businessRole =
                $request->query(
                    'business_role'
                )
        ) {

            $query->whereHas(
                'roles',
                fn ($roleQuery) =>
                    $roleQuery->where(
                        'name',
                        $businessRole
                    )
            );
        }

        return response()->json(

            $query
                ->latest()
                ->paginate(
                    min(
                        max(
                            (int)
                            $request->query(
                                'per_page',
                                15
                            ),
                            1
                        ),
                        100
                    )
                )
        );
    }

    /**
     * Show one user with all provider information.
     */
    public function show(
        User $user
    ): JsonResponse {

        $user->load([

            'roles:id,name,display_name',

            'businessProfiles' =>
                fn ($query) =>
                    $query
                        ->with([
                            'role:id,name,display_name',

                            'guide.images',

                            'accommodations.images',

                            'restaurants.images',

                            'shops' =>
                                fn ($shopQuery) =>
                                    $shopQuery
                                        ->with([
                                            'images',
                                            'items.images'
                                        ]),

                            'vehicles.images',
                        ]),

            'roleRequests' =>
                fn ($query) =>
                    $query
                        ->with(
                            'role:id,name,display_name'
                        )
                        ->latest(),
        ]);

        return response()->json([
            'user' =>
                $user,

            'business_identity_complete' =>
                $user
                    ->hasCompleteBusinessIdentity(),

            'missing_business_identity_fields' =>
                $this
                    ->businessRoleService
                    ->missingBusinessIdentityFields(
                        $user
                    ),
        ]);
    }

    /**
     * Admin creates a completely new user.
     *
     * This supports the offline-provider use case.
     */
    public function store(
        Request $request
    ): JsonResponse {

        $validated =
            $request->validate([

                'name' => [
                    'required',
                    'string',
                    'max:255',
                ],

                'email' => [
                    'required',
                    'email',
                    'max:255',
                    'unique:users,email',
                ],

                'password' => [
                    'required',
                    'string',
                    'min:8',
                    'confirmed',
                ],

                'phone_number' => [
                    'nullable',
                    'string',
                    'max:30',
                ],

                'nic_passport_number' => [
                    'nullable',
                    'string',
                    'max:100',
                    'unique:users,nic_passport_number',
                ],

                'residential_address' => [
                    'nullable',
                    'string',
                    'max:1000',
                ],

                'date_of_birth' => [
                    'nullable',
                    'date',
                    'before:-18 years',
                ],

                'gender' => [
                    'nullable',
                    'in:male,female,other,prefer_not_to_say',
                ],

                'country' => [
                    'nullable',
                    'string',
                    'max:255',
                ],

            ]);

        $user =
            User::create([

                ...$validated,

                'password' =>
                    Hash::make(
                        $validated[
                            'password'
                        ]
                    ),

                'role' =>
                    'user',

                'email_verified_at' =>
                    now(),
            ]);

        return response()->json(
            [
                'message' =>
                    'User created successfully.',

                'user' =>
                    $user,
            ],
            201
        );
    }

    /**
     * Admin updates an existing user.
     */
    public function update(
        Request $request,
        User $user
    ): JsonResponse {

        abort_if(
            $user->isAdmin()
            &&
            $request
                ->user()
                ->id
            !==
            $user->id,
            403,
            'Another administrator account cannot be edited from this operation.'
        );

        $validated =
            $request->validate([

                'name' => [
                    'sometimes',
                    'required',
                    'string',
                    'max:255',
                ],

                'email' => [
                    'sometimes',
                    'required',
                    'email',
                    'max:255',

                    Rule::unique(
                        'users',
                        'email'
                    )->ignore(
                        $user->id
                    ),
                ],

                'phone_number' => [
                    'sometimes',
                    'nullable',
                    'string',
                    'max:30',
                ],

                'nic_passport_number' => [
                    'sometimes',
                    'nullable',
                    'string',
                    'max:100',

                    Rule::unique(
                        'users',
                        'nic_passport_number'
                    )->ignore(
                        $user->id
                    ),
                ],

                'residential_address' => [
                    'sometimes',
                    'nullable',
                    'string',
                    'max:1000',
                ],

                'date_of_birth' => [
                    'sometimes',
                    'nullable',
                    'date',
                    'before:-18 years',
                ],

                'gender' => [
                    'sometimes',
                    'nullable',
                    'in:male,female,other,prefer_not_to_say',
                ],

                'country' => [
                    'sometimes',
                    'nullable',
                    'string',
                    'max:255',
                ],

            ]);

        $user->update(
            $validated
        );

        return response()->json([
            'message' =>
                'User updated successfully.',

            'user' =>
                $user->fresh(),
        ]);
    }

    /**
     * Delete an entire normal user account.
     */
    public function destroy(
        Request $request,
        User $user
    ): JsonResponse {

        abort_if(
            $user->isAdmin(),
            422,
            'Administrator accounts cannot be deleted through this endpoint.'
        );

        $user->delete();

        return response()->json([
            'message' =>
                'User and all associated provider data were deleted successfully.'
        ]);
    }

    /**
     * Directly grant a business role to an existing user.
     *
     * Admin may also provide missing personal identity details
     * in the same request.
     */
    public function grantBusinessRole(
        Request $request,
        User $user
    ): JsonResponse {

        abort_if(
            $user->isAdmin(),
            422,
            'Administrator accounts cannot be granted business roles.'
        );

        $validated =
            $request->validate([

                'role' => [
                    'required',
                    'string',
                    'in:guide,accommodation_owner,restaurant_owner,shop_owner,vehicle_owner',
                ],

                // ------------------------------------------------------------
                // OPTIONAL USER IDENTITY UPDATES
                // ------------------------------------------------------------
                'user.name' => [
                    'sometimes',
                    'required',
                    'string',
                    'max:255',
                ],

                'user.email' => [
                    'sometimes',
                    'required',
                    'email',
                    'max:255',

                    Rule::unique(
                        'users',
                        'email'
                    )->ignore(
                        $user->id
                    ),
                ],

                'user.phone_number' => [
                    'sometimes',
                    'nullable',
                    'string',
                    'max:30',
                ],

                'user.nic_passport_number' => [
                    'sometimes',
                    'nullable',
                    'string',
                    'max:100',

                    Rule::unique(
                        'users',
                        'nic_passport_number'
                    )->ignore(
                        $user->id
                    ),
                ],

                'user.residential_address' => [
                    'sometimes',
                    'nullable',
                    'string',
                    'max:1000',
                ],

                'user.date_of_birth' => [
                    'sometimes',
                    'nullable',
                    'date',
                    'before:-18 years',
                ],

                'user.gender' => [
                    'sometimes',
                    'nullable',
                    'in:male,female,other,prefer_not_to_say',
                ],

                // ------------------------------------------------------------
                // BUSINESS PROFILE
                // ------------------------------------------------------------
                'business_profile.display_name' => [
                    'required',
                    'string',
                    'max:255',
                ],

                'business_profile.business_email' => [
                    'nullable',
                    'email',
                    'max:255',
                ],

                'business_profile.contact_number' => [
                    'nullable',
                    'string',
                    'max:30',
                ],

                'business_profile.whatsapp_number' => [
                    'nullable',
                    'string',
                    'max:30',
                ],

                'business_profile.description' => [
                    'required',
                    'string',
                    'max:5000',
                ],

                'business_profile.qualifications' => [
                    'nullable',
                    'string',
                    'max:5000',
                ],

                'document' => [
                    'nullable',
                    'file',
                    'mimes:pdf,jpg,jpeg,png',
                    'max:5120',
                ],
            ]);

        $role =
            $this
                ->businessRoleService
                ->findRole(
                    $validated[
                        'role'
                    ]
                );

        /*
        |--------------------------------------------------------------------------
        | If there is already a pending request, Admin should process that
        | request instead of creating two competing approval paths.
        |--------------------------------------------------------------------------
        */

        $pendingRequest =
            RoleRequest::query()
                ->where(
                    'user_id',
                    $user->id
                )
                ->where(
                    'role_id',
                    $role->id
                )
                ->where(
                    'status',
                    'pending'
                )
                ->exists();

        if (
            $pendingRequest
        ) {
            return response()->json(
                [
                    'message' =>
                        'This user already has a pending request for this role. Approve or decline that request instead.'
                ],
                422
            );
        }

        $userData =
            $validated[
                'user'
            ]
            ??
            [];

        /*
        |--------------------------------------------------------------------------
        | Save any missing personal details supplied by Admin
        |--------------------------------------------------------------------------
        */
        if (
            !empty(
                $userData
            )
        ) {

            $user->update(
                $userData
            );
        }

        $user->refresh();

        /*
        |--------------------------------------------------------------------------
        | Personal identity must now be complete
        |--------------------------------------------------------------------------
        */
        if (
            !$user
                ->hasCompleteBusinessIdentity()
        ) {
            return response()->json(
                [
                    'message' =>
                        'The user is still missing required identity information.',

                    'business_identity_complete' =>
                        false,

                    'missing_fields' =>
                        $this
                            ->businessRoleService
                            ->missingBusinessIdentityFields(
                                $user
                            ),
                ],
                422
            );
        }

        $profileData =
            $validated[
                'business_profile'
            ];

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

            $profileData[
                'document_url'
            ] =
                '/storage/'
                .
                $path;
        }

        $profile =
            $this
                ->businessRoleService
                ->grantRole(
                    $user,
                    $role,
                    $profileData
                );

        return response()->json(
            [
                'message' =>
                    'Business role granted successfully.',

                'business_profile' =>
                    $profile
                        ->load(
                            'role:id,name,display_name'
                        ),

                'user' =>
                    $user
                        ->fresh()
                        ->load(
                            'roles:id,name,display_name'
                        ),
            ],
            201
        );
    }

    /**
     * Admin updates an existing BusinessProfile.
     */
    public function updateBusinessProfile(
        Request $request,
        BusinessProfile $businessProfile
    ): JsonResponse {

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

        $businessProfile->update(
            $updateData
        );

        return response()->json([
            'message' =>
                'Business profile updated successfully.',

            'business_profile' =>
                $businessProfile
                    ->fresh()
                    ->load([
                        'role:id,name,display_name',
                        'user:id,name,email'
                    ]),
        ]);
    }

    /**
     * Permanently revoke one role from a user.
     */
    public function revokeBusinessRole(
        User $user,
        string $roleName
    ): JsonResponse {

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
                'Business role revoked successfully. Its BusinessProfile and all related listings were permanently deleted.'
        ]);
    }
}