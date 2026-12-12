<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ExcursionBooking extends Model
{
    use HasFactory;

    protected $fillable = ['title', 'guest', 'date', 'guide', 'status'];
}
