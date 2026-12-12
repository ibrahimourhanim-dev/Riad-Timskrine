"use client"

import { MapPin, Mountain, Sparkles } from "lucide-react"
import { useSettings } from "@/lib/settings-context"
import { getRoomImageUrl } from "@/lib/api"
import { Reveal } from "./reveal"
import { SectionEyebrow } from "./zellige"

export function AboutSection() {
  const settings = useSettings()

  const highlights = [
    {
      icon: MapPin,
      title: settings.about_h1_title || "35 min de Marrakech",
      text: settings.about_h1_text || "Le calme de la campagne, à deux pas de la ville rouge.",
    },
    {
      icon: Mountain,
      title: settings.about_h2_title || "Au pied de l'Atlas",
      text: settings.about_h2_text || "Des panoramas de montagnes à couper le souffle.",
    },
    {
      icon: Sparkles,
      title: settings.about_h3_title || "Hospitalité marocaine",
      text: settings.about_h3_text || "Un accueil chaleureux et un service attentionné.",
    },
  ]

  return (
    <section id="apropos" className="bg-background py-24">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8">
        <Reveal className="order-2 lg:order-1">
          <div className="relative">
            <img
              src={getRoomImageUrl(settings.about_image, "/images/about-riad.png")}
              alt="Cour intérieure du riad avec fontaine et zellige"
              className="aspect-4/5 w-full rounded-2xl object-cover shadow-xl"
            />
            <div className="absolute -bottom-6 -right-4 hidden rounded-xl bg-primary px-6 py-5 text-primary-foreground shadow-lg sm:block">
              <p className="font-serif text-4xl font-semibold leading-none">{settings.about_badge_years || "15 ans"}</p>
              <p className="mt-1 text-sm text-primary-foreground/80">{settings.about_badge_text || "d'hospitalité"}</p>
            </div>
          </div>
        </Reveal>

        <Reveal className="order-1 lg:order-2" delay={100}>
          <div className="text-left">
            <SectionEyebrow>{settings.about_eyebrow || "À propos"}</SectionEyebrow>
            <h2 className="mt-4 text-balance font-serif text-4xl font-semibold text-foreground md:text-5xl">
              {settings.about_title || "Un refuge authentique entre jardins et montagnes"}
            </h2>
            <div className="mt-6 flex flex-col gap-4 text-pretty leading-relaxed text-muted-foreground">
              <p>
                {settings.about_paragraph_1 ||
                  "Niché dans la verdoyante vallée de l'Ourika, le Riad Timskrine vous accueille dans un cadre d'exception, entre jardins luxuriants, oliviers centenaires et sommets enneigés de l'Atlas. Un lieu pensé comme une parenthèse hors du temps, à seulement 35 minutes de l'effervescence de Marrakech."}
              </p>
              <p>
                {settings.about_paragraph_2 ||
                  "Ici, l'art de vivre marocain se conjugue au calme de la nature. Savourez une cuisine maison préparée avec des produits du terroir, détendez-vous au bord de la piscine face aux montagnes, et laissez-vous porter par l'hospitalité sincère de notre équipe."}
              </p>
            </div>

            <div className="mt-8 grid gap-6 sm:grid-cols-3">
              {highlights.map((h) => (
                <div key={h.title} className="flex flex-col gap-2">
                  <div className="flex size-11 items-center justify-center rounded-full bg-secondary/10 text-secondary">
                    <h.icon className="size-5" />
                  </div>
                  <p className="font-serif text-lg font-semibold text-foreground">{h.title}</p>
                  <p className="text-sm leading-relaxed text-muted-foreground">{h.text}</p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
