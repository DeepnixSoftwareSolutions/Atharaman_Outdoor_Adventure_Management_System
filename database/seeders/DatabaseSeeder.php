<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->call([
            RoleSeeder::class,
        ]);

        // 1. Initial System Administrator
        User::updateOrCreate(
            ['email' => 'admin@atharaman.com'],
            [
                'name' => 'Admin',
                'password' => Hash::make('Admin@123'),
                'role' => 'admin',
                'email_verified_at' => now(),
            ]
        );

        // 2. Demo User
        User::updateOrCreate(
            ['email' => 'user@atharaman.com'],
            [
                'name' => 'Demo User',
                'password' => Hash::make('User@123'),
                'role' => 'user',
                'phone_number' => '0762690015',
                'nic_passport_number' => '2000187596358',
                'residential_address' => 'Gamekanda, Watapotha',
                'gender' => 'male',
                'date_of_birth' => '2000-05-15',
                'country' => 'Sri Lanka',
                'email_verified_at' => now(),
            ]
        );

        // Optional sample catalogue data can be seeded separately with:
        // php artisan db:seed --class=ResearchCatalogueSeeder
    }
}