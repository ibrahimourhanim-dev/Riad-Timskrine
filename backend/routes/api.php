<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\QuoteRequestController;
use App\Http\Controllers\Api\RoomController;
use App\Http\Controllers\Api\ReservationController;
use App\Http\Controllers\Api\ClientDemandController;
use App\Http\Controllers\Api\HousekeepingController;
use App\Http\Controllers\Api\DiningOrderController;
use App\Http\Controllers\Api\ExcursionBookingController;
use App\Http\Controllers\Api\SpaBookingController;
use App\Http\Controllers\Api\SettingController;
use App\Http\Controllers\Api\GalleryController;

// Public auth route
Route::post('/login', [AuthController::class, 'login']);

// Site General Settings
Route::get('/public/settings', [SettingController::class, 'index']);
Route::post('/public/settings', [SettingController::class, 'update']);
Route::post('/public/settings/upload-image', [SettingController::class, 'uploadImage']);

// Gallery
Route::get('/public/gallery', [GalleryController::class, 'index']);
Route::post('/public/gallery', [GalleryController::class, 'store']);
Route::post('/public/gallery/upload', [GalleryController::class, 'uploadImage']);
Route::post('/public/gallery/reorder', [GalleryController::class, 'reorder']);
Route::put('/public/gallery/{galleryImage}', [GalleryController::class, 'update']);
Route::delete('/public/gallery/{galleryImage}', [GalleryController::class, 'destroy']);

// Public fallback endpoints for Next.js dashboard CRUD
Route::get('/public/rooms', [RoomController::class, 'index']);
Route::post('/public/rooms', [RoomController::class, 'store']);
Route::post('/public/rooms/upload-image', [RoomController::class, 'uploadImage']);
Route::post('/public/rooms/upload-images', [RoomController::class, 'uploadMultipleImages']);
Route::put('/public/rooms/{room}', [RoomController::class, 'update']);
Route::delete('/public/rooms/{room}', [RoomController::class, 'destroy']);
Route::get('/public/rooms/available', [QuoteRequestController::class, 'availableRooms']);

Route::get('/public/reservations', [ReservationController::class, 'index']);
Route::post('/public/reservations', [ReservationController::class, 'store']);
Route::put('/public/reservations/{reservation}', [ReservationController::class, 'update']);
Route::delete('/public/reservations/{reservation}', [ReservationController::class, 'destroy']);

Route::get('/public/demands', [ClientDemandController::class, 'index']);
Route::post('/public/demands', [ClientDemandController::class, 'store']);
Route::put('/public/demands/{id}', [ClientDemandController::class, 'update']);
Route::delete('/public/demands/{id}', [ClientDemandController::class, 'destroy']);

Route::get('/public/housekeeping', [HousekeepingController::class, 'index']);
Route::post('/public/housekeeping', [HousekeepingController::class, 'store']);
Route::put('/public/housekeeping/{id}', [HousekeepingController::class, 'update']);
Route::delete('/public/housekeeping/{id}', [HousekeepingController::class, 'destroy']);

Route::get('/public/dining', [DiningOrderController::class, 'index']);
Route::post('/public/dining', [DiningOrderController::class, 'store']);
Route::put('/public/dining/{id}', [DiningOrderController::class, 'update']);
Route::delete('/public/dining/{id}', [DiningOrderController::class, 'destroy']);

Route::get('/public/experiences', [ExcursionBookingController::class, 'index']);
Route::post('/public/experiences', [ExcursionBookingController::class, 'store']);
Route::put('/public/experiences/{id}', [ExcursionBookingController::class, 'update']);
Route::delete('/public/experiences/{id}', [ExcursionBookingController::class, 'destroy']);

Route::get('/public/spa', [SpaBookingController::class, 'index']);
Route::post('/public/spa', [SpaBookingController::class, 'store']);
Route::put('/public/spa/{id}', [SpaBookingController::class, 'update']);
Route::delete('/public/spa/{id}', [SpaBookingController::class, 'destroy']);

// Quotes public & admin management
Route::get('/quotes', [QuoteRequestController::class, 'index']);
Route::post('/quotes', [QuoteRequestController::class, 'store']);
Route::get('/quotes/unread-count', [QuoteRequestController::class, 'unreadCount']);
Route::patch('/quotes/{quoteRequest}/read', [QuoteRequestController::class, 'markRead']);
Route::delete('/quotes/{id}', [QuoteRequestController::class, 'destroy']);
Route::delete('/public/quotes/{id}', [QuoteRequestController::class, 'destroy']);

// Protected API routes (Sanctum)
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', function (Request $request) {
        return $request->user();
    });

    Route::apiResource('rooms', RoomController::class);
    Route::apiResource('reservations', ReservationController::class);
    Route::apiResource('demands', ClientDemandController::class);
    Route::apiResource('housekeeping', HousekeepingController::class);
    Route::apiResource('dining', DiningOrderController::class);
    Route::apiResource('experiences', ExcursionBookingController::class);
    Route::apiResource('spa', SpaBookingController::class);
});
