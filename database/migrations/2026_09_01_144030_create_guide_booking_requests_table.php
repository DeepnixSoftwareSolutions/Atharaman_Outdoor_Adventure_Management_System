<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('guide_booking_requests', function (Blueprint $table) {
            $table->id();
            $table->foreignId('guide_id')->constrained('guides')->cascadeOnDelete();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('location_id')->nullable()->constrained('locations')->nullOnDelete();

            $table->date('start_date');
            $table->date('end_date');
            $table->integer('group_size')->default(1);

            $table->string('traveler_name');
            $table->string('traveler_phone', 40);
            $table->string('traveler_whatsapp', 40)->nullable();
            $table->text('notes')->nullable();

            $table->string('status', 20)->default('pending'); // pending, accepted, declined, cancelled, completed
            $table->text('guide_response_note')->nullable();
            $table->timestamp('responded_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('guide_booking_requests');
    }
};
