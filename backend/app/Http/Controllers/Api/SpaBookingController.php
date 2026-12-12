<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\SpaBooking;
use Illuminate\Http\Request;

class SpaBookingController extends Controller
{
    public function index()
    {
        return response()->json(SpaBooking::latest()->get());
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'service'    => 'required|string',
            'guest'      => 'required|string',
            'time'       => 'required|string',
            'therapist'  => 'required|string',
            'status'     => 'required|string',
        ]);

        $booking = SpaBooking::create($validated);
        return response()->json($booking, 201);
    }

    public function show($id)
    {
        return response()->json(SpaBooking::findOrFail($id));
    }

    public function update(Request $request, $id)
    {
        $booking = SpaBooking::findOrFail($id);
        $booking->update($request->all());
        return response()->json($booking);
    }

    public function destroy($id)
    {
        $booking = SpaBooking::findOrFail($id);
        $booking->delete();
        return response()->json(['message' => 'Spa booking deleted successfully']);
    }
}
