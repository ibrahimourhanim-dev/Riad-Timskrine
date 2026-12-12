<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\GalleryImage;
use Illuminate\Http\Request;

class GalleryController extends Controller
{
    public function index()
    {
        return response()->json(GalleryImage::orderBy('sort_order')->orderBy('id')->get());
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'src'        => 'required|string',
            'alt'        => 'nullable|string|max:255',
            'span'       => 'nullable|string|max:100',
            'sort_order' => 'nullable|integer',
        ]);

        $image = GalleryImage::create([
            'src'        => $data['src'],
            'alt'        => $data['alt'] ?? '',
            'span'       => $data['span'] ?? 'col-span-1 row-span-1',
            'sort_order' => $data['sort_order'] ?? 0,
        ]);

        return response()->json(['success' => true, 'image' => $image], 201);
    }

    public function update(Request $request, GalleryImage $galleryImage)
    {
        $data = $request->validate([
            'src'        => 'nullable|string',
            'alt'        => 'nullable|string|max:255',
            'span'       => 'nullable|string|max:100',
            'sort_order' => 'nullable|integer',
        ]);

        $galleryImage->update($data);
        return response()->json(['success' => true, 'image' => $galleryImage]);
    }

    public function destroy(GalleryImage $galleryImage)
    {
        $galleryImage->delete();
        return response()->json(['success' => true]);
    }

    public function uploadImage(Request $request)
    {
        $request->validate([
            'image' => 'required|image|mimes:jpeg,png,jpg,webp,avif,gif,svg|max:10240',
        ]);

        if ($request->hasFile('image')) {
            $file = $request->file('image');
            $filename = time() . '_' . uniqid() . '.' . $file->getClientOriginalExtension();
            $path = $file->storeAs('gallery', $filename, 'public');
            $fullUrl = asset('storage/' . $path);

            return response()->json([
                'success'  => true,
                'url'      => $fullUrl,
                'full_url' => $fullUrl,
            ], 201);
        }

        return response()->json(['error' => 'Aucune image reçue'], 400);
    }

    public function reorder(Request $request)
    {
        $request->validate([
            'order'   => 'required|array',
            'order.*' => 'integer',
        ]);

        foreach ($request->order as $sortOrder => $id) {
            GalleryImage::where('id', $id)->update(['sort_order' => $sortOrder]);
        }

        return response()->json(['success' => true]);
    }
}
