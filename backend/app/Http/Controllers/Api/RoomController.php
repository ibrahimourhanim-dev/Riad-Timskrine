<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Room;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class RoomController extends Controller
{
    public function index()
    {
        return response()->json(Room::all());
    }

    public function uploadImage(Request $request)
    {
        $request->validate([
            'image' => 'required|image|mimes:jpeg,png,jpg,webp,avif,gif,svg|max:10240',
        ]);

        if ($request->hasFile('image')) {
            $file = $request->file('image');
            $filename = time() . '_' . uniqid() . '.' . $file->getClientOriginalExtension();
            $path = $file->storeAs('rooms', $filename, 'public');
            $url = '/storage/' . $path;

            return response()->json([
                'success' => true,
                'url' => $url,
                'full_url' => asset('storage/' . $path),
                'filename' => $filename,
            ], 201);
        }

        return response()->json(['error' => 'Aucune image reçue'], 400);
    }

    public function uploadMultipleImages(Request $request)
    {
        $request->validate([
            'images' => 'required|array',
            'images.*' => 'image|mimes:jpeg,png,jpg,webp,avif,gif,svg|max:10240',
        ]);

        $uploaded = [];
        if ($request->hasFile('images')) {
            foreach ($request->file('images') as $file) {
                $filename = time() . '_' . uniqid() . '.' . $file->getClientOriginalExtension();
                $path = $file->storeAs('rooms', $filename, 'public');
                $uploaded[] = [
                    'url' => '/storage/' . $path,
                    'full_url' => asset('storage/' . $path),
                ];
            }
            return response()->json([
                'success' => true,
                'images' => $uploaded,
                'urls' => array_column($uploaded, 'url'),
            ], 201);
        }

        return response()->json(['error' => 'Aucune image reçue'], 400);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'room_number'     => 'required|string',
            'name'            => 'required|string',
            'type'            => 'required|string',
            'price_per_night' => 'required|numeric',
            'status'          => 'required|string',
            'view'            => 'nullable|string',
            'image'           => 'nullable|string',
            'images'          => 'nullable|array',
        ]);

        if (empty($validated['view'])) {
            $validated['view'] = 'Jardin';
        }

        // Check if an image file was sent directly via multipart
        if ($request->hasFile('image_file')) {
            $file = $request->file('image_file');
            $filename = time() . '_' . uniqid() . '.' . $file->getClientOriginalExtension();
            $path = $file->storeAs('rooms', $filename, 'public');
            $validated['image'] = '/storage/' . $path;
        }

        // If room_number exists, update it instead of crashing with 422 unique constraint error
        $existing = Room::where('room_number', $validated['room_number'])->first();
        if ($existing) {
            $existing->update($validated);
            return response()->json($existing, 200);
        }

        $room = Room::create($validated);
        return response()->json($room, 201);
    }

    public function show($id)
    {
        $room = Room::where('id', $id)->orWhere('room_number', $id)->firstOrFail();
        return response()->json($room);
    }

    public function update(Request $request, $id)
    {
        $room = Room::where('id', $id)->orWhere('room_number', $id)->first();
        if (!$room) {
            return response()->json(['error' => 'Chambre introuvable'], 404);
        }

        $data = $request->all();

        // If an image file was attached
        if ($request->hasFile('image_file')) {
            $file = $request->file('image_file');
            $filename = time() . '_' . uniqid() . '.' . $file->getClientOriginalExtension();
            $path = $file->storeAs('rooms', $filename, 'public');
            $data['image'] = '/storage/' . $path;
        }

        $room->update($data);
        return response()->json($room);
    }

    public function destroy($id)
    {
        $room = Room::where('id', $id)->orWhere('room_number', $id)->first();
        if ($room) {
            $room->delete();
        }
        return response()->json(['message' => 'Chambre supprimée avec succès']);
    }
}
