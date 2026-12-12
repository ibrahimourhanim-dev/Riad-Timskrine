"use client"

import { useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useSettings } from "@/lib/settings-context"
import {
  CheckCircle2,
  Clock,
  Loader2,
  Utensils,
  Coffee,
  Sparkles,
} from "lucide-react"
import { Reveal } from "./reveal"
import { SectionEyebrow } from "./zellige"
import { toast } from "sonner"
import { getRoomImageUrl } from "@/lib/api"

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api"

export function DiningSection() {
  const settings = useSettings()
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const [form, setForm] = useState({
    table_room: "",
    phone: "",
    item: "",
    time: "",
    status: "Pending",
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.table_room || !form.item || !form.time) {
      toast.error("Veuillez remplir tous les champs obligatoires.")
      return
    }

    setLoading(true)
    try {
      const res = await fetch(`${API_BASE}/public/dining`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(form),
      })
      
      if (res.ok) {
        setSubmitted(true)
        toast.success("Commande envoyée avec succès !")
      } else {
        const data = await res.json()
        const errors = data.errors ? Object.values(data.errors).flat().join(" ") : data.message || "Erreur inconnue"
        toast.error("Erreur : " + errors)
      }
    } catch {
      toast.error("Connexion au serveur impossible. Veuillez réessayer.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <section id="restaurant" className="bg-background py-24 scroll-mt-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="text-center">
          <SectionEyebrow>{settings.dining_eyebrow || "Restaurant"}</SectionEyebrow>
          <h2 className="mt-4 text-balance font-serif text-4xl font-semibold text-foreground md:text-5xl">
            {settings.dining_title || "Notre Menu"}
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-pretty leading-relaxed text-muted-foreground">
            {settings.dining_subtitle ||
              "Découvrez nos plats traditionnels et commandez directement depuis votre chambre ou table."}
          </p>
        </Reveal>

        <div className="mt-14 grid gap-8 lg:gap-12 lg:grid-cols-2 items-stretch">
          {/* LEFT COLUMN: Menu Image */}
          <Reveal className="h-full">
            <div className="relative w-full h-full min-h-[480px] lg:min-h-full overflow-hidden rounded-2xl shadow-xl border border-border/50 bg-muted/20">
              {settings.dining_menu_image ? (
                <img
                  src={getRoomImageUrl(settings.dining_menu_image)}
                  alt="Menu du Restaurant"
                  className="w-full h-full object-cover object-center transition-transform duration-700 hover:scale-105"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-muted/30 border-2 border-dashed border-border rounded-2xl p-6 text-center min-h-[480px]">
                  <Utensils className="h-12 w-12 text-muted-foreground/40 mb-4" />
                  <p className="text-muted-foreground text-sm font-medium">Image du menu non disponible</p>
                  <p className="text-xs text-muted-foreground mt-1">Configurez-la dans le panneau d'administration.</p>
                </div>
              )}
            </div>
          </Reveal>

          {/* RIGHT COLUMN: Order Form */}
          <Reveal delay={0.2} className="h-full">
            {submitted ? (
              <div className="rounded-2xl border border-border bg-card p-12 text-center shadow-sm h-full flex flex-col items-center justify-center">
                <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500/10">
                  <CheckCircle2 className="h-10 w-10 text-emerald-500" />
                </div>
                <h3 className="font-serif text-2xl font-semibold text-foreground">Commande confirmée !</h3>
                <p className="mt-3 text-muted-foreground leading-relaxed max-w-md">
                  Votre commande a bien été reçue. Elle sera préparée pour <strong>{form.time}</strong> et servie à <strong>{form.table_room}</strong>.
                </p>
                <Button className="mt-8 rounded-full" onClick={() => {
                  setSubmitted(false)
                  setForm({ ...form, item: "" }) // reset item but keep room/time
                }}>
                  Nouvelle commande
                </Button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden h-full flex flex-col justify-between"
              >
                {/* Header */}
                <div className="bg-emerald-500/5 border-b border-border px-6 py-5 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500/10">
                    <Coffee className="h-5 w-5 text-emerald-600" />
                  </div>
                  <div>
                    <h3 className="font-serif text-lg font-semibold text-foreground">Passer une commande</h3>
                    <p className="text-xs text-muted-foreground mt-0.5">Service en chambre ou à table</p>
                  </div>
                </div>

                <div className="p-6 md:p-8 space-y-5 flex-1 flex flex-col justify-between">
                  <div className="space-y-4 flex-1 flex flex-col">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <Label htmlFor="d-room">Votre Chambre ou Table *</Label>
                        <Input
                          id="d-room"
                          required
                          placeholder="Ex: Chambre Ourika ou Table 4"
                          value={form.table_room}
                          onChange={(e) => setForm((f) => ({ ...f, table_room: e.target.value }))}
                          className="rounded-xl border-border h-11"
                        />
                      </div>
                      
                      <div className="space-y-1.5">
                        <Label htmlFor="d-phone">Numéro de téléphone</Label>
                        <Input
                          id="d-phone"
                          type="tel"
                          placeholder="Ex: +212 6..."
                          value={form.phone}
                          onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                          className="rounded-xl border-border h-11"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5 flex-1 flex flex-col">
                      <Label htmlFor="d-item">Votre Commande *</Label>
                      <Textarea
                        id="d-item"
                        required
                        placeholder="Ex: 2x Tajine au Poulet, 1x Thé à la Menthe"
                        value={form.item}
                        onChange={(e) => setForm((f) => ({ ...f, item: e.target.value }))}
                        className="rounded-xl border-border resize-none flex-1 min-h-[120px]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="d-time" className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-muted-foreground" /> Heure souhaitée *
                      </Label>
                      <Input
                        id="d-time"
                        type="time"
                        required
                        value={form.time}
                        onChange={(e) => setForm((f) => ({ ...f, time: e.target.value }))}
                        className="rounded-xl border-border w-full h-11"
                      />
                    </div>
                  </div>

                  <div className="pt-2">
                    <Button
                      type="submit"
                      disabled={loading}
                      className="w-full h-12 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-medium shadow-md transition-all gap-2"
                    >
                      {loading ? (
                        <Loader2 className="h-5 w-5 animate-spin" />
                      ) : (
                        <Sparkles className="h-5 w-5" />
                      )}
                      {loading ? "Envoi en cours..." : "Commander maintenant"}
                    </Button>
                    <p className="text-center text-[11px] text-muted-foreground mt-2">
                      Paiement à la fin de votre séjour
                    </p>
                  </div>
                </div>
              </form>
            )}
          </Reveal>
        </div>
      </div>
    </section>
  )
}
