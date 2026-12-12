<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\DiningOrder;
use Illuminate\Http\Request;

class DiningOrderController extends Controller
{
    public function index()
    {
        return response()->json(DiningOrder::latest()->get());
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'table_room' => 'required|string',
            'phone'      => 'nullable|string',
            'item'       => 'required|string',
            'time'       => 'required|string',
            'status'     => 'required|string',
        ]);

        $order = DiningOrder::create($validated);
        return response()->json($order, 201);
    }

    public function show($id)
    {
        return response()->json(DiningOrder::findOrFail($id));
    }

    public function update(Request $request, $id)
    {
        $order = DiningOrder::findOrFail($id);
        $order->update($request->all());
        return response()->json($order);
    }

    public function destroy($id)
    {
        $order = DiningOrder::findOrFail($id);
        $order->delete();
        return response()->json(['message' => 'Dining order deleted successfully']);
    }
}
