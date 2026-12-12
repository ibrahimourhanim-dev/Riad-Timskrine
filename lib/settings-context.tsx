"use client"

import React, { createContext, useContext, useEffect, useState } from "react"
import { getSettings } from "./api"

export interface SiteSettings {
  // Hotel & General Info
  hotel_name: string
  hotel_tagline: string
  hotel_address: string
  hotel_phone: string
  hotel_whatsapp: string
  hotel_email: string
  hotel_reception_hours: string
  hotel_google_maps_url: string
  hotel_rating: string
  hotel_reviews_count: string
  hotel_logo: string
  hotel_currency: string

  // Hero Section
  hero_eyebrow: string
  hero_title: string
  hero_subtitle: string
  hero_image: string
  hero_cta_primary_text: string
  hero_cta_primary_link: string
  hero_cta_secondary_text: string
  hero_cta_secondary_link: string
  hero_location_badge: string

  // About Section
  about_eyebrow: string
  about_title: string
  about_paragraph_1: string
  about_paragraph_2: string
  about_image: string
  about_badge_years: string
  about_badge_text: string
  about_h1_title: string
  about_h1_text: string
  about_h2_title: string
  about_h2_text: string
  about_h3_title: string
  about_h3_text: string

  // Rooms Section
  rooms_eyebrow: string
  rooms_title: string
  rooms_subtitle: string

  // Amenities Section
  amenities_eyebrow: string
  amenities_title: string
  amenities_subtitle: string

  // Gallery Section
  gallery_eyebrow: string
  gallery_title: string

  // Testimonials Section
  testimonials_eyebrow: string
  testimonials_title: string
  testimonials_rating_label: string
  testimonials_rating_sub: string

  // Dining Section
  dining_eyebrow: string
  dining_title: string
  dining_subtitle: string
  dining_menu_image: string

  // Demands Section
  demands_eyebrow: string
  demands_title: string
  demands_subtitle: string
  demands_image: string

  // Booking & Devis Section
  booking_eyebrow: string
  booking_title: string
  booking_subtitle: string

  // Footer Section
  footer_description: string
  footer_instagram: string
  footer_facebook: string
  footer_tripadvisor: string
  footer_copyright: string

  [key: string]: any
}

