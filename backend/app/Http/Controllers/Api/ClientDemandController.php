<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ClientDemand;
use Illuminate\Http\Request;

class ClientDemandController extends Controller
{
    public function index()
    {
        return response()->json(ClientDemand::latest()->get());
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'demand_code' => 'nullable|string',
            'guest_name'  => 'required|string',
            'room_name'   => 'required|string',
            'request'     => 'required|string',
            'priority'    => 'required|string',
            'status'      => 'nullable|string',
        ]);

        if (empty($validated['demand_code'])) {
            $validated['demand_code'] = 'REQ-' . rand(100, 999);
        }
        if (empty($validated['status'])) {
            $validated['status'] = 'Pending';
        }

        $demand = ClientDemand::create($validated);
        return response()->json($demand, 201);
    }

    public function show(ClientDemand $demand)
    {
        return response()->json($demand);
    }

    public function update(Request $request, $id)
    {
        $demand = ClientDemand::findOrFail($id);
        $demand->update($request->all());
        return response()->json($demand);
    }

    public function destroy($id)
    {
        $demand = ClientDemand::findOrFail($id);
        $demand->delete();
        return response()->json(['message' => 'Demand deleted successfully']);
    }
}
