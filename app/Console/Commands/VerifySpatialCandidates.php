<?php

namespace App\Console\Commands;

use App\Models\Location;
use App\Services\SpatialSearchService;
use Illuminate\Console\Command;


class VerifySpatialCandidates extends Command
{
    protected $signature =
        'atharaman:verify-spatial {locationId : Location ID to inspect}';


    protected $description =
        'Verify the fixed 30 km PostGIS nearby-service candidate set.';


    public function handle(
        SpatialSearchService $spatialSearchService
    ): int {

        $locationId =
            (int) $this->argument(
                'locationId'
            );


        $location =
            Location::find(
                $locationId
            );


        if (
            !$location
        ) {

            $this->error(
                "Location {$locationId} was not found."
            );

            return self::FAILURE;
        }


        $data =
            $spatialSearchService
                ->getNearbyCandidates(
                    $location
                );


        $radius =
            (float) (
                $data['meta']['radius_meters']
                ??
                SpatialSearchService::RADIUS_METERS
            );


        $candidates =
            $data['candidates'];


        $shopItems =
            $candidates['shops']
                ->flatMap(
                    fn ($shop) =>
                        $shop->items->map(
                            function ($item) use ($shop) {

                                $item->setAttribute(
                                    'distance_meters',
                                    $shop->distance_meters
                                );

                                return $item;
                            }
                        )
                )
                ->values();


        $groups = [
            'Accommodations' =>
                $candidates['accommodations'],

            'Restaurants' =>
                $candidates['restaurants'],

            'Guides' =>
                $candidates['guides'],

            'Vehicles' =>
                $candidates['vehicles'],

            'ShopItems' =>
                $shopItems,
        ];


        $this->newLine();

        $this->info(
            "Spatial candidate verification for #{$location->id} {$location->name}"
        );

        $this->line(
            'Fixed radius: '
            .
            number_format(
                $radius / 1000,
                1
            )
            .
            ' km'
        );

        $this->line(
            'requires_4x4: '
            .
            ($location->requires_4x4 ? 'yes' : 'no')
        );

        $this->newLine();


        $rows = [];
        $failed = false;


        foreach (
            $groups as $label => $collection
        ) {

            $distances =
                $collection
                    ->pluck(
                        'distance_meters'
                    )
                    ->filter(
                        fn ($distance) =>
                            $distance !== null
                    )
                    ->map(
                        fn ($distance) =>
                            (float) $distance
                    );


            $missingDistanceCount =
                $collection->count()
                -
                $distances->count();


            $outsideCount =
                $distances->filter(
                    fn ($distance) =>
                        $distance > $radius + 0.01
                )->count();


            $constraintFailureCount =
                0;


            if (
                $label === 'Vehicles'
                &&
                $location->requires_4x4
            ) {

                $constraintFailureCount =
                    $collection->filter(
                        fn ($vehicle) =>
                            $vehicle->terrain_capability
                            !==
                            'off_road_4x4'
                    )->count();
            }


            $ok =
                $missingDistanceCount === 0
                &&
                $outsideCount === 0
                &&
                $constraintFailureCount === 0;


            if (
                !$ok
            ) {
                $failed = true;
            }


            $rows[] = [
                $label,
                $collection->count(),
                $distances->isNotEmpty()
                    ? number_format(
                        $distances->max() / 1000,
                        2
                    )
                    : '-',
                $missingDistanceCount,
                $outsideCount,
                $constraintFailureCount,
                $ok ? 'PASS' : 'FAIL',
            ];
        }


        $this->table(
            [
                'Type',
                'Count',
                'Max km',
                'Missing distance',
                '> 30 km',
                'Constraint failures',
                'Status',
            ],
            $rows
        );


        $this->newLine();


        if (
            $failed
        ) {

            $this->error(
                'Spatial candidate verification failed.'
            );

            return self::FAILURE;
        }


        $this->info(
            'Spatial candidate verification passed.'
        );


        return self::SUCCESS;
    }
}
