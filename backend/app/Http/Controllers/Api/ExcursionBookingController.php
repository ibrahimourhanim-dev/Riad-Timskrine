<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ExcursionBooking;
use Illuminate\Http\Request;

class ExcursionBookingController extends Controller
{
    public function index()
    {
        return response()->json(ExcursionBooking::latest()->get());
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'title'  => 'required|string',
            'guest'  => 'required|string',
            'date'   => 'required|string',
            'guide'  => 'required|string',
            'status' => 'required|string',
        ]);

        $booking = ExcursionBooking::create($validated);
        return response()->json($booking, 201);
    }

    public function show($id)
    {
        return response()->json(ExcursionBooking::findOrFail($id));
    }

    public function update(Request $request, $id)
    {
        $booking = ExcursionBooking::findOrFail($id);
        $booking->update($request->all());
        return response()->json($booking);
    }

    public function destroy($id)
    {
        $booking = ExcursionBooking::findOrFail($id);
        $booking->delete();
        return response()->json(['message' => 'Excursion booking deleted successfully']);
    }
}
