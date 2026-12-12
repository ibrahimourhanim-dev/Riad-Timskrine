<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('spa_bookings', function (Blueprint $table) {
            $table->id();
            $table->string('service');
            $table->string('guest');
            $table->string('time');
            $table->string('therapist');
            $table->enum('status', ['Confirmed', 'Scheduled', 'Completed'])->default('Confirmed');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('spa_bookings');
    }
};
