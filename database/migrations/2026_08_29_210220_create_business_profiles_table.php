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
        Schema::create('business_profiles', function (Blueprint $table) {
            $table->id();

            // Ownership
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('role_id')->constrained('roles')->cascadeOnDelete();

            // Business Identity
            $table->string('display_name');
            $table->string('business_email')->nullable();
            $table->string('contact_number')->nullable();
            $table->string('whatsapp_number')->nullable();

            // Suitability / Verification Information
            $table->text('description');
            $table->text('qualifications')->nullable();
            $table->string('document_url')->nullable();

            // Approval Data
            $table->timestamp('approved_at')->nullable();

            $table->timestamps();

            $table->unique(['user_id', 'role_id'],
                'business_profile_user_role_unique'
            );
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('business_profiles');
    }
};
