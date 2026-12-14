<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('menu_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('restaurant_id')->constrained('restaurants')->cascadeOnDelete();

            $table->string('item_name');
            $table->enum('category', [
                'breakfast',
                'rice_and_curry',
                'kottu_and_roti',
                'main_course',
                'seafood',
                'snacks_short_eats',
                'desserts',
                'beverages',
                'other',
            ])->default('main_course');
            $table->text('description')->nullable();
            $table->decimal('price', 10, 2);
            $table->boolean('is_vegetarian')->default(false);
            $table->boolean('is_available')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('menu_items');
    }
};
