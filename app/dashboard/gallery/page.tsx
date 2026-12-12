"use client"

import { useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  GripVertical,
  ImagePlus,
  Link2,
  Loader2,
  Pencil,
  Plus,
  Save,
  Trash2,
  Upload,
  X,
} from "lucide-react"
import { toast } from "sonner"

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api"
const LARAVEL_BASE = (process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api").replace("/api", "")

function resolveUrl(src: string): string {
  if (!src) return "/placeholder.svg"
  if (src.startsWith("http://") || src.startsWith("https://")) return src
  if (src.startsWith("/storage/")) return `${LARAVEL_BASE}${src}`
  return src
}

const SPAN_OPTIONS = [
  { value: "col-span-1 row-span-1", label: "Normal (1×1)" },
  { value: "col-span-2 row-span-1", label: "Large horizontale (2×1)" },
  { value: "col-span-1 row-span-2", label: "Large verticale (1×2)" },
  { value: "col-span-2 row-span-2", label: "Très grande (2×2)" },
]

type GalleryImg = {
  id: number
  src: string
  alt: string
  span: string
  sort_order: number
}

type FormState = {
  src: string
  alt: string
  span: string
  uploadMode: "url" | "file"
}

const DEFAULT_FORM: FormState = {
  src: "",
  alt: "",
  span: "col-span-1 row-span-1",
  uploadMode: "url",
}

export default function GalleryAdminPage() {
  const [images, setImages] = useState<GalleryImg[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [addOpen, setAddOpen] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [editTarget, setEditTarget] = useState<GalleryImg | null>(null)
  const [form, setForm] = useState<FormState>(DEFAULT_FORM)
  const [editForm, setEditForm] = useState<FormState>(DEFAULT_FORM)
  const fileRef = useRef<HTMLInputElement>(null)
  const editFileRef = useRef<HTMLInputElement>(null)

  async function fetchImages() {
    try {
      const res = await fetch(`${API_BASE}/public/gallery`)
      if (res.ok) setImages(await res.json())
    } catch {
      toast.error("Impossible de charger la galerie.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchImages() }, [])

  // ── Upload file ──────────────────────────────────────────────────────────
  async function uploadFile(file: File): Promise<string | null> {
    setUploading(true)
    try {
      const fd = new FormData()
      fd.append("image", file)
      const res = await fetch(`${API_BASE}/public/gallery/upload`, { method: "POST", body: fd })
      const data = await res.json()
      if (res.ok && data.url) return data.url
      toast.error("Erreur upload : " + (data.error || "inconnue"))
      return null
    } catch {
      toast.error("Connexion échouée.")
      return null
    } finally {
      setUploading(false)
    }
  }

  // ── Add image ────────────────────────────────────────────────────────────
  async function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    if (!form.src.trim()) { toast.error("URL ou fichier requis."); return }
    setSaving(true)
    try {
      const res = await fetch(`${API_BASE}/public/gallery`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ src: form.src, alt: form.alt, span: form.span, sort_order: images.length }),
      })
      const data = await res.json()
      if (res.ok && data.success) {
        setImages((prev) => [...prev, data.image])
        setForm(DEFAULT_FORM)
        setAddOpen(false)
        toast.success("Image ajoutée !")
      } else {
        toast.error("Erreur : " + (data.message || "inconnue"))
      }
    } catch {
      toast.error("Connexion échouée.")
    } finally {
      setSaving(false)
    }
  }

  // ── Edit image ───────────────────────────────────────────────────────────
  function openEdit(img: GalleryImg) {
    setEditTarget(img)
    setEditForm({ src: img.src, alt: img.alt, span: img.span, uploadMode: "url" })
    setEditOpen(true)
  }

  async function handleEdit(e: React.FormEvent) {
    e.preventDefault()
    if (!editTarget) return
    setSaving(true)
    try {
      const res = await fetch(`${API_BASE}/public/gallery/${editTarget.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ src: editForm.src, alt: editForm.alt, span: editForm.span }),
      })
      const data = await res.json()
      if (res.ok && data.success) {
        setImages((prev) => prev.map((img) => (img.id === editTarget.id ? data.image : img)))
        setEditOpen(false)
        toast.success("Image mise à jour !")
      } else {
        toast.error("Erreur : " + (data.message || "inconnue"))
      }
    } catch {
      toast.error("Connexion échouée.")
    } finally {
      setSaving(false)
    }
  }

  // ── Delete image ─────────────────────────────────────────────────────────
  async function handleDelete(id: number) {
    if (!confirm("Supprimer cette image de la galerie ?")) return
    try {
      const res = await fetch(`${API_BASE}/public/gallery/${id}`, { method: "DELETE" })
      if (res.ok) {
        setImages((prev) => prev.filter((img) => img.id !== id))
        toast.success("Image supprimée.")
      }
    } catch {
      toast.error("Connexion échouée.")
    }
  }

  // ── Drag-to-reorder ──────────────────────────────────────────────────────
  const dragIndex = useRef<number | null>(null)

  function onDragStart(i: number) { dragIndex.current = i }

  function onDrop(i: number) {
    if (dragIndex.current === null || dragIndex.current === i) return
    const next = [...images]
    const [moved] = next.splice(dragIndex.current, 1)
    next.splice(i, 0, moved)
    dragIndex.current = null
    setImages(next)
    // Persist new order
    fetch(`${API_BASE}/public/gallery/reorder`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ order: next.map((img) => img.id) }),
    }).catch(() => toast.error("Erreur sauvegarde de l'ordre."))
  }

  // ── Upload helpers for forms ─────────────────────────────────────────────
  async function handleFileForForm(
    file: File,
    setter: React.Dispatch<React.SetStateAction<FormState>>
  ) {
    const url = await uploadFile(file)
    if (url) setter((f) => ({ ...f, src: url }))
  }

  // ────────────────────────────────────────────────────────────────────────
  return (
    <div className="p-6 space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-serif font-semibold text-foreground">Galerie photos</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Gérez les images affichées dans la section Galerie du site. Glissez pour réorganiser.
          </p>
        </div>

        <Dialog open={addOpen} onOpenChange={setAddOpen}>
          <DialogTrigger asChild>
            <Button className="rounded-full gap-2">
              <Plus className="size-4" />
              Ajouter une image
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="font-serif">Nouvelle image</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleAdd} className="space-y-4 mt-2">
              {/* Mode switch */}
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, uploadMode: "url" }))}
                  className={`flex-1 flex items-center justify-center gap-2 rounded-lg border py-2 text-sm font-medium transition-colors ${
                    form.uploadMode === "url"
                      ? "border-primary bg-primary/5 text-primary"
                      : "border-border text-muted-foreground hover:border-primary/40"
                  }`}
                >
                  <Link2 className="size-4" /> URL
                </button>
                <button
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, uploadMode: "file" }))}
                  className={`flex-1 flex items-center justify-center gap-2 rounded-lg border py-2 text-sm font-medium transition-colors ${
                    form.uploadMode === "file"
                      ? "border-primary bg-primary/5 text-primary"
                      : "border-border text-muted-foreground hover:border-primary/40"
                  }`}
                >
                  <Upload className="size-4" /> Fichier
                </button>
              </div>

              {form.uploadMode === "url" ? (
                <div className="space-y-1.5">
                  <Label>URL de l&apos;image</Label>
                  <Input
                    value={form.src}
                    onChange={(e) => setForm((f) => ({ ...f, src: e.target.value }))}
                    placeholder="https://example.com/photo.jpg"
                    className="rounded-xl"
                  />
                </div>
              ) : (
                <div className="space-y-1.5">
                  <Label>Fichier image</Label>
                  <div
                    className="flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border p-6 cursor-pointer hover:border-primary/40 transition-colors"
                    onClick={() => fileRef.current?.click()}
                  >
                    {form.src ? (
                      <img src={form.src} alt="preview" className="h-24 w-full object-cover rounded-lg" />
                    ) : (
                      <>
                        <ImagePlus className="size-8 text-muted-foreground" />
                        <p className="text-sm text-muted-foreground">Cliquez pour sélectionner</p>
                      </>
                    )}
                    {uploading && <Loader2 className="size-5 animate-spin text-primary" />}
                  </div>
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0]
                      if (file) await handleFileForForm(file, setForm)
                    }}
                  />
                </div>
              )}

              <div className="space-y-1.5">
                <Label>Texte alternatif (description)</Label>
                <Input
                  value={form.alt}
                  onChange={(e) => setForm((f) => ({ ...f, alt: e.target.value }))}
                  placeholder="Vue sur la piscine du riad…"
                  className="rounded-xl"
                />
              </div>

              <div className="space-y-1.5">
                <Label>Taille dans la grille</Label>
                <Select value={form.span} onValueChange={(v) => setForm((f) => ({ ...f, span: v }))}>
                  <SelectTrigger className="rounded-xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {SPAN_OPTIONS.map((o) => (
                      <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex gap-2 pt-1">
                <Button type="button" variant="outline" className="flex-1 rounded-full" onClick={() => setAddOpen(false)}>
                  Annuler
                </Button>
                <Button type="submit" disabled={saving || uploading} className="flex-1 rounded-full gap-2">
                  {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
                  Ajouter
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Edit dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-serif">Modifier l&apos;image</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleEdit} className="space-y-4 mt-2">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setEditForm((f) => ({ ...f, uploadMode: "url" }))}
                className={`flex-1 flex items-center justify-center gap-2 rounded-lg border py-2 text-sm font-medium transition-colors ${
                  editForm.uploadMode === "url"
                    ? "border-primary bg-primary/5 text-primary"
                    : "border-border text-muted-foreground hover:border-primary/40"
                }`}
              >
                <Link2 className="size-4" /> URL
              </button>
              <button
                type="button"
                onClick={() => setEditForm((f) => ({ ...f, uploadMode: "file" }))}
                className={`flex-1 flex items-center justify-center gap-2 rounded-lg border py-2 text-sm font-medium transition-colors ${
                  editForm.uploadMode === "file"
                    ? "border-primary bg-primary/5 text-primary"
                    : "border-border text-muted-foreground hover:border-primary/40"
                }`}
              >
                <Upload className="size-4" /> Fichier
              </button>
            </div>

            {editForm.uploadMode === "url" ? (
              <div className="space-y-1.5">
                <Label>URL de l&apos;image</Label>
                <Input
                  value={editForm.src}
                  onChange={(e) => setEditForm((f) => ({ ...f, src: e.target.value }))}
                  placeholder="https://example.com/photo.jpg"
                  className="rounded-xl"
                />
              </div>
            ) : (
              <div className="space-y-1.5">
                <Label>Fichier image</Label>
                <div
                  className="flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border p-4 cursor-pointer hover:border-primary/40 transition-colors"
                  onClick={() => editFileRef.current?.click()}
                >
                  {editForm.src ? (
                    <img src={editForm.src} alt="preview" className="h-20 w-full object-cover rounded-lg" />
                  ) : (
                    <>
                      <ImagePlus className="size-7 text-muted-foreground" />
                      <p className="text-sm text-muted-foreground">Cliquez pour changer</p>
                    </>
                  )}
                  {uploading && <Loader2 className="size-5 animate-spin text-primary" />}
                </div>
                <input
                  ref={editFileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0]
                    if (file) await handleFileForForm(file, setEditForm)
                  }}
                />
              </div>
            )}

            <div className="space-y-1.5">
              <Label>Texte alternatif</Label>
              <Input
                value={editForm.alt}
                onChange={(e) => setEditForm((f) => ({ ...f, alt: e.target.value }))}
                className="rounded-xl"
              />
            </div>

            <div className="space-y-1.5">
              <Label>Taille dans la grille</Label>
              <Select value={editForm.span} onValueChange={(v) => setEditForm((f) => ({ ...f, span: v }))}>
                <SelectTrigger className="rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SPAN_OPTIONS.map((o) => (
                    <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex gap-2 pt-1">
              <Button type="button" variant="outline" className="flex-1 rounded-full" onClick={() => setEditOpen(false)}>
                Annuler
              </Button>
              <Button type="submit" disabled={saving || uploading} className="flex-1 rounded-full gap-2">
                {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
                Enregistrer
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-24">
          <Loader2 className="size-8 animate-spin text-primary" />
        </div>
      ) : images.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border py-24 text-center">
          <ImagePlus className="size-12 text-muted-foreground/40 mb-4" />
          <p className="text-muted-foreground">Aucune image dans la galerie.</p>
          <p className="text-sm text-muted-foreground/60 mt-1">Cliquez sur « Ajouter une image » pour commencer.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {images.map((img, i) => (
            <div
              key={img.id}
              draggable
              onDragStart={() => onDragStart(i)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => onDrop(i)}
              className="group relative overflow-hidden rounded-2xl border border-border bg-card shadow-sm aspect-square cursor-grab active:cursor-grabbing"
            >
              <img
                src={resolveUrl(img.src)}
                alt={img.alt || "Galerie"}
                className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              {/* Overlay */}
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors duration-300 flex flex-col" />
              {/* Drag handle */}
              <div className="absolute top-2 left-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="flex size-8 items-center justify-center rounded-full bg-white/20 text-white">
                  <GripVertical className="size-4" />
                </div>
              </div>
              {/* Actions */}
              <div className="absolute top-2 right-2 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => openEdit(img)}
                  className="flex size-8 items-center justify-center rounded-full bg-white/20 text-white hover:bg-white/40 transition-colors"
                  title="Modifier"
                >
                  <Pencil className="size-3.5" />
                </button>
                <button
                  onClick={() => handleDelete(img.id)}
                  className="flex size-8 items-center justify-center rounded-full bg-red-500/80 text-white hover:bg-red-600 transition-colors"
                  title="Supprimer"
                >
                  <Trash2 className="size-3.5" />
                </button>
              </div>
              {/* Span badge */}
              <div className="absolute bottom-2 left-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <span className="text-[10px] bg-black/50 text-white px-2 py-0.5 rounded-full">
                  {SPAN_OPTIONS.find((o) => o.value === img.span)?.label || img.span}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      <p className="text-xs text-muted-foreground text-center pt-2">
        {images.length} image{images.length !== 1 ? "s" : ""} · Glissez-déposez pour réorganiser
      </p>
    </div>
  )
}
