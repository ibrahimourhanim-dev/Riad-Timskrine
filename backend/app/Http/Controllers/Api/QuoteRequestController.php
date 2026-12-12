<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Mail\QuoteRequestMail;
use App\Models\QuoteRequest;
use App\Models\Room;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;

class QuoteRequestController extends Controller
{
    /**
     * Store a new quote request, save to DB, and send admin email.
     */
    public function store(Request $request)
    {
        // Auto fill room_name if missing
        if (empty($request->room_name) && !empty($request->room_id)) {
            $foundRoom = Room::where('id', $request->room_id)
                ->orWhere('room_number', $request->room_id)
                ->first();
            if ($foundRoom) {
                $request->merge(['room_name' => $foundRoom->name]);
            } else {
                $request->merge(['room_name' => 'Chambre ' . $request->room_id]);
            }
        }

        $validated = $request->validate([
            'guest_name'   => 'required|string|max:120',
            'guest_email'  => 'required|email|max:150',
            'guest_phone'  => 'nullable|string|max:30',
            'room_id'      => 'required|string',
            'room_name'    => 'required|string',
            'check_in'     => 'required|date',
            'check_out'    => 'required|date',
            'guests_count' => 'required|integer|min:1|max:8',
            'message'      => 'nullable|string|max:800',
        ]);

        // Save to database
        $quote = QuoteRequest::create($validated);

        // Send email to admin Gmail
        try {
            Mail::to(config('mail.admin_address', env('ADMIN_EMAIL', 'admin@riadtimskrine.com')))
                ->send(new QuoteRequestMail($quote));
        } catch (\Exception $e) {
            // Log but don't fail the request if email fails
            \Log::error('Failed to send quote email: ' . $e->getMessage());
        }

        return response()->json([
            'success' => true,
            'message' => 'Votre demande de devis a bien été reçue. Nous vous répondrons sous 24h.',
            'quote_id' => $quote->id,
        ], 201);
    }

    /**
     * Return all quote requests for admin dashboard (sorted by unread first).
     */
    public function index()
    {
        $quotes = QuoteRequest::orderBy('is_read')->orderByDesc('created_at')->get();
        $unread = QuoteRequest::where('is_read', false)->count();

        return response()->json([
            'quotes' => $quotes,
            'unread_count' => $unread,
        ]);
    }

    /**
     * Mark a quote request as read.
     */
    public function markRead(QuoteRequest $quoteRequest)
    {
        $quoteRequest->update(['is_read' => true]);
        return response()->json(['success' => true]);
    }

    /**
     * Return only unread count (for notification badge polling).
     */
    public function unreadCount()
    {
        return response()->json([
            'unread_count' => QuoteRequest::where('is_read', false)->count(),
        ]);
    }

    /**
     * Return available rooms list (status = disponible).
     */
    public function availableRooms()
    {
        $available = Room::where('status', 'Available')->get();
        return response()->json($available);
    }

    public function destroy($id)
    {
        $quote = QuoteRequest::findOrFail($id);
        $quote->delete();
        return response()->json(['message' => 'Quote deleted successfully']);
    }
}