export const DEFAULT_SETTINGS: SiteSettings = {
  // Hotel & General
  hotel_name: "Riad Timskrine",
  hotel_tagline: "Vallée de l'Ourika · Marrakech",
  hotel_address: "Riad Timskrine, Route de l'Ourika, Timskrine 42452, Marrakech",
  hotel_phone: "+212 5 24 00 00 00",
  hotel_whatsapp: "+212 6 00 00 00 00",
  hotel_email: "contact@riad-timskrine.com",
  hotel_reception_hours: "Ouvert 7j/7, de 8h à 22h",
  hotel_google_maps_url: "https://www.google.com/maps/search/Riad+Timskrine+Route+de+l'ourika+Timskrine+42452",
  hotel_rating: "9.1",
  hotel_reviews_count: "187",
  hotel_logo: "/images/logo.png",
  hotel_currency: "EUR",

  // Hero Section
  hero_eyebrow: "Vallée de l'Ourika",
  hero_title: "Riad Timskrine",
  hero_subtitle: "Un havre de paix dans la vallée de l'Ourika, au pied de l'Atlas — à seulement 35 minutes de Marrakech.",
  hero_image: "/images/hero-riad.png",
  hero_cta_primary_text: "Réserver mon séjour",
  hero_cta_primary_link: "#contact",
  hero_cta_secondary_text: "Découvrir les chambres",
  hero_cta_secondary_link: "#chambres",
  hero_location_badge: "Route de l'Ourika, à 35 km de Marrakech",

  // About Section
  about_eyebrow: "À propos",
  about_title: "Un refuge authentique entre jardins et montagnes",
  about_paragraph_1: "Niché dans la verdoyante vallée de l'Ourika, le Riad Timskrine vous accueille dans un cadre d'exception, entre jardins luxuriants, oliviers centenaires et sommets enneigés de l'Atlas. Un lieu pensé comme une parenthèse hors du temps, à seulement 35 minutes de l'effervescence de Marrakech.",
  about_paragraph_2: "Ici, l'art de vivre marocain se conjugue au calme de la nature. Savourez une cuisine maison préparée avec des produits du terroir, détendez-vous au bord de la piscine face aux montagnes, et laissez-vous porter par l'hospitalité sincère de notre équipe.",
  about_image: "/images/about-riad.png",
  about_badge_years: "15 ans",
  about_badge_text: "d'hospitalité",
  about_h1_title: "35 min de Marrakech",
  about_h1_text: "Le calme de la campagne, à deux pas de la ville rouge.",
  about_h2_title: "Au pied de l'Atlas",
  about_h2_text: "Des panoramas de montagnes à couper le souffle.",
  about_h3_title: "Hospitalité marocaine",
  about_h3_text: "Un accueil chaleureux et un service attentionné.",

  // Rooms Section
  rooms_eyebrow: "Nos chambres",
  rooms_title: "Des espaces pensés pour votre repos",
  rooms_subtitle: "Quatre chambres uniques, décorées dans le respect des traditions marocaines, alliant confort moderne et authenticité.",

  // Amenities Section
  amenities_eyebrow: "Le confort du riad",
  amenities_title: "Équipements & services",
  amenities_subtitle: "Tout est réuni pour faire de votre séjour un moment de sérénité absolue.",

  // Gallery Section
  gallery_eyebrow: "Galerie",
  gallery_title: "L'âme du riad en images",

  // Testimonials Section
  testimonials_eyebrow: "Ils nous ont visités",
  testimonials_title: "Ce que nos hôtes disent de nous",
  testimonials_rating_label: "Exceptionnel",
  testimonials_rating_sub: "Basé sur 187 avis vérifiés",

  // Dining Section
  dining_eyebrow: "Restaurant",
  dining_title: "Notre Menu",
  dining_subtitle: "Découvrez nos plats traditionnels et commandez directement depuis votre chambre ou table.",
  dining_menu_image: "",

  // Demands Section
  demands_eyebrow: "Service Client",
  demands_title: "Vos Demandes Spéciales",
  demands_subtitle: "Besoin de serviettes supplémentaires, d'un nettoyage ou d'une demande particulière ? Nous sommes à votre écoute.",
  demands_image: "",

  // Booking & Devis Section
  booking_eyebrow: "Réservation & Contact",
  booking_title: "Demandez votre devis",
  booking_subtitle: "Sélectionnez une chambre disponible, choisissez vos dates et recevez votre devis personnalisé sous 24h.",

  // Footer Section
  footer_description: "Un havre de paix au cœur de la vallée de l'Ourika, à 35 minutes de Marrakech. Chambres de charme, cuisine traditionnelle et piscine face à l'Atlas.",
  footer_instagram: "https://instagram.com",
  footer_facebook: "https://facebook.com",
  footer_tripadvisor: "https://tripadvisor.com",
  footer_copyright: "© 2026 Riad Timskrine. Tous droits réservés.",
}

interface SettingsContextType {
  settings: SiteSettings
  loading: boolean
  reloadSettings: () => Promise<void>
}

const SettingsContext = createContext<SettingsContextType>({
  settings: DEFAULT_SETTINGS,
  loading: false,
  reloadSettings: async () => {},
})

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS)
  const [loading, setLoading] = useState(true)

  const reloadSettings = async () => {
    try {
      const data = await getSettings()
      if (data && typeof data === "object" && !Array.isArray(data)) {
        setSettings((prev) => ({ ...prev, ...data }))
      }
    } catch {
      // Ignore network errors, default fallback stays active
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    reloadSettings()
  }, [])

  return (
    <SettingsContext.Provider value={{ settings, loading, reloadSettings }}>
      {children}
    </SettingsContext.Provider>
  )
}

export function useSettings() {
  const context = useContext(SettingsContext)
  return context.settings
}

export function useSettingsContext() {
  return useContext(SettingsContext)
}
