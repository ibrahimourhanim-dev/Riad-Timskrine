"use client"

import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { useSettings } from "@/lib/settings-context"
import { cn } from "@/lib/utils"
import { Menu } from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"
import { ZelligeStar } from "./zellige"

const navLinks = [
  { href: "#accueil", label: "Accueil" },
  { href: "#chambres", label: "Chambres" },
  { href: "#devis", label: "Réservation" },
  { href: "#galerie", label: "Galerie" },
  { href: "#contact", label: "Contact" },
]


export function SiteHeader() {
  const settings = useSettings()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-500",
        scrolled
          ? "bg-background/95 shadow-sm backdrop-blur supports-[backdrop-filter]:bg-background/85 py-3"
          : "bg-transparent py-5",
      )}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="#accueil" className="flex items-center gap-3 group">
          <img
            src="/images/logo.png"
            alt="Logo Riad Timskrine"
            className="h-11 w-11 rounded-full object-cover border-2 border-accent/60 shadow-md transition-transform duration-300 group-hover:scale-105"
          />
          <div className="flex flex-col">
            <span
              className={cn(
                "font-serif text-xl sm:text-2xl font-semibold leading-none tracking-wide transition-colors",
                scrolled ? "text-foreground" : "text-background",
              )}
            >
              {settings.hotel_name || "Riad Timskrine"}
            </span>
            <span
              className={cn(
                "text-[9px] sm:text-[10px] tracking-[0.2em] uppercase font-sans mt-0.5 transition-colors",
                scrolled ? "text-muted-foreground" : "text-accent/90",
              )}
            >
              {settings.hotel_tagline || "Ourika · Marrakech"}
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className={cn(
                "text-sm font-medium transition-colors hover:text-accent",
                scrolled ? "text-foreground/80" : "text-background/90",
              )}
            >
              {link.label}
            </a>
          ))}
          <Button
            size="sm"
            className="rounded-full px-6"
            render={<a href="#devis">Réserver</a>}
          />
        </nav>

        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger
            render={
              <button
                aria-label="Ouvrir le menu"
                className={cn(
                  "inline-flex size-10 items-center justify-center rounded-md md:hidden",
                  scrolled ? "text-foreground" : "text-background",
                )}
              >
                <Menu className="size-6" />
              </button>
            }
          />
          <SheetContent side="right" className="w-72 bg-background">
            <SheetTitle className="sr-only">Menu de navigation</SheetTitle>
            <div className="mt-10 flex flex-col gap-2 px-2">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="rounded-md px-4 py-3 font-serif text-xl text-foreground transition-colors hover:bg-muted hover:text-primary"
                >
                  {link.label}
                </a>
              ))}
              <Button
                className="mt-4 h-11 rounded-full text-base"
                render={<a href="#contact" onClick={() => setOpen(false)}>Réserver mon séjour</a>}
              />
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  )
}


