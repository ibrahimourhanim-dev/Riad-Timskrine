"use client"

import React, { useState, useEffect, useRef } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import {
  Save,
  Check,
  Building2,
  Image as ImageIcon,
  Sparkles,
  LayoutTemplate,
  Phone,
  Mail,
  MapPin,
  Clock,
  Star,
  UploadCloud,
  Loader2,
  RefreshCw,
  Eye,
  Globe,
  Share2,
  Sliders,
  BedDouble,
  HeartHandshake,
  Utensils,
  BellRing,
} from "lucide-react"
import { getSettings, updateSettings, uploadSettingImage, getRoomImageUrl } from "@/lib/api"
import { DEFAULT_SETTINGS, type SiteSettings } from "@/lib/settings-context"
import { toast } from "sonner"

export default function SettingsPage() {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [activeTab, setActiveTab] = useState<"general" | "hero" | "about" | "sections" | "dining" | "demands" | "footer">("general")
  const [uploadingField, setUploadingField] = useState<string | null>(null)

  const heroFileRef = useRef<HTMLInputElement>(null)
  const aboutFileRef = useRef<HTMLInputElement>(null)
  const logoFileRef = useRef<HTMLInputElement>(null)
  const menuFileRef = useRef<HTMLInputElement>(null)
  const demandsFileRef = useRef<HTMLInputElement>(null)

  const loadData = async () => {
    setLoading(true)
    try {
      const data = await getSettings()
      if (data && typeof data === "object") {
        setSettings((prev) => ({ ...prev, ...data }))
      }
    } catch {
      toast.error("Erreur lors du chargement des paramètres.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleChange = (key: keyof SiteSettings, value: any) => {
    setSettings((prev) => ({ ...prev, [key]: value }))
  }

  const handleImageUpload = async (field: keyof SiteSettings, file: File) => {
    if (file.size > 12 * 1024 * 1024) {
      toast.error("L'image est trop volumineuse (max 12 Mo).")
      return
    }

    setUploadingField(field as string)
    const res = await uploadSettingImage(file)
    setUploadingField(null)

    if (res.success && res.url) {
      handleChange(field, res.url)
      toast.success("Image téléversée avec succès !")
    } else {
      toast.error(res.error || "Erreur lors du téléversement de l'image.")
    }
  }

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    setSaving(true)
    try {
      const res = await updateSettings(settings)
      if (res) {
        toast.success("Paramètres enregistrés et appliqués au site !", {
          description: "La page d'accueil et le tableau de bord sont à jour.",
        })
      } else {
        toast.error("Erreur lors de l'enregistrement.")
      }
    } catch {
      toast.error("Erreur réseau lors de la sauvegarde.")
    } finally {
      setSaving(false)
    }
  }

  const handleResetDefaults = () => {
    if (confirm("Voulez-vous réinitialiser tous les champs aux valeurs par défaut ?")) {
      setSettings(DEFAULT_SETTINGS)
      toast.info("Valeurs par défaut restaurées. Cliquez sur 'Enregistrer' pour valider.")
    }
  }

  return (
    <div className="space-y-6 max-w-5xl pb-16">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/60 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-3xl font-serif font-semibold text-foreground">General Settings</h1>
            <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20 text-xs">
              Éditeur de contenu du site
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            Modifiez tous les textes, titres, paragraphes, photos et coordonnées de la landing page.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleResetDefaults}
            className="rounded-full text-xs text-muted-foreground hover:text-foreground"
          >
            <RefreshCw className="size-3.5 mr-1" /> Défauts
          </Button>
          <Button
            type="button"
            onClick={() => handleSave()}
            disabled={saving || loading}
            className="rounded-full bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm gap-2"
          >
            {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
            <span>{saving ? "Enregistrement…" : "Enregistrer tout"}</span>
          </Button>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex items-center gap-1.5 p-1.5 bg-muted/60 rounded-2xl border border-border/50 overflow-x-auto text-xs font-medium scrollbar-none">
        <button
          type="button"
          onClick={() => setActiveTab("general")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all whitespace-nowrap cursor-pointer ${
            activeTab === "general"
              ? "bg-card text-foreground shadow-xs font-semibold"
              : "text-muted-foreground hover:text-foreground hover:bg-card/50"
          }`}
        >
          <Building2 className="size-4 text-primary" /> Coordonnées &amp; Riad
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("hero")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all whitespace-nowrap cursor-pointer ${
            activeTab === "hero"
              ? "bg-card text-foreground shadow-xs font-semibold"
              : "text-muted-foreground hover:text-foreground hover:bg-card/50"
          }`}
        >
          <Sparkles className="size-4 text-primary" /> Bannière Hero
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("about")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all whitespace-nowrap cursor-pointer ${
            activeTab === "about"
              ? "bg-card text-foreground shadow-xs font-semibold"
              : "text-muted-foreground hover:text-foreground hover:bg-card/50"
          }`}
        >
          <HeartHandshake className="size-4 text-primary" /> À propos
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("dining")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all whitespace-nowrap cursor-pointer ${
            activeTab === "dining"
              ? "bg-card text-foreground shadow-xs font-semibold"
              : "text-muted-foreground hover:text-foreground hover:bg-card/50"
          }`}
        >
          <Utensils className="size-4 text-primary" /> Restaurant
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("demands")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all whitespace-nowrap cursor-pointer ${
            activeTab === "demands"
              ? "bg-card text-foreground shadow-xs font-semibold"
              : "text-muted-foreground hover:text-foreground hover:bg-card/50"
          }`}
        >
          <BellRing className="size-4 text-primary" /> Service Client
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("sections")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all whitespace-nowrap cursor-pointer ${
            activeTab === "sections"
              ? "bg-card text-foreground shadow-xs font-semibold"
              : "text-muted-foreground hover:text-foreground hover:bg-card/50"
          }`}
        >
          <LayoutTemplate className="size-4 text-primary" /> Titres des sections
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("footer")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all whitespace-nowrap cursor-pointer ${
            activeTab === "footer"
              ? "bg-card text-foreground shadow-xs font-semibold"
              : "text-muted-foreground hover:text-foreground hover:bg-card/50"
          }`}
        >
          <Share2 className="size-4 text-primary" /> Pied de page &amp; Réseaux
        </button>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center p-16 space-y-3">
          <Loader2 className="size-8 animate-spin text-primary" />
          <p className="text-xs text-muted-foreground">Chargement des paramètres…</p>
        </div>
      ) : (
        <form onSubmit={handleSave} className="space-y-6">
          {/* TAB 1: GENERAL & HOTEL INFO */}
          {activeTab === "general" && (
            <Card className="rounded-2xl border-border/60 shadow-xs">
              <CardHeader>
                <CardTitle className="font-serif text-xl">Informations Générales &amp; Coordonnées</CardTitle>
                <CardDescription className="text-xs">
                  Ces informations s&apos;affichent dans l&apos;en-tête, le formulaire de réservation et le pied de page.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Nom de l&apos;établissement</Label>
                    <Input
                      value={settings.hotel_name || ""}
                      onChange={(e) => handleChange("hotel_name", e.target.value)}
                      placeholder="Riad Timskrine"
                      className="rounded-xl text-sm"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Slogan / Région sous le logo</Label>
                    <Input
                      value={settings.hotel_tagline || ""}
                      onChange={(e) => handleChange("hotel_tagline", e.target.value)}
                      placeholder="Ourika · Marrakech"
                      className="rounded-xl text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold flex items-center gap-1.5">
                      <Phone className="size-3.5 text-primary" /> Téléphone Principal
                    </Label>
                    <Input
                      value={settings.hotel_phone || ""}
                      onChange={(e) => handleChange("hotel_phone", e.target.value)}
                      placeholder="+212 5 24 00 00 00"
                      className="rounded-xl text-sm"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold flex items-center gap-1.5">
                      <Phone className="size-3.5 text-emerald-600" /> WhatsApp / Réception
                    </Label>
                    <Input
                      value={settings.hotel_whatsapp || ""}
                      onChange={(e) => handleChange("hotel_whatsapp", e.target.value)}
                      placeholder="+212 6 00 00 00 00"
                      className="rounded-xl text-sm"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold flex items-center gap-1.5">
                      <Mail className="size-3.5 text-primary" /> Email Officiel
                    </Label>
                    <Input
                      type="email"
                      value={settings.hotel_email || ""}
                      onChange={(e) => handleChange("hotel_email", e.target.value)}
                      placeholder="contact@riad-timskrine.com"
                      className="rounded-xl text-sm"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold flex items-center gap-1.5">
                    <MapPin className="size-3.5 text-primary" /> Adresse Complète
                  </Label>
                  <Input
                    value={settings.hotel_address || ""}
                    onChange={(e) => handleChange("hotel_address", e.target.value)}
                    placeholder="Riad Timskrine, Route de l'Ourika, Timskrine 42452, Marrakech"
                    className="rounded-xl text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold flex items-center gap-1.5">
                      <Clock className="size-3.5 text-primary" /> Horaires Réception
                    </Label>
                    <Input
                      value={settings.hotel_reception_hours || ""}
                      onChange={(e) => handleChange("hotel_reception_hours", e.target.value)}
                      placeholder="Ouvert 7j/7, de 8h à 22h"
                      className="rounded-xl text-sm"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold flex items-center gap-1.5">
                      <Star className="size-3.5 text-amber-500 fill-amber-500" /> Note Moyenne
                    </Label>
                    <Input
                      value={settings.hotel_rating || ""}
                      onChange={(e) => handleChange("hotel_rating", e.target.value)}
                      placeholder="9.1"
                      className="rounded-xl text-sm"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Nombre d&apos;avis vérifiés</Label>
                    <Input
                      value={settings.hotel_reviews_count || ""}
                      onChange={(e) => handleChange("hotel_reviews_count", e.target.value)}
                      placeholder="187"
                      className="rounded-xl text-sm"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Lien Google Maps (Itinéraire)</Label>
                  <Input
                    value={settings.hotel_google_maps_url || ""}
                    onChange={(e) => handleChange("hotel_google_maps_url", e.target.value)}
                    placeholder="https://www.google.com/maps/search/..."
                    className="rounded-xl text-sm"
                  />
                </div>
              </CardContent>
            </Card>
          )}

          {/* TAB 2: HERO BANNER */}
          {activeTab === "hero" && (
            <Card className="rounded-2xl border-border/60 shadow-xs">
              <CardHeader>
                <CardTitle className="font-serif text-xl">Bannière Principale (Hero Section)</CardTitle>
                <CardDescription className="text-xs">
                  Personnalisez la première impression des visiteurs dès leur arrivée sur votre site.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                {/* Hero Image Upload & Preview */}
                <div className="space-y-2">
                  <Label className="text-xs font-semibold">Image de Fond Hero</Label>
                  <div className="relative aspect-21/9 w-full rounded-2xl overflow-hidden border border-border bg-black/10 group">
                    <img
                      src={getRoomImageUrl(settings.hero_image, "/images/hero-riad.png")}
                      alt="Aperçu Hero"
                      className="size-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                      <input
                        ref={heroFileRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          if (e.target.files?.[0]) handleImageUpload("hero_image", e.target.files[0])
                        }}
                      />
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => heroFileRef.current?.click()}
                        disabled={uploadingField === "hero_image"}
                        className="rounded-full bg-white text-black hover:bg-white/90 shadow-md text-xs gap-1.5"
                      >
                        {uploadingField === "hero_image" ? (
                          <Loader2 className="size-3.5 animate-spin" />
                        ) : (
                          <UploadCloud className="size-3.5" />
                        )}
                        Changer la photo de fond
                      </Button>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Input
                      value={settings.hero_image || ""}
                      onChange={(e) => handleChange("hero_image", e.target.value)}
                      placeholder="/images/hero-riad.png ou https://..."
                      className="rounded-xl text-xs flex-1"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Badge Supérieur (Eyebrow)</Label>
                    <Input
                      value={settings.hero_eyebrow || ""}
                      onChange={(e) => handleChange("hero_eyebrow", e.target.value)}
                      placeholder="Vallée de l'Ourika"
                      className="rounded-xl text-sm"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Badge Localisation en bas</Label>
                    <Input
                      value={settings.hero_location_badge || ""}
                      onChange={(e) => handleChange("hero_location_badge", e.target.value)}
                      placeholder="Route de l'Ourika, à 35 km de Marrakech"
                      className="rounded-xl text-sm"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Grand Titre Principal</Label>
                  <Input
                    value={settings.hero_title || ""}
                    onChange={(e) => handleChange("hero_title", e.target.value)}
                    placeholder="Riad Timskrine"
                    className="rounded-xl text-base font-serif font-bold"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Sous-titre / Description</Label>
                  <Textarea
                    rows={3}
                    value={settings.hero_subtitle || ""}
                    onChange={(e) => handleChange("hero_subtitle", e.target.value)}
                    placeholder="Un havre de paix dans la vallée de l'Ourika..."
                    className="rounded-xl text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-border/40">
                  <div className="space-y-2 p-3 bg-muted/30 rounded-xl border border-border/50">
                    <Label className="text-xs font-semibold text-primary">Bouton Principal (CTA 1)</Label>
                    <Input
                      value={settings.hero_cta_primary_text || ""}
                      onChange={(e) => handleChange("hero_cta_primary_text", e.target.value)}
                      placeholder="Réserver mon séjour"
                      className="rounded-xl text-xs"
                    />
                    <Input
                      value={settings.hero_cta_primary_link || ""}
                      onChange={(e) => handleChange("hero_cta_primary_link", e.target.value)}
                      placeholder="#contact"
                      className="rounded-xl text-xs"
                    />
                  </div>

                  <div className="space-y-2 p-3 bg-muted/30 rounded-xl border border-border/50">
                    <Label className="text-xs font-semibold text-foreground">Bouton Secondaire (CTA 2)</Label>
                    <Input
                      value={settings.hero_cta_secondary_text || ""}
                      onChange={(e) => handleChange("hero_cta_secondary_text", e.target.value)}
                      placeholder="Découvrir les chambres"
                      className="rounded-xl text-xs"
                    />
                    <Input
                      value={settings.hero_cta_secondary_link || ""}
                      onChange={(e) => handleChange("hero_cta_secondary_link", e.target.value)}
                      placeholder="#chambres"
                      className="rounded-xl text-xs"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* TAB 3: ABOUT SECTION */}
          {activeTab === "about" && (
            <Card className="rounded-2xl border-border/60 shadow-xs">
              <CardHeader>
                <CardTitle className="font-serif text-xl">Section À propos (L&apos;Esprit du Riad)</CardTitle>
                <CardDescription className="text-xs">
                  Modifiez l&apos;histoire, la présentation et les points forts du Riad Timskrine.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Badge (Eyebrow)</Label>
                    <Input
                      value={settings.about_eyebrow || ""}
                      onChange={(e) => handleChange("about_eyebrow", e.target.value)}
                      placeholder="À propos"
                      className="rounded-xl text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold">Badge Expérience</Label>
                      <Input
                        value={settings.about_badge_years || ""}
                        onChange={(e) => handleChange("about_badge_years", e.target.value)}
                        placeholder="15 ans"
                        className="rounded-xl text-sm"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold">Texte Badge</Label>
                      <Input
                        value={settings.about_badge_text || ""}
                        onChange={(e) => handleChange("about_badge_text", e.target.value)}
                        placeholder="d'hospitalité"
                        className="rounded-xl text-sm"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Grand Titre de la Section</Label>
                  <Input
                    value={settings.about_title || ""}
                    onChange={(e) => handleChange("about_title", e.target.value)}
                    placeholder="Un refuge authentique entre jardins et montagnes"
                    className="rounded-xl text-base font-serif"
                  />
                </div>

                {/* About Image Upload */}
                <div className="space-y-2">
                  <Label className="text-xs font-semibold">Photo de la Section À Propos</Label>
                  <div className="relative aspect-16/9 w-full max-w-md rounded-2xl overflow-hidden border border-border bg-black/10 group">
                    <img
                      src={getRoomImageUrl(settings.about_image, "/images/about-riad.png")}
                      alt="Aperçu À propos"
                      className="size-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <input
                        ref={aboutFileRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          if (e.target.files?.[0]) handleImageUpload("about_image", e.target.files[0])
                        }}
                      />
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => aboutFileRef.current?.click()}
                        disabled={uploadingField === "about_image"}
                        className="rounded-full bg-white text-black hover:bg-white/90 shadow-md text-xs gap-1.5"
                      >
                        {uploadingField === "about_image" ? (
                          <Loader2 className="size-3.5 animate-spin" />
                        ) : (
                          <UploadCloud className="size-3.5" />
                        )}
                        Changer la photo
                      </Button>
                    </div>
                  </div>
                  <Input
                    value={settings.about_image || ""}
                    onChange={(e) => handleChange("about_image", e.target.value)}
                    placeholder="/images/about-riad.png"
                    className="rounded-xl text-xs"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Premier Paragraphe</Label>
                  <Textarea
                    rows={3}
                    value={settings.about_paragraph_1 || ""}
                    onChange={(e) => handleChange("about_paragraph_1", e.target.value)}
                    className="rounded-xl text-sm leading-relaxed"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Deuxième Paragraphe</Label>
                  <Textarea
                    rows={3}
                    value={settings.about_paragraph_2 || ""}
                    onChange={(e) => handleChange("about_paragraph_2", e.target.value)}
                    className="rounded-xl text-sm leading-relaxed"
                  />
                </div>

                {/* 3 Highlights */}
                <div className="pt-3 border-t border-border/50 space-y-3">
                  <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Les 3 Points Forts (Cards)
                  </Label>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className="p-3.5 rounded-xl border border-border bg-muted/20 space-y-2">
                      <Label className="text-[11px] font-semibold text-primary">Point Fort 1</Label>
                      <Input
                        value={settings.about_h1_title || ""}
                        onChange={(e) => handleChange("about_h1_title", e.target.value)}
                        placeholder="35 min de Marrakech"
                        className="rounded-xl text-xs"
                      />
                      <Textarea
                        rows={2}
                        value={settings.about_h1_text || ""}
                        onChange={(e) => handleChange("about_h1_text", e.target.value)}
                        placeholder="Description..."
                        className="rounded-xl text-xs"
                      />
                    </div>

                    <div className="p-3.5 rounded-xl border border-border bg-muted/20 space-y-2">
                      <Label className="text-[11px] font-semibold text-primary">Point Fort 2</Label>
                      <Input
                        value={settings.about_h2_title || ""}
                        onChange={(e) => handleChange("about_h2_title", e.target.value)}
                        placeholder="Au pied de l'Atlas"
                        className="rounded-xl text-xs"
                      />
                      <Textarea
                        rows={2}
                        value={settings.about_h2_text || ""}
                        onChange={(e) => handleChange("about_h2_text", e.target.value)}
                        placeholder="Description..."
                        className="rounded-xl text-xs"
                      />
                    </div>

                    <div className="p-3.5 rounded-xl border border-border bg-muted/20 space-y-2">
                      <Label className="text-[11px] font-semibold text-primary">Point Fort 3</Label>
                      <Input
                        value={settings.about_h3_title || ""}
                        onChange={(e) => handleChange("about_h3_title", e.target.value)}
                        placeholder="Hospitalité marocaine"
                        className="rounded-xl text-xs"
                      />
                      <Textarea
                        rows={2}
                        value={settings.about_h3_text || ""}
                        onChange={(e) => handleChange("about_h3_text", e.target.value)}
                        placeholder="Description..."
                        className="rounded-xl text-xs"
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* TAB 4: SECTION HEADINGS */}
          {activeTab === "sections" && (
            <div className="space-y-6">
              {/* Rooms Section Headings */}
              <Card className="rounded-2xl border-border/60 shadow-xs">
                <CardHeader className="pb-3">
                  <CardTitle className="font-serif text-lg flex items-center gap-2">
                    <BedDouble className="size-4 text-primary" /> Section Chambres &amp; Suites
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold">Badge</Label>
                      <Input
                        value={settings.rooms_eyebrow || ""}
                        onChange={(e) => handleChange("rooms_eyebrow", e.target.value)}
                        placeholder="Nos chambres"
                        className="rounded-xl text-xs"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold">Titre</Label>
                      <Input
                        value={settings.rooms_title || ""}
                        onChange={(e) => handleChange("rooms_title", e.target.value)}
                        placeholder="Des espaces pensés pour votre repos"
                        className="rounded-xl text-xs"
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Sous-titre descriptif</Label>
                    <Textarea
                      rows={2}
                      value={settings.rooms_subtitle || ""}
                      onChange={(e) => handleChange("rooms_subtitle", e.target.value)}
                      className="rounded-xl text-xs"
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Amenities Section Headings */}
              <Card className="rounded-2xl border-border/60 shadow-xs">
                <CardHeader className="pb-3">
                  <CardTitle className="font-serif text-lg flex items-center gap-2">
                    <Sparkles className="size-4 text-primary" /> Section Équipements &amp; Prestations
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold">Badge</Label>
                      <Input
                        value={settings.amenities_eyebrow || ""}
                        onChange={(e) => handleChange("amenities_eyebrow", e.target.value)}
                        placeholder="Le confort du riad"
                        className="rounded-xl text-xs"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold">Titre</Label>
                      <Input
                        value={settings.amenities_title || ""}
                        onChange={(e) => handleChange("amenities_title", e.target.value)}
                        placeholder="Équipements & services"
                        className="rounded-xl text-xs"
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Sous-titre descriptif</Label>
                    <Textarea
                      rows={2}
                      value={settings.amenities_subtitle || ""}
                      onChange={(e) => handleChange("amenities_subtitle", e.target.value)}
                      className="rounded-xl text-xs"
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Gallery Section Headings */}
              <Card className="rounded-2xl border-border/60 shadow-xs">
                <CardHeader className="pb-3">
                  <CardTitle className="font-serif text-lg flex items-center gap-2">
                    <ImageIcon className="size-4 text-primary" /> Section Galerie Photos
                  </CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Badge</Label>
                    <Input
                      value={settings.gallery_eyebrow || ""}
                      onChange={(e) => handleChange("gallery_eyebrow", e.target.value)}
                      placeholder="Galerie"
                      className="rounded-xl text-xs"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Titre</Label>
                    <Input
                      value={settings.gallery_title || ""}
                      onChange={(e) => handleChange("gallery_title", e.target.value)}
                      placeholder="L'âme du riad en images"
                      className="rounded-xl text-xs"
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Testimonials Section Headings */}
              <Card className="rounded-2xl border-border/60 shadow-xs">
                <CardHeader className="pb-3">
                  <CardTitle className="font-serif text-lg flex items-center gap-2">
                    <Star className="size-4 text-primary" /> Section Témoignages &amp; Avis
                  </CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Badge</Label>
                    <Input
                      value={settings.testimonials_eyebrow || ""}
                      onChange={(e) => handleChange("testimonials_eyebrow", e.target.value)}
                      placeholder="Ils nous ont visités"
                      className="rounded-xl text-xs"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Titre</Label>
                    <Input
                      value={settings.testimonials_title || ""}
                      onChange={(e) => handleChange("testimonials_title", e.target.value)}
                      placeholder="Ce que nos hôtes disent de nous"
                      className="rounded-xl text-xs"
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Booking & Devis Section Headings */}
              <Card className="rounded-2xl border-border/60 shadow-xs">
                <CardHeader className="pb-3">
                  <CardTitle className="font-serif text-lg flex items-center gap-2">
                    <LayoutTemplate className="size-4 text-primary" /> Section Réservation &amp; Devis
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold">Badge</Label>
                      <Input
                        value={settings.booking_eyebrow || ""}
                        onChange={(e) => handleChange("booking_eyebrow", e.target.value)}
                        placeholder="Réservation & Contact"
                        className="rounded-xl text-xs"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold">Titre</Label>
                      <Input
                        value={settings.booking_title || ""}
                        onChange={(e) => handleChange("booking_title", e.target.value)}
                        placeholder="Demandez votre devis"
                        className="rounded-xl text-xs"
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Sous-titre descriptif</Label>
                    <Textarea
                      rows={2}
                      value={settings.booking_subtitle || ""}
                      onChange={(e) => handleChange("booking_subtitle", e.target.value)}
                      className="rounded-xl text-xs"
                    />
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* DINING TAB */}
          {activeTab === "dining" && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <Card className="border-border/60 shadow-sm overflow-hidden">
                <div className="h-1.5 w-full bg-gradient-to-r from-emerald-500 to-green-500" />
                <CardHeader className="bg-card">
                  <CardTitle className="flex items-center gap-2">
                    <Utensils className="size-5 text-emerald-500" />
                    Section Restaurant & Menu
                  </CardTitle>
                  <CardDescription>
                    Gérez les textes et le menu de la section Restaurant (affichée sur la page d'accueil).
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6 p-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label className="text-muted-foreground uppercase text-[10px] tracking-wider font-bold">
                          Sur-titre (Eyebrow)
                        </Label>
                        <Input
                          value={settings.dining_eyebrow || ""}
                          onChange={(e) => handleChange("dining_eyebrow", e.target.value)}
                          className="font-medium rounded-xl"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-muted-foreground uppercase text-[10px] tracking-wider font-bold">
                          Titre principal
                        </Label>
                        <Input
                          value={settings.dining_title || ""}
                          onChange={(e) => handleChange("dining_title", e.target.value)}
                          className="font-serif text-lg rounded-xl"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-muted-foreground uppercase text-[10px] tracking-wider font-bold">
                          Sous-titre / Description
                        </Label>
                        <Textarea
                          value={settings.dining_subtitle || ""}
                          onChange={(e) => handleChange("dining_subtitle", e.target.value)}
                          rows={3}
                          className="resize-none rounded-xl"
                        />
                      </div>
                    </div>

                    {/* Upload Image du Menu */}
                    <div className="space-y-2">
                      <Label className="text-muted-foreground uppercase text-[10px] tracking-wider font-bold">
                        Image du Menu
                      </Label>
                      <div className="rounded-xl border border-border/60 bg-muted/20 p-4 space-y-4">
                        {settings.dining_menu_image ? (
                          <div className="relative aspect-[3/4] overflow-hidden rounded-lg border border-border/50 group bg-black/5">
                            <img
                              src={getRoomImageUrl(settings.dining_menu_image)}
                              alt="Menu Preview"
                              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                              <Button
                                type="button"
                                variant="secondary"
                                size="sm"
                                className="rounded-full shadow-lg"
                                onClick={() => menuFileRef.current?.click()}
                              >
                                <RefreshCw className="size-4 mr-2" /> Remplacer
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <div
                            className="aspect-[3/4] flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-border/60 bg-card hover:bg-muted/40 hover:border-primary/40 transition-colors cursor-pointer"
                            onClick={() => menuFileRef.current?.click()}
                          >
                            <ImageIcon className="size-8 text-muted-foreground/50 mb-3" />
                            <p className="text-sm font-medium text-foreground">Ajouter une image</p>
                            <p className="text-xs text-muted-foreground mt-1 text-center px-4">
                              Cliquez pour parcourir vos fichiers
                            </p>
                          </div>
                        )}
                        
                        <div className="flex gap-2">
                          <Input
                            value={settings.dining_menu_image || ""}
                            onChange={(e) => handleChange("dining_menu_image", e.target.value)}
                            placeholder="/images/menu.jpg ou https://..."
                            className="flex-1 rounded-xl font-mono text-xs"
                          />
                          <input
                            type="file"
                            ref={menuFileRef}
                            className="hidden"
                            accept="image/*"
                            onChange={(e) => {
                              if (e.target.files && e.target.files.length > 0) {
                                handleImageUpload("dining_menu_image", e.target.files[0])
                              }
                            }}
                          />
                          <Button
                            type="button"
                            variant="secondary"
                            className="rounded-xl shrink-0"
                            disabled={uploadingField === "dining_menu_image"}
                            onClick={() => menuFileRef.current?.click()}
                          >
                            {uploadingField === "dining_menu_image" ? (
                              <Loader2 className="size-4 animate-spin" />
                            ) : (
                              <UploadCloud className="size-4" />
                            )}
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* DEMANDS TAB */}
          {activeTab === "demands" && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <Card className="border-border/60 shadow-sm overflow-hidden">
                <div className="h-1.5 w-full bg-gradient-to-r from-blue-500 to-indigo-500" />
                <CardHeader className="bg-card">
                  <CardTitle className="flex items-center gap-2">
                    <BellRing className="size-5 text-blue-500" />
                    Section Service Client
                  </CardTitle>
                  <CardDescription>
                    Gérez les textes et l'image de la section de Demandes Spéciales.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6 p-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label className="text-muted-foreground uppercase text-[10px] tracking-wider font-bold">
                          Sur-titre (Eyebrow)
                        </Label>
                        <Input
                          value={settings.demands_eyebrow || ""}
                          onChange={(e) => handleChange("demands_eyebrow", e.target.value)}
                          className="font-medium rounded-xl"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-muted-foreground uppercase text-[10px] tracking-wider font-bold">
                          Titre principal
                        </Label>
                        <Input
                          value={settings.demands_title || ""}
                          onChange={(e) => handleChange("demands_title", e.target.value)}
                          className="font-serif text-lg rounded-xl"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-muted-foreground uppercase text-[10px] tracking-wider font-bold">
                          Sous-titre / Description
                        </Label>
                        <Textarea
                          value={settings.demands_subtitle || ""}
                          onChange={(e) => handleChange("demands_subtitle", e.target.value)}
                          rows={3}
                          className="resize-none rounded-xl"
                        />
                      </div>
                    </div>

                    {/* Upload Image du Service */}
                    <div className="space-y-2">
                      <Label className="text-muted-foreground uppercase text-[10px] tracking-wider font-bold">
                        Image d'illustration
                      </Label>
                      <div className="rounded-xl border border-border/60 bg-muted/20 p-4 space-y-4">
                        {settings.demands_image ? (
                          <div className="relative aspect-[3/4] overflow-hidden rounded-lg border border-border/50 group bg-black/5">
                            <img
                              src={getRoomImageUrl(settings.demands_image)}
                              alt="Demands Preview"
                              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                              <Button
                                type="button"
                                variant="secondary"
                                size="sm"
                                className="rounded-full shadow-lg"
                                onClick={() => demandsFileRef.current?.click()}
                              >
                                <RefreshCw className="size-4 mr-2" /> Remplacer
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <div
                            className="aspect-[3/4] flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-border/60 bg-card hover:bg-muted/40 hover:border-primary/40 transition-colors cursor-pointer"
                            onClick={() => demandsFileRef.current?.click()}
                          >
                            <ImageIcon className="size-8 text-muted-foreground/50 mb-3" />
                            <p className="text-sm font-medium text-foreground">Ajouter une image</p>
                            <p className="text-xs text-muted-foreground mt-1 text-center px-4">
                              Cliquez pour parcourir vos fichiers
                            </p>
                          </div>
                        )}
                        
                        <div className="flex gap-2">
                          <Input
                            value={settings.demands_image || ""}
                            onChange={(e) => handleChange("demands_image", e.target.value)}
                            placeholder="/images/service.jpg ou https://..."
                            className="flex-1 rounded-xl font-mono text-xs"
                          />
                          <input
                            type="file"
                            ref={demandsFileRef}
                            className="hidden"
                            accept="image/*"
                            onChange={(e) => {
                              if (e.target.files && e.target.files.length > 0) {
                                handleImageUpload("demands_image", e.target.files[0])
                              }
                            }}
                          />
                          <Button
                            type="button"
                            variant="secondary"
                            className="rounded-xl shrink-0"
                            disabled={uploadingField === "demands_image"}
                            onClick={() => demandsFileRef.current?.click()}
                          >
                            {uploadingField === "demands_image" ? (
                              <Loader2 className="size-4 animate-spin" />
                            ) : (
                              <UploadCloud className="size-4" />
                            )}
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* TAB 5: FOOTER & SOCIALS */}
          {activeTab === "footer" && (
            <Card className="rounded-2xl border-border/60 shadow-xs">
              <CardHeader>
                <CardTitle className="font-serif text-xl">Pied de Page &amp; Réseaux Sociaux</CardTitle>
                <CardDescription className="text-xs">
                  Configurez la description de bas de page, vos liens Instagram, Facebook et TripAdvisor.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Description du Riad (Footer)</Label>
                  <Textarea
                    rows={3}
                    value={settings.footer_description || ""}
                    onChange={(e) => handleChange("footer_description", e.target.value)}
                    className="rounded-xl text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold flex items-center gap-1.5">
                      <Globe className="size-3.5 text-pink-600" /> Lien Instagram
                    </Label>
                    <Input
                      value={settings.footer_instagram || ""}
                      onChange={(e) => handleChange("footer_instagram", e.target.value)}
                      placeholder="https://instagram.com/riadtimskrine"
                      className="rounded-xl text-sm"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold flex items-center gap-1.5">
                      <Globe className="size-3.5 text-blue-600" /> Lien Facebook
                    </Label>
                    <Input
                      value={settings.footer_facebook || ""}
                      onChange={(e) => handleChange("footer_facebook", e.target.value)}
                      placeholder="https://facebook.com/riadtimskrine"
                      className="rounded-xl text-sm"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold flex items-center gap-1.5">
                      <Globe className="size-3.5 text-emerald-600" /> Lien TripAdvisor
                    </Label>
                    <Input
                      value={settings.footer_tripadvisor || ""}
                      onChange={(e) => handleChange("footer_tripadvisor", e.target.value)}
                      placeholder="https://tripadvisor.com/..."
                      className="rounded-xl text-sm"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Texte de Copyright</Label>
                  <Input
                    value={settings.footer_copyright || ""}
                    onChange={(e) => handleChange("footer_copyright", e.target.value)}
                    placeholder="© 2026 Riad Timskrine. Tous droits réservés."
                    className="rounded-xl text-sm"
                  />
                </div>
              </CardContent>
            </Card>
          )}

          {/* Bottom Save Bar */}
          <div className="sticky bottom-4 z-20 flex items-center justify-between p-4 bg-card/95 backdrop-blur-md rounded-2xl border border-border shadow-lg">
            <div className="text-xs text-muted-foreground hidden sm:block">
              Cliquez pour synchroniser tous les textes et photos en direct.
            </div>
            <div className="flex items-center gap-3 ml-auto">
              <Button
                type="button"
                variant="outline"
                onClick={handleResetDefaults}
                className="rounded-full text-xs"
              >
                Réinitialiser
              </Button>
              <Button
                type="submit"
                disabled={saving}
                className="rounded-full bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm px-6 gap-2"
              >
                {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
                <span>{saving ? "Enregistrement en cours…" : "Enregistrer les modifications"}</span>
              </Button>
            </div>
          </div>
        </form>
      )}
    </div>
  )
}
