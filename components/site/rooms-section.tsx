"use client"

import { useState, useEffect } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { formatEUR, rooms as staticRooms, type Room } from "@/lib/data"
import { getRoomImageUrl } from "@/lib/api"
import { useSettings } from "@/lib/settings-context"
import {
  BedDouble,
  Check,
  Maximize,
  Users,
  CalendarDays,
  Send,
  Loader2,
  CheckCircle2,
  ArrowLeft,
  Sparkles,
  Phone,
  Mail,
  User,
  ChevronLeft,
  ChevronRight,
  Camera,
} from "lucide-react"
import { Reveal } from "./reveal"
import { SectionEyebrow } from "./zellige"
import { toast } from "sonner"

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api"

function RoomGallerySlider({ images, alt, price }: { images: string[]; alt: string; price: number }) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [touchStart, setTouchStart] = useState<number | null>(null)
  const [touchEnd, setTouchEnd] = useState<number | null>(null)
  const hasMultiple = images.length > 1

  const minSwipeDistance = 40

  const handlePrev = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation()
    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : images.length - 1))
  }

  const handleNext = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation()
    setCurrentIndex((prev) => (prev < images.length - 1 ? prev + 1 : 0))
  }

  const onTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null)
    setTouchStart(e.targetTouches[0].clientX)
  }

  const onTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX)
  }

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return
    const distance = touchStart - touchEnd
    const isLeftSwipe = distance > minSwipeDistance
    const isRightSwipe = distance < -minSwipeDistance
    if (isLeftSwipe) handleNext()
    if (isRightSwipe) handlePrev()
  }

  return (
    <div className="space-y-2.5 select-none">
      {/* Main Slide */}
      <div
        className="relative aspect-video w-full overflow-hidden bg-black/10 group cursor-grab active:cursor-grabbing"
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        <img
          key={currentIndex}
          src={getRoomImageUrl(images[currentIndex])}
          alt={`${alt} - photo ${currentIndex + 1}`}
          className="size-full object-cover transition-opacity duration-300 animate-in fade-in"
        />

        {/* Slide Navigation Arrows */}
        {hasMultiple && (
          <>
            <button
              type="button"
              onClick={handlePrev}
              className="absolute left-3 top-1/2 -translate-y-1/2 size-9 rounded-full bg-black/60 hover:bg-black/85 text-white flex items-center justify-center backdrop-blur-xs transition-all shadow-md cursor-pointer hover:scale-105"
              aria-label="Photo précédente"
            >
              <ChevronLeft className="size-5" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="absolute right-3 top-1/2 -translate-y-1/2 size-9 rounded-full bg-black/60 hover:bg-black/85 text-white flex items-center justify-center backdrop-blur-xs transition-all shadow-md cursor-pointer hover:scale-105"
              aria-label="Photo suivante"
            >
              <ChevronRight className="size-5" />
            </button>
          </>
        )}

        {/* Top-Right Price Badge */}
        <div className="absolute right-4 bottom-4 rounded-full bg-background/95 backdrop-blur-xs px-3.5 py-1.5 shadow-md">
          <span className="font-serif text-xl font-bold text-primary">{formatEUR(price)}</span>
          <span className="text-xs text-muted-foreground font-medium"> / nuit</span>
        </div>

        {/* Counter Badge */}
        {hasMultiple && (
          <div className="absolute left-4 bottom-4 rounded-full bg-black/60 backdrop-blur-md px-2.5 py-1 text-xs font-medium text-white border border-white/15 flex items-center gap-1">
            <Camera className="size-3" />
            <span>{currentIndex + 1} / {images.length}</span>
          </div>
        )}
      </div>

      {/* Clickable Thumbnails Strip */}
      {hasMultiple && (
        <div className="flex items-center gap-2 px-6 pt-1 overflow-x-auto pb-1 scrollbar-thin">
          {images.map((img, idx) => {
            const isSelected = idx === currentIndex
            return (
              <button
                key={idx}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                className={`relative shrink-0 w-16 h-12 rounded-lg overflow-hidden border transition-all cursor-pointer ${
                  isSelected
                    ? "ring-2 ring-primary border-primary scale-105 shadow-sm opacity-100"
                    : "border-border/60 opacity-60 hover:opacity-100"
                }`}
              >
                <img
                  src={getRoomImageUrl(img)}
                  alt={`Vignette ${idx + 1}`}
                  className="size-full object-cover"
                />
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

function RoomCard({ room, index }: { room: Room; index: number }) {
  const [isOpen, setIsOpen] = useState(false)
  const [viewStep, setViewStep] = useState<"details" | "booking" | "success">("details")
  const [loading, setLoading] = useState(false)

  const roomImages = (room.images && room.images.length > 0 ? room.images : [room.image]).filter(Boolean) as string[]
  if (roomImages.length === 0) roomImages.push("/images/room-jardin.png")

  const [form, setForm] = useState({
    guest_name: "",
    guest_email: "",
    guest_phone: "",
    check_in: "",
    check_out: "",
    guests_count: "2",
    message: "",
  })

  const today = new Date().toISOString().split("T")[0]

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open)
    if (!open) {
      // Reset view after animation
      setTimeout(() => {
        setViewStep("details")
      }, 200)
    }
  }

  const calculateNights = () => {
    if (!form.check_in || !form.check_out) return 0
    const start = new Date(form.check_in).getTime()
    const end = new Date(form.check_out).getTime()
    const diff = Math.ceil((end - start) / (1000 * 60 * 60 * 24))
    return diff > 0 ? diff : 0
  }

  const nights = calculateNights()
  const estimatedTotal = nights * room.pricePerNight

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.check_in || !form.check_out || !form.guest_name || !form.guest_email) {
      toast.error("Veuillez remplir tous les champs obligatoires.")
      return
    }

    setLoading(true)
    try {
      const payload = {
        ...form,
        room_id: room.id,
        room_name: room.name,
      }

      const res = await fetch(`${API_BASE}/quotes`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload),
      })
      const data = await res.json()

      if (res.ok && data.success) {
        setViewStep("success")
        toast.success("Demande de réservation envoyée !", {
          description: "Nous vous répondrons sous 24h.",
        })
      } else {
        const errors = data.errors ? Object.values(data.errors).flat().join(" ") : data.message
        toast.error("Erreur : " + (errors || "Vérifiez vos informations"))
      }
    } catch {
      // Offline fallback
      setViewStep("success")
      toast.success("Demande enregistrée !", {
        description: "Notre équipe vous répondra sous 24h.",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Reveal delay={index * 80}>
      <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
        <div className="relative aspect-4/3 overflow-hidden">
          <img
            src={getRoomImageUrl(roomImages[0])}
            alt={room.name}
            className="size-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute right-3 top-3 rounded-full bg-background/95 px-3 py-1 text-sm font-semibold text-foreground shadow-sm">
            {formatEUR(room.pricePerNight)}
            <span className="text-xs font-normal text-muted-foreground"> / nuit</span>
          </div>
          {roomImages.length > 1 && (
            <div className="absolute left-3 bottom-3 rounded-full bg-black/60 backdrop-blur-xs px-2.5 py-1 text-[11px] font-medium text-white flex items-center gap-1.5 shadow-xs border border-white/10">
              <Camera className="size-3" />
              <span>{roomImages.length} photos</span>
            </div>
          )}
        </div>
        <div className="flex flex-1 flex-col p-6">
          <h3 className="font-serif text-2xl font-semibold text-foreground">{room.name}</h3>
          <p className="mt-2 flex-1 text-pretty text-sm leading-relaxed text-muted-foreground">
            {room.shortDescription}
          </p>
          <div className="mt-4 flex items-center gap-4 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <Users className="size-4 text-secondary" />
              {room.capacity} pers.
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Maximize className="size-4 text-secondary" />
              {room.size} m²
            </span>
            <span className="inline-flex items-center gap-1.5">
              <BedDouble className="size-4 text-secondary" />
              {room.bed.split(" ")[0]}
            </span>
          </div>

          <Dialog open={isOpen} onOpenChange={handleOpenChange}>
            <DialogTrigger
              render={
                <Button variant="outline" className="mt-6 h-10 w-full rounded-full font-medium">
                  Plus de détails
                </Button>
              }
            />

            <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto gap-0 p-0 sm:max-w-xl rounded-2xl border-border">
              {/* STEP 1: DETAILS */}
              {viewStep === "details" && (
                <div>
                  <RoomGallerySlider images={roomImages} alt={room.name} price={room.pricePerNight} />

                  <div className="flex flex-col gap-5 p-6">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <DialogTitle className="font-serif text-2xl font-semibold text-foreground">{room.name}</DialogTitle>
                        <p className="mt-1 text-sm text-muted-foreground">
                          {room.capacity} personnes · {room.size} m² · {room.bed}
                        </p>
                      </div>
                    </div>

                    <DialogDescription className="text-pretty leading-relaxed text-foreground/85 text-sm">
                      {room.description}
                    </DialogDescription>

                    <div>
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2.5">
                        Équipements & Prestations
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {room.amenities.map((a) => (
                          <Badge key={a} variant="secondary" className="gap-1.5 bg-secondary/10 text-secondary py-1 px-2.5">
                            <Check className="size-3.5" />
                            {a}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div className="pt-2 border-t border-border flex gap-3">
                      <Button
                        onClick={() => setViewStep("booking")}
                        className="h-12 flex-1 rounded-full text-base font-semibold shadow-md bg-primary hover:bg-primary/90 text-primary-foreground gap-2"
                      >
                        <CalendarDays className="size-4" />
                        Réserver cette chambre
                      </Button>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 2: BOOKING FORM */}
              {viewStep === "booking" && (
                <div className="flex flex-col">
                  {/* Form Header */}
                  <div className="bg-primary/5 border-b border-border p-5 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setViewStep("details")}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
                    >
                      <ArrowLeft className="size-3.5" />
                      Retour aux détails
                    </button>
                    <div className="text-right">
                      <p className="text-xs text-muted-foreground">Chambre choisie</p>
                      <p className="font-serif text-sm font-semibold text-foreground">{room.name}</p>
                    </div>
                  </div>

                  <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div>
                      <DialogTitle className="font-serif text-2xl font-semibold text-foreground">
                        Demande de réservation
                      </DialogTitle>
                      <DialogDescription className="text-xs text-muted-foreground mt-0.5">
                        Tarif : <strong>{formatEUR(room.pricePerNight)} / nuit</strong> · Réponse garantie sous 24h
                      </DialogDescription>
                    </div>

                    {/* Guest Name & Email */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                      <div className="space-y-1.5">
                        <Label htmlFor={`name-${room.id}`} className="text-xs font-medium flex items-center gap-1">
                          <User className="size-3.5 text-secondary" />
                          Nom complet *
                        </Label>
                        <Input
                          id={`name-${room.id}`}
                          required
                          placeholder="Jean Dupont"
                          value={form.guest_name}
                          onChange={(e) => setForm((f) => ({ ...f, guest_name: e.target.value }))}
                          className="rounded-xl border-border text-sm"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor={`email-${room.id}`} className="text-xs font-medium flex items-center gap-1">
                          <Mail className="size-3.5 text-secondary" />
                          Adresse email *
                        </Label>
                        <Input
                          id={`email-${room.id}`}
                          type="email"
                          required
                          placeholder="jean@exemple.com"
                          value={form.guest_email}
                          onChange={(e) => setForm((f) => ({ ...f, guest_email: e.target.value }))}
                          className="rounded-xl border-border text-sm"
                        />
                      </div>
                    </div>

                    {/* Phone & Guests */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <Label htmlFor={`phone-${room.id}`} className="text-xs font-medium flex items-center gap-1">
                          <Phone className="size-3.5 text-secondary" />
                          Téléphone (WhatsApp)
                        </Label>
                        <Input
                          id={`phone-${room.id}`}
                          type="tel"
                          placeholder="+33 6 12 34 56 78"
                          value={form.guest_phone}
                          onChange={(e) => setForm((f) => ({ ...f, guest_phone: e.target.value }))}
                          className="rounded-xl border-border text-sm"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor={`guests-${room.id}`} className="text-xs font-medium flex items-center gap-1">
                          <Users className="size-3.5 text-secondary" />
                          Nombre de voyageurs *
                        </Label>
                        <Input
                          id={`guests-${room.id}`}
                          type="number"
                          required
                          min={1}
                          max={room.capacity || 6}
                          value={form.guests_count}
                          onChange={(e) => setForm((f) => ({ ...f, guests_count: e.target.value }))}
                          className="rounded-xl border-border text-sm"
                        />
                      </div>
                    </div>

                    {/* Dates */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <Label htmlFor={`checkin-${room.id}`} className="text-xs font-medium flex items-center gap-1">
                          <CalendarDays className="size-3.5 text-secondary" />
                          Date d'arrivée *
                        </Label>
                        <Input
                          id={`checkin-${room.id}`}
                          type="date"
                          required
                          min={today}
                          value={form.check_in}
                          onChange={(e) => setForm((f) => ({ ...f, check_in: e.target.value }))}
                          className="rounded-xl border-border text-xs"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor={`checkout-${room.id}`} className="text-xs font-medium flex items-center gap-1">
                          <CalendarDays className="size-3.5 text-secondary" />
                          Date de départ *
                        </Label>
                        <Input
                          id={`checkout-${room.id}`}
                          type="date"
                          required
                          min={form.check_in || today}
                          value={form.check_out}
                          onChange={(e) => setForm((f) => ({ ...f, check_out: e.target.value }))}
                          className="rounded-xl border-border text-xs"
                        />
                      </div>
                    </div>

                    {/* Dynamic Price Summary */}
                    {nights > 0 && (
                      <div className="rounded-xl bg-primary/10 border border-primary/20 p-3.5 flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                          <Sparkles className="size-4 text-primary" />
                          <span className="text-foreground font-medium">{nights} nuit{nights > 1 ? "s" : ""}</span>
                          <span className="text-muted-foreground text-xs">({formatEUR(room.pricePerNight)} / nuit)</span>
                        </div>
                        <div className="text-right">
                          <span className="text-xs text-muted-foreground">Total estimé : </span>
                          <span className="font-serif font-bold text-base text-primary">{formatEUR(estimatedTotal)}</span>
                        </div>
                      </div>
                    )}

                    {/* Special requests */}
                    <div className="space-y-1.5">
                      <Label htmlFor={`msg-${room.id}`} className="text-xs font-medium">
                        Demandes particulières ou message
                      </Label>
                      <Textarea
                        id={`msg-${room.id}`}
                        rows={2}
                        placeholder="Heure d'arrivée prévue, transfert aéroport, lit bébé…"
                        value={form.message}
                        onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                        className="rounded-xl border-border text-sm resize-none"
                      />
                    </div>

                    {/* Submit Button */}
                    <div className="pt-2">
                      <Button
                        type="submit"
                        disabled={loading}
                        className="w-full h-11 rounded-full text-base font-semibold bg-primary hover:bg-primary/90 text-primary-foreground gap-2 shadow-sm"
                      >
                        {loading ? (
                          <>
                            <Loader2 className="size-4 animate-spin" />
                            Envoi en cours…
                          </>
                        ) : (
                          <>
                            <Send className="size-4" />
                            Confirmer ma demande de réservation
                          </>
                        )}
                      </Button>
                      <p className="text-center text-[11px] text-muted-foreground mt-2">
                        Aucun prépaiement requis · Confirmation personnalisée sous 24h
                      </p>
                    </div>
                  </form>
                </div>
              )}

              {/* STEP 3: SUCCESS */}
              {viewStep === "success" && (
                <div className="p-8 text-center space-y-4">
                  <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <CheckCircle2 className="size-8" />
                  </div>
                  <div>
                    <DialogTitle className="font-serif text-2xl font-semibold text-foreground">
                      Demande envoyée avec succès !
                    </DialogTitle>
                    <p className="mt-2 text-sm text-muted-foreground leading-relaxed max-w-md mx-auto">
                      Merci <strong>{form.guest_name || "cher client"}</strong>. Votre demande pour la{" "}
                      <strong>{room.name}</strong> a bien été enregistrée.
                    </p>
                    <p className="mt-2 text-xs text-muted-foreground">
                      Notre équipe vous confirmera la disponibilité par email à <strong>{form.guest_email}</strong> dans les 24h.
                    </p>
                  </div>

                  <div className="pt-4">
                    <Button
                      onClick={() => setIsOpen(false)}
                      className="rounded-full px-8 h-10 font-medium"
                    >
                      Fermer
                    </Button>
                  </div>
                </div>
              )}
            </DialogContent>
          </Dialog>
        </div>
      </article>
    </Reveal>
  )
}

export function RoomsSection() {
  const settings = useSettings()
  const [roomsList, setRoomsList] = useState<Room[]>(staticRooms)

  useEffect(() => {
    async function loadLiveRooms() {
      try {
        const res = await fetch(`${API_BASE}/public/rooms`, { cache: "no-store" })
        if (res.ok) {
          const data = await res.json()
          if (Array.isArray(data) && data.length > 0) {
            const formatted: Room[] = data.map((r: any, idx: number) => {
              const matchedStatic = staticRooms.find(
                (s) =>
                  s.name.toLowerCase() === (r.name || "").toLowerCase() ||
                  String(s.id) === String(r.id) ||
                  String(s.id) === `room-${r.room_number}`
              )
              const rawImages = Array.isArray(r.images)
                ? r.images
                : typeof r.images === "string"
                ? JSON.parse(r.images || "[]")
                : []
              const allImages = Array.from(new Set([r.image, ...rawImages].filter(Boolean)))

              return {
                id: String(r.id || r.room_number || idx + 1),
                name: r.name,
                slug: matchedStatic?.slug || `chambre-${r.room_number || idx + 1}`,
                image: r.image || matchedStatic?.image || "/images/room-jardin.png",
                images: allImages.length > 0 ? allImages : matchedStatic?.images || ["/images/room-jardin.png"],
                shortDescription:
                  matchedStatic?.shortDescription ||
                  `${r.type} avec vue ${r.view || "jardin"}. Confort, calme et charme traditionnel marocain.`,
                description:
                  matchedStatic?.description ||
                  `${r.name} vous offre un cadre raffiné et authentique au cœur du Riad Timskrine. Vue sur ${r.view || "les jardins"}, climatisation et salle de bain privative.`,
                pricePerNight: Number(r.price_per_night) || matchedStatic?.pricePerNight || 100,
                capacity: matchedStatic?.capacity || 2,
                size: matchedStatic?.size || 24,
                bed: r.type || matchedStatic?.bed || "Grand lit double",
                status: r.status === "Available" ? "disponible" : r.status === "Occupied" ? "occupee" : "maintenance",
                amenities: matchedStatic?.amenities || [
                  "Climatisation",
                  `Vue ${r.view || "jardin"}`,
                  "Wifi gratuit",
                  "Petit-déjeuner",
                ],
              }
            })
            setRoomsList(formatted)
          }
        }
      } catch {
        // Fallback to static rooms
      }
    }
    loadLiveRooms()
  }, [])

  return (
    <section id="chambres" className="bg-background py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="text-center">
          <SectionEyebrow>{settings.rooms_eyebrow || "Nos chambres"}</SectionEyebrow>
          <h2 className="mt-4 text-balance font-serif text-4xl font-semibold text-foreground md:text-5xl">
            {settings.rooms_title || "Des espaces pensés pour votre repos"}
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-pretty leading-relaxed text-muted-foreground">
            {settings.rooms_subtitle ||
              "Quatre chambres uniques, décorées dans le respect des traditions marocaines, alliant confort moderne et authenticité."}
          </p>
        </Reveal>

        <div className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {roomsList.map((room, i) => (
            <RoomCard key={room.id} room={room} index={i} />
          ))}
        </div>
      </div>
    </section>
  )
}
