"use client"

import { useState, useEffect } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { formatEUR, rooms as staticRooms } from "@/lib/data"
import { useSettings } from "@/lib/settings-context"
import {
  BedDouble,
  CheckCircle2,
  Clock,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Send,
  Sparkles,
  Users,
  CalendarDays,
} from "lucide-react"
import { Reveal } from "./reveal"
import { SectionEyebrow } from "./zellige"
import { toast } from "sonner"

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api"

export function BookingSection() {
  const settings = useSettings()
  const [availableRooms, setAvailableRooms] = useState<any[]>([])
  const [loadingRooms, setLoadingRooms] = useState(true)
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const contactInfo = [
    { icon: MapPin, label: "Adresse", value: settings.hotel_address || "Riad Timskrine, Route de l'Ourika, Timskrine 42452, Marrakech" },
    { icon: Phone, label: "Téléphone", value: settings.hotel_phone || "+212 5 24 00 00 00" },
    { icon: Mail, label: "Email", value: settings.hotel_email || "contact@riad-timskrine.com" },
    { icon: Clock, label: "Réception", value: settings.hotel_reception_hours || "Ouvert 7j/7, de 8h à 22h" },
  ]

  const [form, setForm] = useState({
    guest_name: "",
    guest_email: "",
    guest_phone: "",
    room_id: "",
    room_name: "",
    check_in: "",
    check_out: "",
    guests_count: "2",
    message: "",
  })

  // Fetch available rooms from Laravel API
  useEffect(() => {
    async function loadRooms() {
      try {
        const res = await fetch(`${API_BASE}/public/rooms`)
        if (res.ok) {
          const data = await res.json()
          if (Array.isArray(data) && data.length > 0) {
            // Filter available rooms
            const avail = data.filter((r: any) => r.status === "Available" || r.status === "disponible")
            setAvailableRooms(avail.length > 0 ? avail : data)
          } else {
            setAvailableRooms(staticRooms)
          }
        } else {
          setAvailableRooms(staticRooms)
        }
      } catch {
        setAvailableRooms(staticRooms)
      } finally {
        setLoadingRooms(false)
      }
    }
    loadRooms()
  }, [])

  const handleRoomSelect = (roomId: string) => {
    const selected = availableRooms.find((r) => String(r.id) === roomId)
    if (selected) {
      setForm((prev) => ({
        ...prev,
        room_id: String(selected.id),
        room_name: selected.name,
      }))
    }
  }

  const calculateNights = () => {
    if (!form.check_in || !form.check_out) return 0
    const start = new Date(form.check_in).getTime()
    const end = new Date(form.check_out).getTime()
    const diff = Math.ceil((end - start) / (1000 * 60 * 60 * 24))
    return diff > 0 ? diff : 0
  }

  const selectedRoom = availableRooms.find((r) => String(r.id) === form.room_id)
  const roomPrice = selectedRoom ? Number(selectedRoom.price_per_night || selectedRoom.pricePerNight || 0) : 0
  const nights = calculateNights()
  const estimatedTotal = nights * roomPrice

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.check_in || !form.check_out || !form.guest_name || !form.guest_email) {
      toast.error("Veuillez remplir tous les champs obligatoires.")
      return
    }

    setLoading(true)
    try {
      const res = await fetch(`${API_BASE}/quotes`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(form),
      })
      const data = await res.json()

      if (res.ok && data.success) {
        setSubmitted(true)
        toast.success("Demande de devis envoyée avec succès !", {
          description: "Nous vous répondrons sous 24h.",
        })
      } else {
        const errors = data.errors ? Object.values(data.errors).flat().join(" ") : data.message
        toast.error("Erreur : " + errors)
      }
    } catch {
      toast.error("Connexion au serveur impossible. Veuillez réessayer.")
    } finally {
      setLoading(false)
    }
  }

  const today = new Date().toISOString().split("T")[0]

  return (
    <section id="devis" className="bg-muted/30 py-24 scroll-mt-12">
      <div id="contact" className="scroll-mt-24" />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="text-center">
          <SectionEyebrow>{settings.booking_eyebrow || "Réservation & Contact"}</SectionEyebrow>
          <h2 className="mt-4 text-balance font-serif text-4xl font-semibold text-foreground md:text-5xl">
            {settings.booking_title || "Demandez votre devis"}
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-pretty leading-relaxed text-muted-foreground">
            {settings.booking_subtitle ||
              "Sélectionnez une chambre disponible, choisissez vos dates et recevez votre devis personnalisé sous 24h."}
          </p>
        </Reveal>

        <div className="mt-14 grid gap-8 lg:grid-cols-2 items-start">
          {/* LEFT COLUMN: Formulaire de Devis */}
          <Reveal>
            {submitted ? (
              <div className="rounded-2xl border border-border bg-card p-12 text-center shadow-sm">
                <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-primary/10">
                  <CheckCircle2 className="h-10 w-10 text-primary" />
                </div>
                <h3 className="font-serif text-2xl font-semibold text-foreground">Demande envoyée avec succès !</h3>
                <p className="mt-3 text-muted-foreground leading-relaxed">
                  Votre demande de devis a bien été reçue. Notre équipe vous répondra dans les <strong>24 heures</strong> à l'adresse <strong>{form.guest_email}</strong>.
                </p>
                <p className="mt-2 text-sm text-muted-foreground">
                  En attendant, n'hésitez pas à nous contacter directement au <strong>{settings.hotel_phone || "+212 5 24 00 00 00"}</strong>.
                </p>
                <Button className="mt-8 rounded-full" onClick={() => setSubmitted(false)}>
                  Faire une autre demande
                </Button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden"
              >
                {/* Header */}
                <div className="bg-primary/5 border-b border-border px-6 py-5 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                    <Sparkles className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-serif text-lg font-semibold text-foreground">Formulaire de Devis</h3>
                    <p className="text-xs text-muted-foreground mt-0.5">Uniquement les chambres disponibles sont affichées</p>
                  </div>
                </div>

                <div className="p-6 space-y-4">
                  {/* Guest Info */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="q-name">Nom complet *</Label>
                      <Input
                        id="q-name"
                        required
                        placeholder="Jean Dupont"
                        value={form.guest_name}
                        onChange={(e) => setForm((f) => ({ ...f, guest_name: e.target.value }))}
                        className="rounded-xl border-border"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="q-email">Adresse email *</Label>
                      <Input
                        id="q-email"
                        type="email"
                        required
                        placeholder="jean@exemple.com"
                        value={form.guest_email}
                        onChange={(e) => setForm((f) => ({ ...f, guest_email: e.target.value }))}
                        className="rounded-xl border-border"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="q-phone">Téléphone (WhatsApp de préférence)</Label>
                    <Input
                      id="q-phone"
                      type="tel"
                      placeholder="+33 6 12 34 56 78"
                      value={form.guest_phone}
                      onChange={(e) => setForm((f) => ({ ...f, guest_phone: e.target.value }))}
                      className="rounded-xl border-border"
                    />
                  </div>

                  {/* Room Selection */}
                  <div className="space-y-1.5">
                    <Label className="flex items-center gap-1.5">
                      <BedDouble className="h-4 w-4 text-secondary" />
                      Chambre souhaitée *
                    </Label>
                    <Select onValueChange={handleRoomSelect} required>
                      <SelectTrigger className="w-full rounded-xl border-border h-11 bg-background text-left">
                        <SelectValue placeholder="Sélectionnez une chambre disponible…" />
                      </SelectTrigger>
                      <SelectContent className="w-full">
                        {availableRooms.length === 0 ? (
                          <SelectItem value="none" disabled>Chargement des chambres…</SelectItem>
                        ) : (
                          availableRooms.map((room: any) => (
                            <SelectItem
                              key={room.id || room.room_number}
                              value={(room.id || room.room_number).toString()}
                              className="py-2.5"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2 w-full pr-2 text-left">
                                <span className="font-medium text-foreground">
                                  {room.name}
                                </span>
                                <span className="text-xs text-primary font-semibold shrink-0 bg-primary/10 px-2 py-0.5 rounded-full">
                                  {room.pricePerNight
                                    ? formatEUR(room.pricePerNight)
                                    : `€${room.price_per_night}`}{" "}
                                  / nuit
                                </span>
                              </div>
                            </SelectItem>
                          ))
                        )}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Dates + guests */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="q-checkin" className="flex items-center gap-1.5">
                        <CalendarDays className="h-4 w-4 text-secondary" />
                        Arrivée *
                      </Label>
                      <Input
                        id="q-checkin"
                        type="date"
                        required
                        min={today}
                        value={form.check_in}
                        onChange={(e) => setForm((f) => ({ ...f, check_in: e.target.value }))}
                        className="rounded-xl border-border text-xs"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="q-checkout" className="flex items-center gap-1.5">
                        <CalendarDays className="h-4 w-4 text-secondary" />
                        Départ *
                      </Label>
                      <Input
                        id="q-checkout"
                        type="date"
                        required
                        min={form.check_in || today}
                        value={form.check_out}
                        onChange={(e) => setForm((f) => ({ ...f, check_out: e.target.value }))}
                        className="rounded-xl border-border text-xs"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="q-guests" className="flex items-center gap-1.5">
                        <Users className="h-4 w-4 text-secondary" />
                        Voyageurs *
                      </Label>
                      <Input
                        id="q-guests"
                        type="number"
                        required
                        min={1}
                        max={8}
                        value={form.guests_count}
                        onChange={(e) => setForm((f) => ({ ...f, guests_count: e.target.value }))}
                        className="rounded-xl border-border"
                      />
                    </div>
                  </div>

                  {/* Message */}
                  <div className="space-y-1.5">
                    <Label htmlFor="q-message">Message ou demandes spéciales</Label>
                    <Textarea
                      id="q-message"
                      rows={3}
                      placeholder="Transfert aéroport, régime alimentaire, occasions spéciales…"
                      value={form.message}
                      onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                      className="rounded-xl border-border resize-none"
                    />
                  </div>

                  <Button
                    type="submit"
                    disabled={loading}
                    className="w-full h-11 rounded-full text-base font-semibold"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Envoi en cours…
                      </>
                    ) : (
                      <>
                        <Send className="mr-2 h-4 w-4" />
                        Envoyer ma demande de devis
                      </>
                    )}
                  </Button>

                  <p className="text-center text-xs text-muted-foreground">
                    Réponse garantie sous 24h · Aucun paiement requis à cette étape
                  </p>
                </div>
              </form>
            )}
          </Reveal>

          {/* RIGHT COLUMN: Contact Cards & Google Maps */}
          <Reveal delay={120} className="space-y-6">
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

            <div className="relative overflow-hidden rounded-2xl border border-border shadow-sm h-[280px]">
              <iframe
                title="Localisation du Riad Timskrine dans la vallée de l'Ourika"
                src="https://www.google.com/maps?q=Ourika+Valley+Morocco&z=11&output=embed"
                className="size-full h-full"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
