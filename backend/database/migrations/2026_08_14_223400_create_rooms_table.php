<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('rooms', function (Blueprint $table) {
            $table->id();
            $table->string('room_number')->unique();
            $table->string('name');
            $table->string('type');
            $table->decimal('price_per_night', 10, 2);
            $table->enum('status', ['Available', 'Occupied', 'Cleaning', 'Maintenance'])->default('Available');
            $table->string('current_guest')->nullable();
            $table->string('view');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('rooms');
    }
};
