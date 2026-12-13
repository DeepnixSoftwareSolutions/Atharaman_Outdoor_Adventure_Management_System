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
        Schema::create('role_requests', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('role_id')->constrained('roles')->cascadeOnDelete();

            // Business Role Application Details
            $table->string('display_name');
            $table->string('business_email')->nullable();
            $table->string('contact_number')->nullable();
            $table->string('whatsapp_number')->nullable();
            $table->text('description');
            $table->text('qualifications')->nullable();
            $table->string('document_url')->nullable();

            // Request State
            $table->enum('status', ['pending', 'approved', 'declined'])->default('pending');
            $table->text('admin_notes')->nullable();
            $table->timestamps();

            // Prevent duplicate pending/approved role requests
            $table->index(['user_id', 'role_id', 'status'],
                'role_requests_user_role_status_index'
            );
        });

        // Only one currently pending request per role. Historical approved/declined applications may remain.
        DB::statement(
            "
            CREATE UNIQUE INDEX role_requests_one_pending_per_role
            ON role_requests (user_id, role_id)
            WHERE status = 'pending'
            "
        );
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('role_requests');
    }
};
