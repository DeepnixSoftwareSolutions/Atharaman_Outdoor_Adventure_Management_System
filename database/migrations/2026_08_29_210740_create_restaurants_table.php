<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('restaurants', function (Blueprint $table) {
            $table->id();

            // Business Ownership
            $table->foreignId('business_profile_id')->constrained('business_profiles')->cascadeOnDelete();

            // Unified PostGIS Point
            $table->geography('coordinates', subtype: 'point', srid: 4326);
            $table->spatialIndex('coordinates'); // The key to fast searching

            // Restaurant / Cafe Listing Details
            $table->string('restaurant_name');
            $table->text('description')->nullable();
            $table->string('address');
            $table->string('contact_number');
            $table->string('whatsapp_number')->nullable();
            $table->string('email')->nullable();

            // What kind of food place this is
            $table->enum('restaurant_type', [
                'restaurant',    // Sit-down restaurant
                'cafe',          // Coffee shop / cafe
                'local_eatery',  // Sri Lankan rice & curry / "bath kade"
                'bakery',        // Bakery / short eats
                'street_food',   // Kottu, isso wade, roadside stalls
            ])->default('restaurant');
            $table->string('cuisine')->nullable(); // e.g. "Sri Lankan, Seafood"

            // Nearby-service feasibility constraints
            $table->enum('budget_tier', ['budget', 'mid_range', 'luxury']);
            // Typical spend per person for one meal (LKR)
            $table->decimal('avg_price_per_person', 10, 2);
            $table->time('opening_time')->nullable();
            $table->time('closing_time')->nullable();
            $table->boolean('offers_takeaway')->default(false);
            $table->boolean('is_vegetarian_friendly')->default(false);
            $table->boolean('is_wheelchair_accessible')->default(false); // Accessibility filter
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('restaurants');
    }
};
