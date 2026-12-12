<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Reservation;
use Illuminate\Http\Request;

class ReservationController extends Controller
{
    public function index()
    {
        return response()->json(Reservation::latest()->get());
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'booking_code' => 'nullable|string',
            'guest_name'   => 'required|string',
            'room_name'    => 'required|string',
            'check_in'     => 'required|string',
            'check_out'    => 'required|string',
            'total_amount' => 'required|numeric',
            'status'       => 'required|string',
        ]);

        if (empty($validated['booking_code'])) {
            $validated['booking_code'] = 'RES-' . rand(1000, 9999);
        }

        $existing = Reservation::where('booking_code', $validated['booking_code'])->first();
        if ($existing) {
            $existing->update($validated);
            return response()->json($existing, 200);
        }

        $reservation = Reservation::create($validated);
        return response()->json($reservation, 201);
    }

    public function show($id)
    {
        $reservation = Reservation::where('id', $id)->orWhere('booking_code', $id)->firstOrFail();
        return response()->json($reservation);
    }

    public function update(Request $request, $id)
    {
        $reservation = Reservation::where('id', $id)->orWhere('booking_code', $id)->first();
        if ($reservation) {
            $reservation->update($request->all());
            return response()->json($reservation);
        }
        return response()->json(['error' => 'Réservation introuvable'], 404);
    }

    public function destroy($id)
    {
        $reservation = Reservation::where('id', $id)->orWhere('booking_code', $id)->first();
        if ($reservation) {
            $reservation->delete();
        }
        return response()->json(['message' => 'Réservation supprimée avec succès']);
    }
}
