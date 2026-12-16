<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('vehicles', function (Blueprint $table) {
            $table->decimal('with_driver_rate_per_day', 10, 2)->nullable()->after('rate_per_km');
            $table->decimal('with_driver_rate_per_km', 10, 2)->nullable()->after('with_driver_rate_per_day');
            $table->decimal('self_drive_rate_per_day', 10, 2)->nullable()->after('with_driver_rate_per_km');
            $table->decimal('self_drive_rate_per_km', 10, 2)->nullable()->after('self_drive_rate_per_day');
        });

        // Allow 'both' in rental_type CHECK constraint on PostgreSQL
        if (DB::getDriverName() === 'pgsql') {
            DB::statement('ALTER TABLE vehicles DROP CONSTRAINT IF EXISTS vehicles_rental_type_check');
            DB::statement("ALTER TABLE vehicles ADD CONSTRAINT vehicles_rental_type_check CHECK (rental_type IN ('self_drive', 'with_driver', 'both'))");
        }

        // Backfill existing vehicles so per-mode rate columns match legacy rate_per_day/rate_per_km
        DB::table('vehicles')
            ->where('rental_type', 'with_driver')
            ->update([
                'with_driver_rate_per_day' => DB::raw('rate_per_day'),
                'with_driver_rate_per_km' => DB::raw('rate_per_km'),
            ]);

        DB::table('vehicles')
            ->where('rental_type', 'self_drive')
            ->update([
                'self_drive_rate_per_day' => DB::raw('rate_per_day'),
                'self_drive_rate_per_km' => DB::raw('rate_per_km'),
            ]);
    }

    public function down(): void
    {
        DB::table('vehicles')->where('rental_type', 'both')->update(['rental_type' => 'with_driver']);

        if (DB::getDriverName() === 'pgsql') {
            DB::statement('ALTER TABLE vehicles DROP CONSTRAINT IF EXISTS vehicles_rental_type_check');
            DB::statement("ALTER TABLE vehicles ADD CONSTRAINT vehicles_rental_type_check CHECK (rental_type IN ('self_drive', 'with_driver'))");
        }

        Schema::table('vehicles', function (Blueprint $table) {
            $table->dropColumn([
                'with_driver_rate_per_day',
                'with_driver_rate_per_km',
                'self_drive_rate_per_day',
                'self_drive_rate_per_km',
            ]);
        });
    }
};
