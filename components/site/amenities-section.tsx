"use client"

import { amenities } from "@/lib/data"
import { useSettings } from "@/lib/settings-context"
import {
  Baby,
  Car,
  Flame,
  Snowflake,
  Sun,
  Trees,
  UtensilsCrossed,
  Waves,
  Wifi,
  type LucideIcon,
} from "lucide-react"
import { Reveal } from "./reveal"
import { SectionEyebrow, ZelligeDivider } from "./zellige"

const iconMap: Record<string, LucideIcon> = {
  Waves,
  Baby,
  Trees,
  Sun,
  Flame,
  Wifi,
  Car,
  UtensilsCrossed,
  Snowflake,
}

export function AmenitiesSection() {
  const settings = useSettings()

  return (
    <section className="bg-secondary/8 py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="text-center">
          <SectionEyebrow>{settings.amenities_eyebrow || "Le confort du riad"}</SectionEyebrow>
          <h2 className="mt-4 text-balance font-serif text-4xl font-semibold text-foreground md:text-5xl">
            {settings.amenities_title || "Équipements & services"}
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-pretty leading-relaxed text-muted-foreground">
            {settings.amenities_subtitle || "Tout est réuni pour faire de votre séjour un moment de sérénité absolue."}
          </p>
          <ZelligeDivider className="mt-8" />
        </Reveal>

        <div className="mt-14 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-3">
          {amenities.map((item, i) => {
            const Icon = iconMap[item.icon]
            return (
              <Reveal key={item.label} delay={i * 60}>
                <div className="group flex items-center gap-4 rounded-xl border border-border bg-card px-5 py-5 transition-all duration-300 hover:-translate-y-1 hover:border-accent/50 hover:shadow-md">
                  <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                    {Icon ? <Icon className="size-5" /> : null}
                  </div>
                  <span className="font-medium text-foreground">{item.label}</span>
                </div>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}
