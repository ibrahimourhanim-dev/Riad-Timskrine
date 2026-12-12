"use client"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { testimonials } from "@/lib/data"
import { useSettings } from "@/lib/settings-context"
import { cn } from "@/lib/utils"
import { ChevronLeft, ChevronRight, Quote } from "lucide-react"
import { useState } from "react"
import { Reveal } from "./reveal"
import { SectionEyebrow } from "./zellige"

export function TestimonialsSection() {
  const settings = useSettings()
  const [index, setIndex] = useState(0)
  const current = testimonials[index]

  const go = (dir: number) =>
    setIndex((i) => (i + dir + testimonials.length) % testimonials.length)

  const initials = current.name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)

  return (
    <section className="relative overflow-hidden bg-primary py-24 text-primary-foreground">
      <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
        <Reveal>
          <div className="flex items-center justify-center gap-2 text-accent">
            <span className="text-sm font-medium uppercase tracking-[0.25em]">
              {settings.testimonials_eyebrow || "Ils nous ont visités"}
            </span>
          </div>

          <div className="mt-8 inline-flex items-center gap-4 rounded-full bg-background/10 px-6 py-3 backdrop-blur">
            <span className="flex size-14 items-center justify-center rounded-full bg-accent font-serif text-2xl font-semibold text-accent-foreground">
              {settings.hotel_rating || "9.1"}
            </span>
            <div className="text-left">
              <p className="font-serif text-xl font-semibold">{settings.testimonials_rating_label || "Exceptionnel"}</p>
              <p className="text-sm text-primary-foreground/70">
                {settings.testimonials_rating_sub || `Basé sur ${settings.hotel_reviews_count || "187"} avis vérifiés`}
              </p>
            </div>
          </div>
        </Reveal>

        <Reveal className="mt-12" delay={100}>
          <Quote className="mx-auto size-10 text-accent/70" />
          <blockquote className="mx-auto mt-6 min-h-32 max-w-2xl text-balance font-serif text-2xl font-medium leading-relaxed md:text-3xl">
            {current.text}
          </blockquote>

          <div className="mt-8 flex items-center justify-center gap-3">
            <Avatar className="size-12 border-2 border-accent/40">
              <AvatarFallback className="bg-secondary text-secondary-foreground">{initials}</AvatarFallback>
            </Avatar>
            <div className="text-left">
              <p className="font-semibold">{current.name}</p>
              <p className="text-sm text-primary-foreground/70">
                {current.country} · {current.date}
              </p>
            </div>
          </div>

          <div className="mt-10 flex items-center justify-center gap-4">
            <button
              onClick={() => go(-1)}
              aria-label="Témoignage précédent"
              className="flex size-11 items-center justify-center rounded-full border border-background/30 text-background transition-colors hover:bg-background/10"
            >
              <ChevronLeft className="size-5" />
            </button>
            <div className="flex gap-2">
              {testimonials.map((t, i) => (
                <button
                  key={t.id}
                  onClick={() => setIndex(i)}
                  aria-label={`Aller au témoignage ${i + 1}`}
                  className={cn(
                    "h-2 rounded-full transition-all",
                    i === index ? "w-8 bg-accent" : "w-2 bg-background/30 hover:bg-background/50",
                  )}
                />
              ))}
            </div>
            <button
              onClick={() => go(1)}
              aria-label="Témoignage suivant"
              className="flex size-11 items-center justify-center rounded-full border border-background/30 text-background transition-colors hover:bg-background/10"
            >
              <ChevronRight className="size-5" />
            </button>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
