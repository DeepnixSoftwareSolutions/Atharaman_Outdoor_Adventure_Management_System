<?php

namespace Database\Seeders;

use App\Models\Role;

use Illuminate\Database\Seeder;


class RoleSeeder extends Seeder
{
    /**
     * Seed the application's service-provider roles.
     */
    public function run(): void
    {
        $roles = [

            [
                'name' =>
                    'guide',

                'display_name' =>
                    'Guide'
            ],

            [
                'name' =>
                    'accommodation_owner',

                'display_name' =>
                    'Accommodation Owner'
            ],

            [
                'name' =>
                    'restaurant_owner',

                'display_name' =>
                    'Restaurant Owner'
            ],

            [
                'name' =>
                    'shop_owner',

                'display_name' =>
                    'Shop Owner'
            ],

            [
                'name' =>
                    'vehicle_owner',

                'display_name' =>
                    'Vehicle Owner'
            ],
        ];


        foreach ($roles as $role) {

            Role::updateOrCreate(

                [
                    'name' =>
                        $role['name']
                ],

                [
                    'display_name' =>
                        $role[
                            'display_name'
                        ]
                ]
            );
        }
    }
}