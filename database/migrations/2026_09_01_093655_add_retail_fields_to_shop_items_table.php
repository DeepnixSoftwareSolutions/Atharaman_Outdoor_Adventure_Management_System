<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('shop_items', function (Blueprint $table) {
            $table->string('listing_type', 20)->default('rental')->after('item_category');
            $table->decimal('retail_price', 10, 2)->nullable()->after('rental_price_per_day');
            $table->decimal('rental_price_per_day', 10, 2)->nullable()->change();
        });
    }

    public function down(): void
    {
        Schema::table('shop_items', function (Blueprint $table) {
            $table->dropColumn(['listing_type', 'retail_price']);
            $table->decimal('rental_price_per_day', 8, 2)->nullable(false)->change();
        });
    }
};
