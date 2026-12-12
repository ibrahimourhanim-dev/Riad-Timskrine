"use client"

import { Button } from "@/components/ui/button"
import { useSettings } from "@/lib/settings-context"
import { getRoomImageUrl } from "@/lib/api"
import { MapPin, Star } from "lucide-react"
import { ZelligeStar } from "./zellige"

export function Hero() {
  const settings = useSettings()

  return (
    <section id="accueil" className="relative flex min-h-screen items-center justify-center overflow-hidden">
      <img
        src={getRoomImageUrl(settings.hero_image, "/images/hero-riad.png")}
        alt={`Vue du ${settings.hotel_name || "Riad Timskrine"} face aux montagnes de l'Atlas`}
        className="absolute inset-0 size-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/40 to-black/65" />

      <div className="relative mx-auto max-w-3xl px-4 py-32 text-center text-background">
        <div className="animate-fade-in-up flex items-center justify-center gap-2 text-accent">
          <span className="h-px w-10 bg-accent/70" />
          <ZelligeStar className="size-5" />
          <span className="text-sm font-medium uppercase tracking-[0.25em]">
            {settings.hero_eyebrow || "Vallée de l'Ourika"}
          </span>
          <ZelligeStar className="size-5" />
          <span className="h-px w-10 bg-accent/70" />
        </div>

        <h1
          className="animate-fade-in-up mt-6 text-balance font-serif text-5xl font-semibold leading-[1.05] sm:text-6xl md:text-7xl"
          style={{ animationDelay: "120ms" }}
        >
          {settings.hero_title || settings.hotel_name || "Riad Timskrine"}
        </h1>

        <p
          className="animate-fade-in-up mx-auto mt-6 max-w-xl text-pretty text-lg text-background/90 md:text-xl"
          style={{ animationDelay: "240ms" }}
        >
          {settings.hero_subtitle ||
            "Un havre de paix dans la vallée de l'Ourika, au pied de l'Atlas — à seulement 35 minutes de Marrakech."}
        </p>

        <div
          className="animate-fade-in-up mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row"
          style={{ animationDelay: "360ms" }}
        >
          <Button
            className="h-12 rounded-full px-8 text-base shadow-lg"
            render={<a href={settings.hero_cta_primary_link || "#contact"}>{settings.hero_cta_primary_text || "Réserver mon séjour"}</a>}
          />
          <Button
            variant="outline"
            className="h-12 rounded-full border-background/40 bg-background/10 px-8 text-base text-background backdrop-blur hover:bg-background/20 hover:text-background"
            render={<a href={settings.hero_cta_secondary_link || "#chambres"}>{settings.hero_cta_secondary_text || "Découvrir les chambres"}</a>}
          />
        </div>

        <div
          className="animate-fade-in-up mt-12 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-sm text-background/90"
          style={{ animationDelay: "480ms" }}
        >
          <span className="inline-flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-accent px-2.5 py-1 font-semibold text-accent-foreground">
              <Star className="size-3.5 fill-current" />
              {settings.hotel_rating || "9.1"}
            </span>
            <span>Exceptionnel · {settings.hotel_reviews_count || "187"} avis</span>
          </span>
          <span className="inline-flex items-center gap-2">
            <MapPin className="size-4 text-accent" />
            {settings.hero_location_badge || "Route de l'Ourika, à 35 km de Marrakech"}
          </span>
        </div>
      </div>
    </section>
  )
}
