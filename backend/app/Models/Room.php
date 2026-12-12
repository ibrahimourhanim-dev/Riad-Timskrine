<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Room extends Model
{
    use HasFactory;

    protected $fillable = [
        'room_number', 'name', 'type', 'price_per_night', 'status', 'current_guest', 'view', 'image', 'images'
    ];

    protected $casts = [
        'images' => 'array',
        'price_per_night' => 'float',
    ];
}
