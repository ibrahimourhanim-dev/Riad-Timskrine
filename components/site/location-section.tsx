"use client"

import { Clock, Mail, MapPin, Phone } from "lucide-react"
import { Reveal } from "./reveal"
import { SectionEyebrow } from "./zellige"

const contactInfo = [
  { icon: MapPin, label: "Adresse", value: "Riad Timskrine, Route de l'Ourika, Timskrine 42452, Marrakech" },
  { icon: Phone, label: "Téléphone", value: "+212 5 24 00 00 00" },
  { icon: Mail, label: "Email", value: "contact@riad-timskrine.com" },
  { icon: Clock, label: "Réception", value: "Ouvert 7j/7, de 8h à 22h" },
]

export function LocationSection() {
  return (
    <section id="contact" className="bg-background py-16 border-t border-border/40">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="text-center">
          <SectionEyebrow>Accès &amp; Contact</SectionEyebrow>
          <h2 className="mt-4 text-balance font-serif text-3xl font-semibold text-foreground md:text-4xl">
            Venez nous rendre visite
          </h2>
          <p className="mx-auto mt-2 max-w-2xl text-pretty leading-relaxed text-muted-foreground text-sm">
            Au cœur de la vallée de l&apos;Ourika, Route de l&apos;Ourika, Timskrine — à 35 minutes de Marrakech.
          </p>
        </Reveal>

        <div className="mt-10 grid gap-8 lg:grid-cols-2">
          {/* Contact info cards */}
          <Reveal>
            <div className="grid gap-4 sm:grid-cols-2">
              {contactInfo.map((info) => (
                <div key={info.label} className="rounded-2xl border border-border bg-card p-5 shadow-sm">
                  <div className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <info.icon className="size-5" />
                  </div>
                  <p className="mt-3 text-sm font-semibold text-foreground">{info.label}</p>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{info.value}</p>
                </div>
              ))}
            </div>

            {/* Google Maps link button */}
            <a
              href="https://www.google.com/maps/search/Riad+Timskrine+Route+de+l'ourika+Timskrine+42452"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/5 px-5 py-2.5 text-sm font-medium text-primary transition-colors hover:bg-primary/10"
            >
              <MapPin className="size-4" />
              Ouvrir dans Google Maps
            </a>
          </Reveal>

          {/* Embedded map — exact address */}
          <Reveal delay={120}>
            <div className="relative h-full min-h-[380px] overflow-hidden rounded-2xl border border-border shadow-sm">
              <iframe
                title="Localisation exacte du Riad Timskrine — Route de l'Ourika, Timskrine 42452"
                src="https://www.google.com/maps?q=Riad+Timskrine,+Route+de+l%27ourika,+Timskrine+42452&z=16&output=embed"
                className="size-full min-h-[380px]"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
