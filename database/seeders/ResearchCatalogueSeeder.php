<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class ResearchCatalogueSeeder extends Seeder
{
    /**
     * Seed a deterministic sample catalogue for local and demonstration environments.
     *
     * Locations and accommodations use real Sri Lankan places/properties and real-world
     * coordinates. Provider identities for Guides/Shops/Vehicles are synthetic
     * research records so they are never confused with genuine businesses.
     */
    public function run(): void
    {
        $this->call([
            RoleSeeder::class,
            LocationSeeder::class,
            AccommodationSeeder::class,
            RestaurantSeeder::class,
            GuideSeeder::class,
            ShopSeeder::class,
            VehicleSeeder::class,
        ]);
    }
}
