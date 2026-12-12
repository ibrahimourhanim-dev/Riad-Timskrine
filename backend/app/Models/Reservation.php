<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Reservation extends Model
{
    use HasFactory;

    protected $fillable = [
        'booking_code', 'guest_name', 'guest_email', 'guest_phone', 'room_id', 'room_name', 'check_in', 'check_out', 'guests_count', 'total_amount', 'status'
    ];
}
