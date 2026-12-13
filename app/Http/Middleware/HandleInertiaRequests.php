<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that is loaded on the first page visit.
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determine the current asset version.
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user =
            $request->user();


        if ($user) {

            $user->loadMissing([
                'roles:id,name,display_name',

                'businessProfiles' =>
                    fn ($query) =>
                        $query
                            ->select([
                                'id',
                                'user_id',
                                'role_id',
                                'display_name',
                                'approved_at',
                            ])
                            ->with(
                                'role:id,name,display_name'
                            ),
            ]);
        }


        return [
            ...parent::share($request),

            'auth' => [

                'user' =>
                    $user,


                'business_roles' =>
                    $user
                        ? $user
                            ->roles
                            ->map(
                                fn ($role) => [

                                    'id' =>
                                        $role->id,

                                    'name' =>
                                        $role->name,

                                    'display_name' =>
                                        $role->display_name,
                                ]
                            )
                            ->values()
                        : [],


                'business_profiles' =>
                    $user
                        ? $user
                            ->businessProfiles
                            ->map(
                                fn ($profile) => [

                                    'id' =>
                                        $profile->id,

                                    'display_name' =>
                                        $profile->display_name,

                                    'role' =>
                                        $profile->role
                                            ? [

                                                'id' =>
                                                    $profile->role->id,

                                                'name' =>
                                                    $profile->role->name,

                                                'display_name' =>
                                                    $profile->role->display_name,
                                            ]
                                            : null,
                                ]
                            )
                            ->values()
                        : [],


                'business_identity_complete' =>
                    $user
                        ? $user
                            ->hasCompleteBusinessIdentity()
                        : false,


            ],


            'flash' => [

                'success' =>
                    fn () =>
                        $request
                            ->session()
                            ->get(
                                'success'
                            ),


                'error' =>
                    fn () =>
                        $request
                            ->session()
                            ->get(
                                'error'
                            ),
            ],
        ];
    }
}