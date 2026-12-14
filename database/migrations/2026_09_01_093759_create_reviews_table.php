<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('reviews', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            
            // Polymorphic Columns: reviewable_id (BigInt) and reviewable_type (Varchar)
            // Matches: Location, Guide, Accommodation, Vehicle, ShopItem
            $table->morphs('reviewable'); 
            
            $table->unsignedTinyInteger('rating'); // Constraint: 1 to 5
            $table->text('comment')->nullable();
            $table->timestamps();

            // One review per user per listing

            $table->unique([ 'user_id', 'reviewable_type', 'reviewable_id'],
                'reviews_user_reviewable_unique'
            );

            $table->index(['reviewable_type', 'reviewable_id', 'rating']);
        });

        // PostgreSQL does not provide meaningful unsigned integer semantics in the same way as MySQL, so enforce the valid rating range.
        DB::statement(
            '
            ALTER TABLE reviews
            ADD CONSTRAINT reviews_rating_check
            CHECK (rating >= 1 AND rating <= 5)
            '
        );
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('reviews');
    }
};
