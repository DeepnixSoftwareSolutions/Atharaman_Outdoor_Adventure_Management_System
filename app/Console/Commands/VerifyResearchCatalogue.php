<?php

namespace App\Console\Commands;

use App\Models\Guide;
use App\Models\Hotel;
use App\Models\Location;
use App\Models\Shop;
use App\Models\ShopItem;
use App\Models\Vehicle;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

class VerifyResearchCatalogue extends Command
{
    private const RESEARCH_PROVIDER_DOMAIN = '@catalogue.research.atharaman.test';

    protected $signature = 'atharaman:verify-research-catalogue';

    protected $description = 'Verify the Phase 4 research catalogue volume and PostGIS coordinate coverage.';

    public function handle(): int
    {
        $researchDomain = self::RESEARCH_PROVIDER_DOMAIN;

        $counts = [
            'Locations' => Location::count(),
            'Hotels' => Hotel::count(),
            'Guides' => Guide::count(),
            'Shops' => Shop::count(),
            'ShopItems' => ShopItem::count(),
            'Vehicles' => Vehicle::count(),
        ];

        $coordinateTables = ['locations', 'hotels', 'guides', 'shops', 'vehicles'];
        $coordinateFailures = [];

        foreach ($coordinateTables as $table) {
            $coordinateFailures[$table] = (int) DB::table($table)
                ->whereNull('coordinates')
                ->count();
        }

        $providerCount = DB::table('users')
            ->where('email', 'like', '%' . $researchDomain)
            ->count();

        $districtCount = Location::query()->distinct('district')->count('district');
        $provinceCount = Location::query()->distinct('province')->count('province');

        $rows = [
            ['Locations', $counts['Locations'], $counts['Locations'] >= 25 ? 'PASS' : 'FAIL'],
            ['Hotels', $counts['Hotels'], $counts['Hotels'] >= 25 ? 'PASS' : 'FAIL'],
            ['Guides', $counts['Guides'], $counts['Guides'] >= 20 ? 'PASS' : 'FAIL'],
            ['Shops', $counts['Shops'], $counts['Shops'] >= 10 ? 'PASS' : 'FAIL'],
            ['ShopItems', $counts['ShopItems'], $counts['ShopItems'] >= 50 ? 'PASS' : 'FAIL'],
            ['Vehicles', $counts['Vehicles'], $counts['Vehicles'] >= 20 ? 'PASS' : 'FAIL'],
            ['Location districts', $districtCount, $districtCount >= 10 ? 'PASS' : 'FAIL'],
            ['Location provinces', $provinceCount, $provinceCount >= 6 ? 'PASS' : 'FAIL'],
            ['Synthetic catalogue providers', $providerCount, $providerCount >= 50 ? 'PASS' : 'FAIL'],
        ];

        foreach ($coordinateFailures as $table => $missing) {
            $rows[] = ["Missing coordinates: {$table}", $missing, $missing === 0 ? 'PASS' : 'FAIL'];
        }

        $this->table(['Catalogue check', 'Count', 'Status'], $rows);

        $failed = collect($rows)->contains(fn (array $row) => $row[2] === 'FAIL');

        if ($failed) {
            $this->error('Research catalogue verification failed.');
            return self::FAILURE;
        }

        $this->info('PASS: Research catalogue has sufficient entity variety and complete PostGIS coordinates.');
        return self::SUCCESS;
    }
}
