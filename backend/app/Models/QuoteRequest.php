<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Carbon\Carbon;

class QuoteRequest extends Model
{
    use HasFactory;

    protected $fillable = [
        'guest_name', 'guest_email', 'guest_phone', 'room_id', 'room_name',
        'check_in', 'check_out', 'guests_count', 'message', 'is_read'
    ];

    protected $appends = ['nights_count', 'price_per_night', 'total_price'];

    public function getNightsCountAttribute(): int
    {
        if (empty($this->check_in) || empty($this->check_out)) {
            return 1;
        }
        $in = Carbon::parse($this->check_in);
        $out = Carbon::parse($this->check_out);
        return max(1, (int)$in->diffInDays($out));
    }

    public function getPricePerNightAttribute(): float
    {
        $room = Room::where('id', $this->room_id)
            ->orWhere('room_number', $this->room_id)
            ->first();

        if ($room && $room->price_per_night) {
            return (float)$room->price_per_night;
        }

        $name = strtolower($this->room_name ?? '');
        if (str_contains($name, 'piscine')) return 120.0;
        if (str_contains($name, '140')) return 140.0;
        if (str_contains($name, 'triple')) return 100.0;
        if (str_contains($name, 'jardin')) return 90.0;

        return 100.0;
    }

    public function getTotalPriceAttribute(): float
    {
        return $this->nights_count * $this->price_per_night;
    }
}
