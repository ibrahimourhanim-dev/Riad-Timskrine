"use client"

import { useSettings } from "@/lib/settings-context"
import { cn } from "@/lib/utils"
import { ChevronLeft, ChevronRight, Loader2, X } from "lucide-react"
import { useCallback, useEffect, useState } from "react"
import { Reveal } from "./reveal"
import { SectionEyebrow } from "./zellige"
import { galleryImages as staticGalleryImages } from "@/lib/data"

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api"
const LARAVEL_BASE = (process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api").replace("/api", "")

/** Fix relative /storage/... paths that point to Laravel */
function resolveUrl(src: string): string {
  if (!src) return "/placeholder.svg"
  if (src.startsWith("http://") || src.startsWith("https://")) return src
  if (src.startsWith("/storage/")) return `${LARAVEL_BASE}${src}`
  return src
}

type GalleryImg = {
  id?: number
  src: string
  alt: string
  span: string
}

export function GallerySection() {
  const settings = useSettings()
  const [images, setImages] = useState<GalleryImg[]>([])
  const [loading, setLoading] = useState(true)
  const [active, setActive] = useState<number | null>(null)

  // Fetch gallery from backend, fall back to static data only on network error
  useEffect(() => {
    async function loadGallery() {
      try {
        const res = await fetch(`${API_BASE}/public/gallery`)
        if (res.ok) {
          const data = await res.json()
          // Use whatever the DB returns — even empty array (user cleared the gallery)
          setImages(Array.isArray(data) ? data : staticGalleryImages)
        } else {
          setImages(staticGalleryImages)
        }
      } catch {
        // Network error only → fall back to static
        setImages(staticGalleryImages)
      } finally {
        setLoading(false)
      }
    }
    loadGallery()
  }, [])

  const close = useCallback(() => setActive(null), [])
  const prev = useCallback(
    () => setActive((i) => (i === null ? null : (i - 1 + images.length) % images.length)),
    [images.length],
  )
  const next = useCallback(
    () => setActive((i) => (i === null ? null : (i + 1) % images.length)),
    [images.length],
  )

  useEffect(() => {
    if (active === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close()
      if (e.key === "ArrowLeft") prev()
      if (e.key === "ArrowRight") next()
    }
    window.addEventListener("keydown", onKey)
    document.body.style.overflow = "hidden"
    return () => {
      window.removeEventListener("keydown", onKey)
      document.body.style.overflow = ""
    }
  }, [active, close, prev, next])

  return (
    <section id="galerie" className="bg-secondary/8 py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="text-center">
          <SectionEyebrow>{settings.gallery_eyebrow || "Galerie"}</SectionEyebrow>
          <h2 className="mt-4 text-balance font-serif text-4xl font-semibold text-foreground md:text-5xl">
            {settings.gallery_title || "L'âme du riad en images"}
          </h2>
        </Reveal>

        <Reveal className="mt-14">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="size-8 animate-spin text-primary/40" />
            </div>
          ) : (
            <div className="grid auto-rows-[200px] grid-cols-2 gap-4 md:grid-cols-4">
              {images.map((img, i) => (
                <button
                  key={img.id ?? img.src}
                  onClick={() => setActive(i)}
                  className={cn(
                    "group relative overflow-hidden rounded-xl shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-accent",
                    img.span,
                  )}
                >
                  <img
                    src={resolveUrl(img.src)}
                    alt={img.alt}
                    className="size-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <span className="absolute inset-0 bg-primary/0 transition-colors duration-300 group-hover:bg-primary/20" />
                </button>
              ))}
            </div>
          )}
        </Reveal>
      </div>

      {active !== null && images[active] && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4 animate-in fade-in"
          onClick={close}
          role="dialog"
          aria-modal="true"
          aria-label="Visionneuse d'images"
        >
          <button
            onClick={close}
            aria-label="Fermer"
            className="absolute right-5 top-5 flex size-11 items-center justify-center rounded-full bg-white/10 text-background transition-colors hover:bg-white/20"
          >
            <X className="size-6" />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); prev() }}
            aria-label="Image précédente"
            className="absolute left-4 flex size-11 items-center justify-center rounded-full bg-white/10 text-background transition-colors hover:bg-white/20 md:left-8"
          >
            <ChevronLeft className="size-6" />
          </button>
          <figure className="max-h-[85vh] max-w-4xl" onClick={(e) => e.stopPropagation()}>
            <img
              src={resolveUrl(images[active].src)}
              alt={images[active].alt}
              className="max-h-[80vh] w-full rounded-lg object-contain"
            />
            <figcaption className="mt-3 text-center text-sm text-background/80">
              {images[active].alt}
            </figcaption>
          </figure>
          <button
            onClick={(e) => { e.stopPropagation(); next() }}
            aria-label="Image suivante"
            className="absolute right-4 flex size-11 items-center justify-center rounded-full bg-white/10 text-background transition-colors hover:bg-white/20 md:right-8"
          >
            <ChevronRight className="size-6" />
          </button>
        </div>
      )}
    </section>
  )
}
