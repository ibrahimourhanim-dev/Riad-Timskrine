<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Room;
use App\Models\Reservation;
use App\Models\ClientDemand;
use App\Models\HousekeepingTask;
use App\Models\DiningOrder;
use App\Models\ExcursionBooking;
use App\Models\SpaBooking;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Admin user
        User::updateOrCreate(
            ['email' => 'admin@admin.com'],
            [
                'name' => 'Administrator',
                'password' => Hash::make('admin123'),
            ]
        );

        // Seed Rooms (including 2 distinct Vue Jardin Lits Séparés rooms)
        $rooms = [
            ['room_number' => '101', 'name' => 'Chambre Lits Jumeaux – Vue sur Jardin (N°1)', 'type' => 'Lits Jumeaux', 'price_per_night' => 90.00, 'status' => 'Available', 'current_guest' => null, 'view' => 'Jardin', 'image' => '/images/room-jardin.png'],
            ['room_number' => '102', 'name' => 'Chambre Lits Jumeaux – Vue sur Jardin (N°2)', 'type' => 'Lits Jumeaux', 'price_per_night' => 90.00, 'status' => 'Available', 'current_guest' => null, 'view' => 'Jardin', 'image' => '/images/room-jardin.png'],
            ['room_number' => '103', 'name' => 'Chambre Double – Vue sur Piscine', 'type' => 'Double + Canapé-lit', 'price_per_night' => 120.00, 'status' => 'Available', 'current_guest' => null, 'view' => 'Piscine', 'image' => '/images/room-piscine.png'],
            ['room_number' => '104', 'name' => 'Chambre Double – Vue sur Jardin', 'type' => 'Double + Canapé-lit', 'price_per_night' => 100.00, 'status' => 'Available', 'current_guest' => null, 'view' => 'Jardin', 'image' => '/images/room-jardin.png'],
            ['room_number' => '105', 'name' => 'Chambre Lits Jumeaux – Vue sur Piscine', 'type' => 'Lits Jumeaux', 'price_per_night' => 105.00, 'status' => 'Available', 'current_guest' => null, 'view' => 'Piscine', 'image' => '/images/room-piscine.png'],
            ['room_number' => '106', 'name' => 'Chambre Triple Confort', 'type' => 'Triple (Double + Canapé-lit)', 'price_per_night' => 140.00, 'status' => 'Available', 'current_guest' => null, 'view' => 'Jardin & Vallée', 'image' => '/images/room-familiale.png'],
        ];

        foreach ($rooms as $room) {
            Room::updateOrCreate(['room_number' => $room['room_number']], $room);
        }

        // Seed Reservations
        $reservations = [
            ['booking_code' => 'RES-8041', 'guest_name' => 'Jean Dupont', 'guest_email' => 'jean@example.com', 'guest_phone' => '+33612345678', 'room_name' => 'Chambre Double – Vue sur Piscine', 'check_in' => '2026-12-15', 'check_out' => '2026-12-18', 'guests_count' => 2, 'total_amount' => 360.00, 'status' => 'Confirmed'],
            ['booking_code' => 'RES-8042', 'guest_name' => 'Sophie Martin', 'guest_email' => 'sophie@example.com', 'guest_phone' => '+33687654321', 'room_name' => 'Chambre Triple Confort', 'check_in' => '2026-12-16', 'check_out' => '2026-12-20', 'guests_count' => 3, 'total_amount' => 560.00, 'status' => 'Checked-in'],
        ];

        foreach ($reservations as $res) {
            Reservation::updateOrCreate(['booking_code' => $res['booking_code']], $res);
        }

        // Seed Client Demands
        $demands = [
            ['demand_code' => 'REQ-101', 'guest_name' => 'Jean Dupont (Chambre 103)', 'room_name' => 'Chambre Double – Vue sur Piscine', 'request' => 'Airport Transfer at 14:00 (Marrakech Menara)', 'priority' => 'High', 'status' => 'In Progress'],
            ['demand_code' => 'REQ-102', 'guest_name' => 'Sophie Martin (Chambre 106)', 'room_name' => 'Chambre Triple Confort', 'request' => 'Vegetarian Tajine & Mint Tea served in Garden', 'priority' => 'Medium', 'status' => 'Pending'],
        ];

        foreach ($demands as $demand) {
            ClientDemand::updateOrCreate(['demand_code' => $demand['demand_code']], $demand);
        }

        // Seed Housekeeping
        $housekeeping = [
            ['room_name' => 'Chambre 101 - Lits Jumeaux Jardin N°1', 'staff_name' => 'Aicha', 'status' => 'Cleaned', 'notes' => 'Inspected & ready for check-in'],
            ['room_name' => 'Chambre 102 - Lits Jumeaux Jardin N°2', 'staff_name' => 'Khadija', 'status' => 'Cleaned', 'notes' => 'Inspected & ready for check-in'],
        ];

        foreach ($housekeeping as $hk) {
            HousekeepingTask::updateOrCreate(['room_name' => $hk['room_name']], $hk);
        }

        // Seed Dining
        $dining = [
            ['table_room' => 'Chambre 103 (Vue Piscine)', 'item' => 'Traditional Berber Breakfast & Orange Juice', 'time' => '08:30 AM', 'status' => 'Served'],
            ['table_room' => 'Garden Table 4', 'item' => 'Lamb Tajine with Prunes & Mint Tea', 'time' => '13:15 PM', 'status' => 'Preparing'],
        ];

        foreach ($dining as $d) {
            DiningOrder::create($d);
        }

        // Seed Excursions
        $excursions = [
            ['title' => 'Ourika Waterfalls & Berber Village Hike', 'guest' => 'Jean Dupont (2 persons)', 'date' => 'Tomorrow, 09:00 AM', 'guide' => 'Hassan', 'status' => 'Confirmed'],
        ];

        foreach ($excursions as $exc) {
            ExcursionBooking::create($exc);
        }

        // Seed Spa
        $spa = [
            ['service' => 'Traditional Moroccan Hammam & Argan Scrub', 'guest' => 'Sophie Martin', 'time' => '16:00 PM Today', 'therapist' => 'Fatima', 'status' => 'Confirmed'],
        ];

        foreach ($spa as $s) {
            SpaBooking::create($s);
        }
    }
}
