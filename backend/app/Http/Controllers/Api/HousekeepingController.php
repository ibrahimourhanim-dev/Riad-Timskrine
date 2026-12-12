<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\HousekeepingTask;
use Illuminate\Http\Request;

class HousekeepingController extends Controller
{
    public function index()
    {
        return response()->json(HousekeepingTask::latest()->get());
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'room_name'  => 'required|string',
            'staff_name' => 'required|string',
            'status'     => 'required|string',
            'notes'      => 'nullable|string',
        ]);

        $task = HousekeepingTask::create($validated);
        return response()->json($task, 201);
    }

    public function show($id)
    {
        $task = HousekeepingTask::findOrFail($id);
        return response()->json($task);
    }

    public function update(Request $request, $id)
    {
        $task = HousekeepingTask::findOrFail($id);
        $task->update($request->all());
        return response()->json($task);
    }

    public function destroy($id)
    {
        $task = HousekeepingTask::findOrFail($id);
        $task->delete();
        return response()->json(['message' => 'Housekeeping task deleted successfully']);
    }
}
