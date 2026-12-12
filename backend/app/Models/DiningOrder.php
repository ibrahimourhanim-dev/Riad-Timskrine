<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class DiningOrder extends Model
{
    use HasFactory;

    protected $fillable = ['table_room', 'phone', 'item', 'time', 'status'];
}
