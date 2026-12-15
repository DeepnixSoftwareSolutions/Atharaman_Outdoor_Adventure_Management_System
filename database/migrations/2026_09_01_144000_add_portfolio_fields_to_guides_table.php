<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('guides', function (Blueprint $table) {
            $table->string('availability_status', 20)->default('available')->after('experience_years');
            $table->integer('max_group_size')->default(6)->after('availability_status');
            $table->string('sltda_license_number', 100)->nullable()->after('max_group_size');
            $table->json('certifications')->nullable()->after('sltda_license_number');
            $table->json('included_services')->nullable()->after('certifications');
        });
    }

    public function down(): void
    {
        Schema::table('guides', function (Blueprint $table) {
            $table->dropColumn([
                'availability_status',
                'max_group_size',
                'sltda_license_number',
                'certifications',
                'included_services',
            ]);
        });
    }
};
