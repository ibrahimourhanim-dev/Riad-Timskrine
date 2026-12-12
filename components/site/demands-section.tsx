"use client"

import { useState } from "react"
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
import { useSettings } from "@/lib/settings-context"
import {
  CheckCircle2,
  Loader2,
  BellRing,
  Send,
  HelpCircle,
  Clock,
  Sparkles,
  ShieldCheck,
  Check,
  Phone,
  MessageCircle,
  HeartHandshake,
  ConciergeBell,
  BedDouble,
} from "lucide-react"
import { Reveal } from "./reveal"
import { SectionEyebrow } from "./zellige"
import { toast } from "sonner"

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api"

const PRESET_REQUESTS = [
  { label: "Serviettes propres", text: "Pouvez-vous nous apporter des serviettes de bain propres ?" },
  { label: "Nettoyage chambre", text: "Nous souhaitons un passage pour le ménage de la chambre." },
  { label: "Bouteilles d'eau", text: "Pourrions-nous avoir des bouteilles d'eau fraîche ?" },
  { label: "Thé à la menthe", text: "Un plateau de thé à la menthe traditionnel en chambre, s'il vous plaît." },
  { label: "Réservation taxi", text: "Nous aurions besoin de réserver un taxi pour une excursion." },
  { label: "Fer à repasser", text: "Serait-il possible d'avoir un fer et une table à repasser ?" },
]

