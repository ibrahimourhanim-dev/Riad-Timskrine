<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('dining_orders', function (Blueprint $table) {
            $table->id();
            $table->string('table_room');
            $table->string('item');
            $table->string('time');
            $table->enum('status', ['Served', 'Preparing', 'Pending'])->default('Pending');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('dining_orders');
    }
};
