"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useSettings } from "@/lib/settings-context"
import { Camera, Mail, MapPin, MessageCircle, Phone, Send } from "lucide-react"
import { toast } from "sonner"
import { ZelligeStar } from "./zellige"

const siteMap = [
  { href: "#accueil", label: "Accueil" },
  { href: "#chambres", label: "Chambres" },
  { href: "#galerie", label: "Galerie" },
  { href: "#activites", label: "Activités" },
  { href: "#contact", label: "Contact" },
]

export function SiteFooter() {
  const settings = useSettings()

  const socials = [
    { icon: Camera, label: "Instagram", href: settings.footer_instagram || "#" },
    { icon: MessageCircle, label: "Facebook", href: settings.footer_facebook || "#" },
    { icon: Send, label: "TripAdvisor", href: settings.footer_tripadvisor || "#" },
  ]

  function handleNewsletter(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    e.currentTarget.reset()
    toast.success("Inscription confirmée", {
      description: "Vous recevrez nos actualités et offres saisonnières.",
    })
  }

  return (
    <footer className="bg-sidebar text-sidebar-foreground">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-4 lg:px-8">
        <div className="lg:col-span-1">
          <div className="flex items-center gap-3">
            <img
              src="/images/logo.png"
              alt={`Logo ${settings.hotel_name || "Riad Timskrine"}`}
              className="h-14 w-14 rounded-full object-cover border-2 border-accent/40 shadow-lg"
            />
            <div>
              <span className="font-serif text-2xl font-semibold block leading-tight">
                {settings.hotel_name || "Riad Timskrine"}
              </span>
              <span className="text-[10px] tracking-[0.2em] uppercase text-accent font-sans">
                {settings.hotel_tagline || "Ourika · Marrakech"}
              </span>
            </div>
          </div>
          <p className="mt-4 text-pretty text-sm leading-relaxed text-sidebar-foreground/70">
            {settings.footer_description ||
              "Un havre de paix dans la vallée de l'Ourika, au pied de l'Atlas. Vivez l'hospitalité marocaine authentique à 35 minutes de Marrakech."}
          </p>
          <div className="mt-6 flex gap-3">
            {socials.map((s) => (
              <a
                key={s.label}
                href={s.href}
                aria-label={s.label}
                className="flex size-10 items-center justify-center rounded-full bg-sidebar-accent text-sidebar-foreground/80 transition-colors hover:bg-accent hover:text-accent-foreground"
              >
                <s.icon className="size-5" />
              </a>
            ))}
          </div>
        </div>

        <div>
          <h3 className="font-serif text-lg font-semibold text-accent">Plan du site</h3>
          <ul className="mt-4 flex flex-col gap-2.5 text-sm">
            {siteMap.map((l) => (
              <li key={l.href}>
                <a href={l.href} className="text-sidebar-foreground/70 transition-colors hover:text-accent">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="font-serif text-lg font-semibold text-accent">Contact</h3>
          <ul className="mt-4 flex flex-col gap-3 text-sm text-sidebar-foreground/70">
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 size-4 shrink-0 text-accent" />
              {settings.hotel_address || "Route de l'Ourika, Vallée de l'Ourika, Marrakech"}
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="size-4 shrink-0 text-accent" />
              {settings.hotel_phone || "+212 5 24 00 00 00"}
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="size-4 shrink-0 text-accent" />
              {settings.hotel_email || "contact@riad-timskrine.com"}
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-serif text-lg font-semibold text-accent">Newsletter</h3>
          <p className="mt-4 text-sm text-sidebar-foreground/70">
            Recevez nos offres et actualités saisonnières.
          </p>
          <form onSubmit={handleNewsletter} className="mt-4 flex flex-col gap-3">
            <Input
              type="email"
              required
              placeholder="Votre email"
              aria-label="Votre adresse email"
              className="border-sidebar-border bg-sidebar-accent text-sidebar-foreground placeholder:text-sidebar-foreground/50"
            />
            <Button type="submit" className="h-10 rounded-full">
              S&apos;inscrire
            </Button>
          </form>
        </div>
      </div>

      <div className="border-t border-sidebar-border">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-6 text-xs text-sidebar-foreground/60 sm:flex-row sm:px-6 lg:px-8">
          <p>
            {settings.footer_copyright ||
              `© ${new Date().getFullYear()} ${settings.hotel_name || "Riad Timskrine"}. Tous droits réservés.`}
          </p>
          <div className="flex items-center gap-2 text-sidebar-foreground/40">
            <span className="h-px w-8 bg-sidebar-border" />
            <ZelligeStar className="size-4 text-accent/60" />
            <span className="h-px w-8 bg-sidebar-border" />
          </div>
          <p>
            Conçu avec soin dans la vallée de l&apos;Ourika ·{" "}
            <a href="/dashboard" className="hover:text-accent">
              Espace propriétaire
            </a>
          </p>
        </div>
      </div>
    </footer>
  )
}
