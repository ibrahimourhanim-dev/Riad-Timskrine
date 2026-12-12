<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class SpaBooking extends Model
{
    use HasFactory;

    protected $fillable = ['service', 'guest', 'time', 'therapist', 'status'];
}
