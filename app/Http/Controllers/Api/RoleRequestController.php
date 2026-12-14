<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Role;
use App\Models\RoleRequest;
use App\Services\BusinessRoleService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class RoleRequestController extends Controller
{
    public function __construct(
        protected BusinessRoleService $businessRoleService
    ) {
    }

    /**
     * USER ACTION: Submit a request for one business role.
     */
    public function submitRequest(Request $request): JsonResponse
    {
        $user = $request->user();

        /*
        |--------------------------------------------------------------------------
        | Admin accounts cannot request provider roles
        |--------------------------------------------------------------------------
        */
        abort_if($user->isAdmin(), 403, 'Administrator accounts cannot request service-provider roles.');

        /*
        |--------------------------------------------------------------------------
        | Identity verification requirement
        |--------------------------------------------------------------------------
        */
        if (
            !$user->hasCompleteBusinessIdentity()
        ) {
            return response()->json(
                [
                    'message' => 'Complete your personal profile before applying for a service role.',
                    'profile_incomplete' => true,
                    'missing_fields' => $this->businessRoleService
                                    ->missingBusinessIdentityFields($user),
                ],
                422
            );
        }

        /*
        |--------------------------------------------------------------------------
        | Validate application
        |--------------------------------------------------------------------------
        */
        $validated =
            $request->validate([

                'role' => [
                    'required',
                    'string',
                    'in:guide,accommodation_owner,restaurant_owner,shop_owner,vehicle_owner',
                ],

                'display_name' => [
                    'required',
                    'string',
                    'max:255',
                ],

                'business_email' => [
                    'nullable',
                    'email',
                    'max:255',
                ],

                'contact_number' => [
                    'nullable',
                    'string',
                    'max:30',
                ],

                'whatsapp_number' => [
                    'nullable',
                    'string',
                    'max:30',
                ],

                'description' => [
                    'required',
                    'string',
                    'max:5000',
                ],

                'qualifications' => [
                    'nullable',
                    'string',
                    'max:5000',
                ],

                'document' => [
                    'required',
                    'file',
                    'mimes:pdf,jpg,jpeg,png',
                    'max:5120',
                ],
            ]);


        $role = $this->businessRoleService->findRole($validated['role']);
        /*
        |--------------------------------------------------------------------------
        | User cannot request a role already held
        |--------------------------------------------------------------------------
        */
        if (
            $user->hasRole($role->name)
        ) {
            return response()->json(
                [
                    'message' =>
                        'You already have this service role.'
                ],
                422
            );
        }

        /*
        |--------------------------------------------------------------------------
        | Only one pending request per user/role
        |--------------------------------------------------------------------------
        |
        | PostgreSQL also enforces this through the partial unique index.
        |
        */
        $pendingExists = RoleRequest::query()->where('user_id', $user->id)
                                            ->where('role_id', $role->id)
                                            ->where('status', 'pending')
                                            ->exists();
        if ($pendingExists) {
            return response()->json(['message' => 'You already have a pending request for this role.'], 422);
        }

        /*
        |--------------------------------------------------------------------------
        | Store verification document
        |--------------------------------------------------------------------------
        */
        $documentPath = $request->file('document')
                                ->store('vendor_documents', 'public');

        /*
        |--------------------------------------------------------------------------
        | Create request
        |--------------------------------------------------------------------------
        */
        $roleRequest =
            RoleRequest::create([

                'user_id' =>
                    $user->id,

                'role_id' =>
                    $role->id,

                'display_name' =>
                    $validated[
                        'display_name'
                    ],

                'business_email' =>
                    $validated[
                        'business_email'
                    ]
                    ??
                    null,

                'contact_number' =>
                    $validated[
                        'contact_number'
                    ]
                    ??
                    null,

                'whatsapp_number' =>
                    $validated[
                        'whatsapp_number'
                    ]
                    ??
                    null,

                'description' =>
                    $validated[
                        'description'
                    ],

                'qualifications' =>
                    $validated[
                        'qualifications'
                    ]
                    ??
                    null,

                'document_url' =>
                    '/storage/'
                    .
                    $documentPath,

                'status' =>
                    'pending',
            ]);

        return response()->json(
            [
                'message' =>
                    'Your service-role request has been submitted successfully.',

                'request' =>
                    $roleRequest->load(
                        'role:id,name,display_name'
                    ),
            ],
            201
        );
    }

    /**
     * USER ACTION
     *
     * Show this user's role request history.
     */
    public function myRequests(Request $request): JsonResponse {

        return response()->json(

            $request
                ->user()
                ->roleRequests()
                ->with(
                    'role:id,name,display_name'
                )
                ->latest()
                ->get()
        );
    }

    /**
     * ADMIN ACTION
     *
     * List role requests.
     */
    public function index(
        Request $request
    ): JsonResponse {

        $status =
            $request->query(
                'status',
                'pending'
            );

        if (
            !in_array(
                $status,
                [
                    'pending',
                    'approved',
                    'declined',
                    'all'
                ],
                true
            )
        ) {
            $status =
                'pending';
        }

        $query =
            RoleRequest::query()
                ->with([
                    'role:id,name,display_name',
                    'user:id,name,email,phone_number,nic_passport_number,residential_address,date_of_birth,gender,country',
                ]);

        if (
            $status
            !==
            'all'
        ) {
            $query->where(
                'status',
                $status
            );
        }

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
                            'display_name',
                            'ilike',
                            "%{$search}%"
                        )
                        ->orWhereHas(
                            'user',
                            function ($userQuery) use ($search) {

                                $userQuery
                                    ->where(
                                        'name',
                                        'ilike',
                                        "%{$search}%"
                                    )

                                    ->orWhere(
                                        'email',
                                        'ilike',
                                        "%{$search}%"
                                    );
                            }
                        )

                        ->orWhereHas(
                            'role',
                            fn ($roleQuery) =>
                                $roleQuery
                                    ->where(
                                        'display_name',
                                        'ilike',
                                        "%{$search}%"
                                    )
                        );
                }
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
     * ADMIN ACTION
     *
     * Approve or decline a role request.
     */
    public function reviewRequest(
        Request $request,
        int $id
    ): JsonResponse {

        $validated =
            $request->validate([

                'status' => [
                    'required',
                    'in:approved,declined',
                ],

                'admin_notes' => [
                    'nullable',
                    'string',
                    'max:5000',
                ],
            ]);

        $result =
            DB::transaction(
                function () use (
                    $validated,
                    $id
                ) {

                    $roleRequest =
                        RoleRequest::query()
                            ->with([
                                'user',
                                'role'
                            ])
                            ->lockForUpdate()
                            ->findOrFail(
                                $id
                            );

                    abort_unless(
                        $roleRequest
                            ->isPending(),
                        422,
                        'This request has already been processed.'
                    );

                    /*
                    |--------------------------------------------------------------------------
                    | Decline
                    |--------------------------------------------------------------------------
                    */
                    if (
                        $validated[
                            'status'
                        ]
                        ===
                        'declined'
                    ) {

                        $roleRequest->update([

                            'status' =>
                                'declined',

                            'admin_notes' =>
                                $validated[
                                    'admin_notes'
                                ]
                                ??
                                null,
                        ]);

                        return [
                            'message' =>
                                'Role request declined successfully.',

                            'request' =>
                                $roleRequest
                                    ->fresh()
                                    ->load(
                                        'role:id,name,display_name'
                                    ),
                        ];
                    }

                    /*
                    |--------------------------------------------------------------------------
                    | Approval
                    |--------------------------------------------------------------------------
                    */
                    $profile =
                        $this
                            ->businessRoleService
                            ->grantRole(
                                $roleRequest
                                    ->user,

                                $roleRequest
                                    ->role,

                                [

                                    'display_name' =>
                                        $roleRequest
                                            ->display_name,

                                    'business_email' =>
                                        $roleRequest
                                            ->business_email,

                                    'contact_number' =>
                                        $roleRequest
                                            ->contact_number,

                                    'whatsapp_number' =>
                                        $roleRequest
                                            ->whatsapp_number,

                                    'description' =>
                                        $roleRequest
                                            ->description,

                                    'qualifications' =>
                                        $roleRequest
                                            ->qualifications,

                                    'document_url' =>
                                        $roleRequest
                                            ->document_url,
                                ]
                            );

                    $roleRequest->update([

                        'status' =>
                            'approved',

                        'admin_notes' =>
                            $validated[
                                'admin_notes'
                            ]
                            ??
                            null,
                    ]);

                    return [

                        'message' =>
                            'Role request approved successfully.',

                        'business_profile' =>
                            $profile
                                ->load(
                                    'role:id,name,display_name'
                                ),
                    ];
                }
            );

        return response()->json(
            $result
        );
    }
}