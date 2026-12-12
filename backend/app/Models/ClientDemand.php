<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ClientDemand extends Model
{
    use HasFactory;

    protected $fillable = [
        'demand_code', 'guest_name', 'room_name', 'request', 'priority', 'status'
    ];
}
