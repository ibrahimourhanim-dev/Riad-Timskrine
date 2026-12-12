<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Setting;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class SettingController extends Controller
{
    /**
     * Default landing page and hotel settings
     */
    public static function defaults(): array
    {
        return [
            // Hotel & General
            'hotel_name' => 'Riad Timskrine',
            'hotel_tagline' => 'Vallée de l\'Ourika · Marrakech',
            'hotel_address' => 'Riad Timskrine, Route de l\'Ourika, Timskrine 42452, Marrakech',
            'hotel_phone' => '+212 5 24 00 00 00',
            'hotel_whatsapp' => '+212 6 00 00 00 00',
            'hotel_email' => 'contact@riad-timskrine.com',
            'hotel_reception_hours' => 'Ouvert 7j/7, de 8h à 22h',
            'hotel_google_maps_url' => 'https://www.google.com/maps/search/Riad+Timskrine+Route+de+l\'ourika+Timskrine+42452',
            'hotel_rating' => '9.1',
            'hotel_reviews_count' => '187',
            'hotel_logo' => '/images/logo.png',
            'hotel_currency' => 'EUR',

            // Hero Section
            'hero_eyebrow' => 'Vallée de l\'Ourika',
            'hero_title' => 'Riad Timskrine',
            'hero_subtitle' => 'Un havre de paix dans la vallée de l\'Ourika, au pied de l\'Atlas — à seulement 35 minutes de Marrakech.',
            'hero_image' => '/images/hero-riad.png',
            'hero_cta_primary_text' => 'Réserver mon séjour',
            'hero_cta_primary_link' => '#contact',
            'hero_cta_secondary_text' => 'Découvrir les chambres',
            'hero_cta_secondary_link' => '#chambres',
            'hero_location_badge' => 'Route de l\'Ourika, à 35 km de Marrakech',

            // About Section
            'about_eyebrow' => 'À propos',
            'about_title' => 'Un refuge authentique entre jardins et montagnes',
            'about_paragraph_1' => 'Niché dans la verdoyante vallée de l\'Ourika, le Riad Timskrine vous accueille dans un cadre d\'exception, entre jardins luxuriants, oliviers centenaires et sommets enneigés de l\'Atlas. Un lieu pensé comme une parenthèse hors du temps, à seulement 35 minutes de l\'effervescence de Marrakech.',
            'about_paragraph_2' => 'Ici, l\'art de vivre marocain se conjugue au calme de la nature. Savourez une cuisine maison préparée avec des produits du terroir, détendez-vous au bord de la piscine face aux montagnes, et laissez-vous porter par l\'hospitalité sincère de notre équipe.',
            'about_image' => '/images/about-riad.png',
            'about_badge_years' => '15 ans',
            'about_badge_text' => 'd\'hospitalité',
            'about_h1_title' => '35 min de Marrakech',
            'about_h1_text' => 'Le calme de la campagne, à deux pas de la ville rouge.',
            'about_h2_title' => 'Au pied de l\'Atlas',
            'about_h2_text' => 'Des panoramas de montagnes à couper le souffle.',
            'about_h3_title' => 'Hospitalité marocaine',
            'about_h3_text' => 'Un accueil chaleureux et un service attentionné.',

            // Rooms Section
            'rooms_eyebrow' => 'Nos chambres',
            'rooms_title' => 'Des espaces pensés pour votre repos',
            'rooms_subtitle' => 'Quatre chambres uniques, décorées dans le respect des traditions marocaines, alliant confort moderne et authenticité.',

            // Amenities Section
            'amenities_eyebrow' => 'Le confort du riad',
            'amenities_title' => 'Équipements & services',
            'amenities_subtitle' => 'Tout est réuni pour faire de votre séjour un moment de sérénité absolue.',

            // Gallery Section
            'gallery_eyebrow' => 'Galerie',
            'gallery_title' => 'L\'âme du riad en images',

            // Testimonials Section
            'testimonials_eyebrow' => 'Ils nous ont visités',
            'testimonials_title' => 'Ce que nos hôtes disent de nous',
            'testimonials_rating_label' => 'Exceptionnel',
            'testimonials_rating_sub' => 'Basé sur 187 avis vérifiés',

            // Booking & Devis Section
            'booking_eyebrow' => 'Réservation & Contact',
            'booking_title' => 'Demandez votre devis',
            'booking_subtitle' => 'Sélectionnez une chambre disponible, choisissez vos dates et recevez votre devis personnalisé sous 24h.',

            // Dining Section
            'dining_eyebrow' => 'Restaurant',
            'dining_title' => 'Notre Menu',
            'dining_subtitle' => 'Découvrez nos plats traditionnels et commandez directement depuis votre chambre ou table.',
            'dining_menu_image' => '',

            // Demands Section
            'demands_eyebrow' => 'Service Client',
            'demands_title' => 'Vos Demandes Spéciales',
            'demands_subtitle' => 'Besoin de serviettes supplémentaires, d\'un nettoyage ou d\'une demande particulière ? Nous sommes à votre écoute.',
            'demands_image' => '',

            // Footer Section
            'footer_description' => 'Un havre de paix au cœur de la vallée de l\'Ourika, à 35 minutes de Marrakech. Chambres de charme, cuisine traditionnelle et piscine face à l\'Atlas.',
            'footer_instagram' => 'https://instagram.com',
            'footer_facebook' => 'https://facebook.com',
            'footer_tripadvisor' => 'https://tripadvisor.com',
            'footer_copyright' => '© 2026 Riad Timskrine. Tous droits réservés.',
        ];
    }

    /**
     * Get all site settings
     */
    public function index()
    {
        $defaults = self::defaults();
        $stored = Setting::all()->pluck('value', 'key')->toArray();

        // Decode JSON values if necessary
        $merged = $defaults;
        foreach ($stored as $k => $v) {
            $decoded = json_decode($v, true);
            $merged[$k] = (json_last_error() === JSON_ERROR_NONE && is_array($decoded)) ? $decoded : $v;
        }

        return response()->json($merged);
    }

    /**
     * Update settings in bulk
     */
    public function update(Request $request)
    {
        $payload = $request->all();

        foreach ($payload as $key => $value) {
            if (is_string($key)) {
                $valToStore = is_array($value) || is_object($value) 
                    ? json_encode($value, JSON_UNESCAPED_UNICODE) 
                    : (string)$value;

                Setting::updateOrCreate(
                    ['key' => $key],
                    ['value' => $valToStore]
                );
            }
        }

        return $this->index();
    }

    /**
     * Upload an image for setting (e.g. Hero, About, Logo)
     */
    public function uploadImage(Request $request)
    {
        $request->validate([
            'image' => 'required|image|mimes:jpeg,png,jpg,gif,webp|max:12288',
        ]);

        if ($request->hasFile('image')) {
            $file = $request->file('image');
            $filename = time() . '_' . Str::slug(pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME)) . '.' . $file->getClientOriginalExtension();
            
            $path = $file->storeAs('settings', $filename, 'public');

            return response()->json([
                'success' => true,
                'url' => '/storage/' . $path,
                'message' => 'Image téléversée avec succès.'
            ]);
        }

        return response()->json([
            'success' => false,
            'error' => 'Aucun fichier image trouvé.'
        ], 400);
    }
}