export function DemandsSection() {
  const settings = useSettings()
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const [form, setForm] = useState({
    guest_name: "",
    room_name: "",
    request: "",
    priority: "Normal",
  })

  const handlePresetClick = (presetText: string) => {
    setForm((prev) => ({
      ...prev,
      request: prev.request ? `${prev.request}\n${presetText}` : presetText,
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.guest_name || !form.room_name || !form.request) {
      toast.error("Veuillez remplir tous les champs obligatoires.")
      return
    }

    setLoading(true)
    try {
      const res = await fetch(`${API_BASE}/public/demands`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(form),
      })
      
      if (res.ok) {
        setSubmitted(true)
        toast.success("Demande envoyée avec succès !")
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
    <section id="service-client" className="relative bg-muted/40 py-24 scroll-mt-12 overflow-hidden">
      {/* Ambient background glow */}
      <div className="absolute top-1/3 left-10 w-96 h-96 bg-primary/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-96 h-96 bg-secondary/5 rounded-full blur-3xl pointer-events-none" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="text-center">
          <SectionEyebrow>{settings.demands_eyebrow || "Service Conciergerie"}</SectionEyebrow>
          <h2 className="mt-4 text-balance font-serif text-4xl font-semibold text-foreground md:text-5xl">
            {settings.demands_title || "Vos Demandes Spéciales"}
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-pretty leading-relaxed text-muted-foreground">
            {settings.demands_subtitle ||
              "Un besoin particulier pendant votre séjour ? Transmettez-nous votre demande et notre équipe s'en charge immédiatement."}
          </p>
        </Reveal>

        <div className="mt-14 grid gap-8 lg:gap-12 lg:grid-cols-12 items-stretch">
          {/* LEFT COLUMN: FORM */}
          <div className="lg:col-span-7 flex flex-col">
            <Reveal delay={0.1} className="h-full">
              {submitted ? (
                <div className="rounded-3xl border border-primary/20 bg-card p-10 md:p-12 text-center shadow-lg h-full flex flex-col items-center justify-center">
                  <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-primary/10 border border-primary/20">
                    <CheckCircle2 className="h-10 w-10 text-primary" />
                  </div>
                  <h3 className="font-serif text-3xl font-semibold text-foreground">Demande transmise avec succès !</h3>
                  <p className="mt-4 text-muted-foreground leading-relaxed max-w-md mx-auto">
                    Notre équipe a bien reçu votre demande pour la <strong>{form.room_name}</strong>. Nous la traitons dans les meilleurs délais.
                  </p>
                  <div className="mt-6 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/5 border border-primary/15 text-xs text-primary font-medium">
                    <Clock className="size-3.5" /> Réponse habituelle en moins de 15 minutes
                  </div>
                  <div className="mt-8">
                    <Button
                      className="rounded-full px-8 py-6 text-sm bg-primary hover:bg-primary/90 text-primary-foreground shadow-md cursor-pointer"
                      onClick={() => {
                        setSubmitted(false)
                        setForm({ ...form, request: "" })
                      }}
                    >
                      Faire une autre demande
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="rounded-3xl border border-border/80 bg-card shadow-xl overflow-hidden h-full flex flex-col justify-between">
                  {/* Form Header */}
                  <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-transparent border-b border-border/70 px-6 sm:px-8 py-5 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary/15 text-primary border border-primary/25 shadow-xs">
                        <BellRing className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="font-serif text-lg font-semibold text-foreground">
                          Formulaire de Demande
                        </h3>
                        <p className="text-xs text-muted-foreground">
                          Transmis directement à la réception
                        </p>
                      </div>
                    </div>
                    <div className="hidden sm:flex items-center gap-1 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-[11px] font-medium text-primary">
                      <Sparkles className="size-3" /> 7j/7
                    </div>
                  </div>

                  {/* Form Body */}
                  <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-5 flex-1 flex flex-col justify-between">
                    <div className="space-y-4">
                      {/* Name & Room Fields */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <Label htmlFor="req-name" className="text-xs font-semibold tracking-wide uppercase text-muted-foreground">
                            Votre Nom complet *
                          </Label>
                          <Input
                            id="req-name"
                            required
                            placeholder="Ex: Jean Dupont"
                            value={form.guest_name}
                            onChange={(e) => setForm((f) => ({ ...f, guest_name: e.target.value }))}
                            className="rounded-xl border-border bg-background/80 h-11 focus-visible:ring-primary/20"
                          />
                        </div>
                        
                        <div className="space-y-1.5">
                          <Label htmlFor="req-room" className="text-xs font-semibold tracking-wide uppercase text-muted-foreground">
                            Chambre ou Suite *
                          </Label>
                          <Input
                            id="req-room"
                            required
                            placeholder="Ex: Suite Atlas ou Ch. 102"
                            value={form.room_name}
                            onChange={(e) => setForm((f) => ({ ...f, room_name: e.target.value }))}
                            className="rounded-xl border-border bg-background/80 h-11 focus-visible:ring-primary/20"
                          />
                        </div>
                      </div>

                      {/* Quick Select Presets */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <Label className="text-xs font-semibold tracking-wide uppercase text-muted-foreground">
                            Suggestions rapides
                          </Label>
                          <span className="text-[11px] text-muted-foreground">Cliquez pour insérer</span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {PRESET_REQUESTS.map((preset, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => handlePresetClick(preset.text)}
                              className="text-xs px-2.5 py-1 rounded-full border border-border/80 bg-muted/40 hover:bg-primary/10 hover:border-primary/30 hover:text-primary transition-all duration-200 cursor-pointer"
                            >
                              + {preset.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Request Detail */}
                      <div className="space-y-1.5">
                        <Label htmlFor="req-desc" className="text-xs font-semibold tracking-wide uppercase text-muted-foreground">
                          Détail de votre demande *
                        </Label>
                        <Textarea
                          id="req-desc"
                          required
                          rows={3}
                          placeholder="Décrivez votre besoin en quelques mots..."
                          value={form.request}
                          onChange={(e) => setForm((f) => ({ ...f, request: e.target.value }))}
                          className="rounded-xl border-border bg-background/80 resize-none focus-visible:ring-primary/20"
                        />
                      </div>

                      {/* Priority Select */}
                      <div className="space-y-1.5">
                        <Label className="text-xs font-semibold tracking-wide uppercase text-muted-foreground flex items-center gap-1.5">
                          <HelpCircle className="h-3.5 w-3.5" /> Niveau d'urgence
                        </Label>
                        <Select value={form.priority} onValueChange={(val) => setForm({ ...form, priority: val })}>
                          <SelectTrigger className="w-full rounded-xl border-border bg-background/80 h-11 text-left focus-visible:ring-primary/20">
                            <SelectValue placeholder="Priorité normale" />
                          </SelectTrigger>
                          <SelectContent className="rounded-xl">
                            <SelectItem value="Low">Basse — Quand vous avez le temps</SelectItem>
                            <SelectItem value="Normal">Normale — Dans la journée</SelectItem>
                            <SelectItem value="High">Haute — Prioritaire / Dès que possible</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    {/* Submit Button */}
                    <div className="pt-2">
                      <Button
                        type="submit"
                        disabled={loading}
                        className="w-full h-12 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground font-medium shadow-md transition-all gap-2 text-sm cursor-pointer"
                      >
                        {loading ? (
                          <Loader2 className="h-5 w-5 animate-spin" />
                        ) : (
                          <Send className="h-4 w-4" />
                        )}
                        {loading ? "Transmission en cours..." : "Envoyer ma demande au personnel"}
                      </Button>
                    </div>
                  </form>
                </div>
              )}
            </Reveal>
          </div>

          {/* RIGHT COLUMN: INFORMATIVE PARAGRAPH & CONCIERGE HIGHLIGHTS */}
          <div className="lg:col-span-5 flex flex-col">
            <Reveal delay={0.2} className="h-full">
              <div className="rounded-3xl border border-border/80 bg-card p-6 sm:p-8 shadow-xl flex flex-col justify-between h-full space-y-6">
                <div className="space-y-5">
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-xs font-semibold text-primary">
                    <HeartHandshake className="size-3.5" /> Une attention sur-mesure
                  </div>

                  <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-foreground leading-snug">
                    Un service d'exception pour un séjour sans contrainte
                  </h3>

                  <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                    Au <strong>Riad Timskrine</strong>, chaque détail compte. Que vous ayez besoin d'un rafraîchissement de votre chambre, d'équipements additionnels, ou d'une réservation pour découvrir la vallée de l'Ourika, notre équipe dévouée se tient à votre entière disposition.
                  </p>

                  {/* Highlights list */}
                  <div className="space-y-4 pt-2">
                    <div className="flex items-start gap-3.5 p-3 rounded-2xl bg-muted/40 border border-border/60">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <BedDouble className="h-4 w-4" />
                      </div>
                      <div>
                        <h4 className="text-xs font-semibold text-foreground">Confort &amp; Aménagements</h4>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          Linge frais, serviettes supplémentaires, oreillers à la demande ou fer à repasser.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3.5 p-3 rounded-2xl bg-muted/40 border border-border/60">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-secondary/15 text-secondary">
                        <ConciergeBell className="h-4 w-4" />
                      </div>
                      <div>
                        <h4 className="text-xs font-semibold text-foreground">Conciergerie &amp; Déplacements</h4>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          Réservation de taxi, navettes aéroport, excursions guidées et conseils personnalisés.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3.5 p-3 rounded-2xl bg-muted/40 border border-border/60">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600">
                        <Clock className="h-4 w-4" />
                      </div>
                      <div>
                        <h4 className="text-xs font-semibold text-foreground">Disponibilité Continue</h4>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          Prise en charge rapide et discrète avec un délai de réponse moyen de 15 minutes.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Direct Contact Footer Box */}
                <div className="pt-4 border-t border-border/60 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <Phone className="size-3.5 text-primary" />
                    <span>Réception : <strong>{settings.hotel_phone || "+212 5 24 00 00 00"}</strong></span>
                  </div>
                  {settings.hotel_whatsapp && (
                    <a
                      href={`https://wa.me/${settings.hotel_whatsapp.replace(/[^0-9]/g, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-emerald-600 font-medium hover:underline"
                    >
                      <MessageCircle className="size-3.5" /> WhatsApp Direct
                    </a>
                  )}
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  )
}
