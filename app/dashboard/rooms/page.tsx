"use client"

import React, { useState, useEffect, useCallback, useRef } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog"
import {
  Plus,
  Trash2,
  Edit,
  Loader2,
  RefreshCw,
  User,
  CalendarX,
  UploadCloud,
  Camera,
  Check,
  Star,
  ChevronLeft,
  ChevronRight,
  Link as LinkIcon,
  X,
  Eye,
  Images,
} from "lucide-react"
import {
  getRooms,
  getReservations,
  createResource,
  updateResource,
  deleteResource,
  uploadRoomImages,
  getRoomImageUrl,
} from "@/lib/api"
import { toast } from "sonner"

/** Returns true if today is between check_in and check_out (inclusive) */
function isActiveToday(checkIn: string, checkOut: string): boolean {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const start = new Date(checkIn)
  const end = new Date(checkOut)
  return today >= start && today < end
}

/** Given all reservations, find the active one for a room (by room_name match) */
function getActiveReservation(roomName: string, reservations: any[]) {
  return (
    reservations.find(
      (r) =>
        r.room_name === roomName &&
        (r.status === "Confirmed" || r.status === "confirmee" || r.status === "CheckedIn") &&
        isActiveToday(r.check_in, r.check_out)
    ) || null
  )
}

/** Multi-image picker for Rooms with Upload and URL tabs, Thumbnail strip, and Main image selector */
function RoomMultiImagePicker({
  mainImage,
  images,
  onChange,
}: {
  mainImage: string
  images: string[]
  onChange: (main: string, allImages: string[]) => void
}) {
  const [activeTab, setActiveTab] = useState<"upload" | "url">("upload")
  const [uploading, setUploading] = useState(false)
  const [urlInput, setUrlInput] = useState("")
  const [previewIndex, setPreviewIndex] = useState(0)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Ensure unified list of images
  const allImagesList = Array.from(
    new Set([mainImage, ...(Array.isArray(images) ? images : [])].filter(Boolean))
  )

  const currentPreviewUrl =
    allImagesList.length > 0
      ? getRoomImageUrl(allImagesList[previewIndex] || allImagesList[0])
      : "/images/room-jardin.png"

  const handleFilesUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files
    if (!fileList || fileList.length === 0) return

    const filesArray = Array.from(fileList)

    // Check size limit for each
    const oversized = filesArray.some((f) => f.size > 10 * 1024 * 1024)
    if (oversized) {
      toast.error("Une ou plusieurs images dépassent la taille maximale de 10 Mo.")
      return
    }

    setUploading(true)
    const res = await uploadRoomImages(filesArray)
    setUploading(false)

    if (res.success && res.urls.length > 0) {
      const updatedList = Array.from(new Set([...allImagesList, ...res.urls]))
      const newMain = mainImage || updatedList[0] || ""
      onChange(newMain, updatedList)
      toast.success(`${res.urls.length} photo(s) téléversée(s) avec succès !`)
    } else {
      toast.error(res.error || "Erreur lors du téléversement des images.")
    }

    if (fileInputRef.current) fileInputRef.current.value = ""
  }

  const handleAddUrl = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = urlInput.trim()
    if (!trimmed) return

    if (!trimmed.startsWith("http://") && !trimmed.startsWith("https://") && !trimmed.startsWith("/")) {
      toast.error("Veuillez entrer une URL valide (ex: https://... ou /images/...)")
      return
    }

    const updatedList = Array.from(new Set([...allImagesList, trimmed]))
    const newMain = mainImage || updatedList[0] || ""
    onChange(newMain, updatedList)
    setUrlInput("")
    toast.success("Image ajoutée via URL !")
  }

  const handleSetMain = (url: string) => {
    const rest = allImagesList.filter((u) => u !== url)
    const reordered = [url, ...rest]
    onChange(url, reordered)
    setPreviewIndex(0)
    toast.success("Photo principale mise à jour !")
  }

  const handleRemoveImage = (urlToRemove: string) => {
    const updated = allImagesList.filter((u) => u !== urlToRemove)
    const newMain = urlToRemove === mainImage ? updated[0] || "" : mainImage
    onChange(newMain, updated)
    if (previewIndex >= updated.length) {
      setPreviewIndex(Math.max(0, updated.length - 1))
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Galerie de photos ({allImagesList.length})
          </Label>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            Ajoutez plusieurs photos et désignez la photo de couverture principale.
          </p>
        </div>
        {allImagesList.length > 0 && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onChange("", [])}
            className="text-xs text-muted-foreground hover:text-destructive h-7 px-2"
          >
            <X className="h-3 w-3 mr-1" /> Tout effacer
          </Button>
        )}
      </div>

      {/* Large Slide Preview */}
      <div className="relative aspect-video w-full rounded-2xl overflow-hidden border border-border bg-black/5 shadow-inner group">
        <img
          src={currentPreviewUrl}
          alt="Aperçu sélectionné"
          className="size-full object-cover transition-all duration-300"
        />

        {/* Slide Controls (if multiple) */}
        {allImagesList.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => setPreviewIndex((prev) => (prev > 0 ? prev - 1 : allImagesList.length - 1))}
              className="absolute left-2.5 top-1/2 -translate-y-1/2 size-8 rounded-full bg-black/60 hover:bg-black/85 text-white flex items-center justify-center backdrop-blur-xs transition-all shadow-md cursor-pointer hover:scale-105"
            >
              <ChevronLeft className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => setPreviewIndex((prev) => (prev < allImagesList.length - 1 ? prev + 1 : 0))}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 size-8 rounded-full bg-black/60 hover:bg-black/85 text-white flex items-center justify-center backdrop-blur-xs transition-all shadow-md cursor-pointer hover:scale-105"
            >
              <ChevronRight className="size-4" />
            </button>
          </>
        )}

        {/* Top Badges */}
        <div className="absolute top-3 inset-x-3 flex items-center justify-between pointer-events-none">
          {allImagesList.length > 0 && allImagesList[previewIndex] === mainImage ? (
            <span className="text-[11px] font-semibold text-white bg-primary px-3 py-1 rounded-full shadow-md flex items-center gap-1.5 backdrop-blur-xs">
              <Star className="size-3 fill-white" /> Photo Principale
            </span>
          ) : allImagesList.length > 0 ? (
            <button
              type="button"
              onClick={() => handleSetMain(allImagesList[previewIndex])}
              className="pointer-events-auto text-[11px] font-medium text-white bg-black/70 hover:bg-primary px-2.5 py-1 rounded-full shadow-md backdrop-blur-xs transition-colors flex items-center gap-1 cursor-pointer"
            >
              <Star className="size-3" /> Définir comme principale
            </button>
          ) : (
            <span className="text-[11px] text-white/90 bg-black/40 px-2.5 py-1 rounded-full">
              Photo par défaut
            </span>
          )}

          {allImagesList.length > 1 && (
            <span className="text-[11px] font-medium text-white bg-black/60 backdrop-blur-xs px-2.5 py-1 rounded-full border border-white/10">
              {previewIndex + 1} / {allImagesList.length}
            </span>
          )}
        </div>
      </div>

      {/* Thumbnails Strip / Management */}
      {allImagesList.length > 0 && (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs text-muted-foreground font-medium">
            <span>Vignettes &amp; ordre</span>
            <span className="text-[11px]">Cliquez pour prévisualiser · Étoile pour photo principale</span>
          </div>

          <div className="flex items-center gap-2.5 overflow-x-auto pb-2 pt-1 px-1">
            {allImagesList.map((imgUrl, idx) => {
              const isMain = imgUrl === mainImage
              const isCurrentPreview = idx === previewIndex

              return (
                <div
                  key={idx}
                  onClick={() => setPreviewIndex(idx)}
                  className={`group/thumb relative shrink-0 w-20 h-16 rounded-xl overflow-hidden border transition-all cursor-pointer ${
                    isCurrentPreview
                      ? "ring-2 ring-primary border-primary shadow-sm scale-105"
                      : "border-border/70 opacity-75 hover:opacity-100 hover:border-primary/50"
                  }`}
                >
                  <img
                    src={getRoomImageUrl(imgUrl)}
                    alt={`Vignette ${idx + 1}`}
                    className="size-full object-cover"
                  />

                  {/* Main Star Badge */}
                  {isMain && (
                    <div className="absolute top-1 left-1 size-5 rounded-full bg-primary text-white flex items-center justify-center shadow-xs">
                      <Star className="size-3 fill-white" />
                    </div>
                  )}

                  {/* Hover Actions */}
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover/thumb:opacity-100 transition-opacity flex items-center justify-center gap-1.5">
                    {!isMain && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          handleSetMain(imgUrl)
                        }}
                        className="size-6 rounded-full bg-primary hover:bg-primary/90 text-white flex items-center justify-center shadow-xs"
                        title="Définir comme principale"
                      >
                        <Star className="size-3" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleRemoveImage(imgUrl)
                      }}
                      className="size-6 rounded-full bg-destructive hover:bg-destructive/90 text-white flex items-center justify-center shadow-xs"
                      title="Supprimer cette photo"
                    >
                      <Trash2 className="size-3" />
                    </button>
                  </div>
                </div>
              )
            })}

            {/* Quick Add Button in Thumbnails */}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="shrink-0 w-20 h-16 rounded-xl border-2 border-dashed border-border hover:border-primary/60 bg-muted/20 hover:bg-primary/5 flex flex-col items-center justify-center gap-1 text-muted-foreground hover:text-primary transition-all cursor-pointer"
              title="Ajouter d'autres photos"
            >
              <Plus className="size-4" />
              <span className="text-[10px] font-medium">+ Photo</span>
            </button>
          </div>
        </div>
      )}

      {/* Tabs: Upload / URL Link Only (Photos Riad removed) */}
      <div className="grid grid-cols-2 gap-1 p-1 bg-muted/60 rounded-xl border border-border/50 text-xs font-medium">
        <button
          type="button"
          onClick={() => setActiveTab("upload")}
          className={`py-2 rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer ${
            activeTab === "upload"
              ? "bg-card text-foreground shadow-xs font-semibold"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <UploadCloud className="h-4 w-4 text-primary" /> Téléverser des photos
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("url")}
          className={`py-2 rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer ${
            activeTab === "url"
              ? "bg-card text-foreground shadow-xs font-semibold"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <LinkIcon className="h-4 w-4 text-primary" /> Ajouter via Lien URL
        </button>
      </div>

      {/* Upload Zone */}
      {activeTab === "upload" && (
        <div className="pt-1">
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/png, image/jpeg, image/webp, image/jpg"
            className="hidden"
            onChange={handleFilesUpload}
          />
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-border hover:border-primary/60 bg-muted/20 hover:bg-primary/5 rounded-2xl p-6 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-2"
          >
            {uploading ? (
              <>
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <p className="text-xs text-muted-foreground font-medium">Téléversement des images en cours…</p>
              </>
            ) : (
              <>
                <div className="h-10 w-10 rounded-full bg-primary/10 text-primary flex items-center justify-center">
                  <UploadCloud className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-foreground">
                    Cliquez pour choisir une ou plusieurs photos
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    Sélection multiple possible (PNG, JPG, WEBP jusqu&apos;à 10 Mo)
                  </p>
                </div>
                <Button type="button" size="sm" variant="outline" className="rounded-full text-xs mt-1 pointer-events-none">
                  Parcourir vos fichiers
                </Button>
              </>
            )}
          </div>
        </div>
      )}

      {/* URL Link Zone */}
      {activeTab === "url" && (
        <div className="space-y-2 pt-1">
          <div className="flex gap-2">
            <Input
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="https://images.unsplash.com/... ou /images/..."
              className="text-xs rounded-xl flex-1"
            />
            <Button
              type="button"
              onClick={handleAddUrl}
              disabled={!urlInput.trim()}
              className="rounded-xl text-xs bg-primary text-primary-foreground shrink-0"
            >
              <Plus className="size-3.5 mr-1" /> Ajouter
            </Button>
          </div>
          <p className="text-[11px] text-muted-foreground">
            Collez le lien direct d&apos;une image pour l&apos;ajouter à la galerie de cette chambre.
          </p>
        </div>
      )}
    </div>
  )
}

/** Admin Slideshow Modal to view all room photos with thumbnail selector */
function RoomGalleryModal({
  room,
  open,
  onOpenChange,
}: {
  room: any | null
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const [activeIndex, setActiveIndex] = useState(0)

  useEffect(() => {
    setActiveIndex(0)
  }, [room])

  if (!room) return null

  const roomImages = Array.from(
    new Set([room.image, ...(Array.isArray(room.images) ? room.images : [])].filter(Boolean))
  ) as string[]

  if (roomImages.length === 0) roomImages.push("/images/room-jardin.png")

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl p-0 overflow-hidden rounded-2xl border-border gap-0">
        <DialogHeader className="p-4 bg-muted/40 border-b border-border flex flex-row items-center justify-between">
          <div>
            <DialogTitle className="font-serif text-lg font-bold">{room.name}</DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Chambre N° {room.room_number} · {room.type} · Vue {room.view || "Jardin"}
            </DialogDescription>
          </div>
          <Badge className="bg-primary/10 text-primary border-primary/20">
            {roomImages.length} photo{roomImages.length > 1 ? "s" : ""}
          </Badge>
        </DialogHeader>

        {/* Large Slide */}
        <div className="relative aspect-video w-full bg-black/90 group">
          <img
            src={getRoomImageUrl(roomImages[activeIndex])}
            alt={`${room.name} - slide ${activeIndex + 1}`}
            className="size-full object-cover transition-all duration-300"
          />

          {roomImages.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => setActiveIndex((prev) => (prev > 0 ? prev - 1 : roomImages.length - 1))}
                className="absolute left-3 top-1/2 -translate-y-1/2 size-9 rounded-full bg-black/60 hover:bg-black/85 text-white flex items-center justify-center backdrop-blur-xs transition-all shadow-md cursor-pointer hover:scale-105"
              >
                <ChevronLeft className="size-5" />
              </button>
              <button
                type="button"
                onClick={() => setActiveIndex((prev) => (prev < roomImages.length - 1 ? prev + 1 : 0))}
                className="absolute right-3 top-1/2 -translate-y-1/2 size-9 rounded-full bg-black/60 hover:bg-black/85 text-white flex items-center justify-center backdrop-blur-xs transition-all shadow-md cursor-pointer hover:scale-105"
              >
                <ChevronRight className="size-5" />
              </button>
            </>
          )}

          <div className="absolute left-3 bottom-3 rounded-full bg-black/60 backdrop-blur-xs px-3 py-1 text-xs font-medium text-white border border-white/15">
            {activeIndex + 1} / {roomImages.length}
          </div>
        </div>

        {/* Thumbnails below */}
        {roomImages.length > 1 && (
          <div className="p-3 bg-card border-t border-border flex items-center gap-2 overflow-x-auto">
            {roomImages.map((img, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`relative shrink-0 w-16 h-12 rounded-lg overflow-hidden border transition-all cursor-pointer ${
                  idx === activeIndex
                    ? "ring-2 ring-primary border-primary scale-105 opacity-100 shadow-xs"
                    : "border-border/60 opacity-60 hover:opacity-100"
                }`}
              >
                <img
                  src={getRoomImageUrl(img)}
                  alt={`Vignette ${idx + 1}`}
                  className="size-full object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}

export default function RoomsPage() {
  const [rooms, setRooms] = useState<any[]>([])
  const [reservations, setReservations] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [syncing, setSyncing] = useState(false)

  const [isAddOpen, setIsAddOpen] = useState(false)
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [editingRoom, setEditingRoom] = useState<any>(null)
  const [galleryRoom, setGalleryRoom] = useState<any>(null)
  const [saving, setSaving] = useState(false)

  const [form, setForm] = useState<{
    room_number: string
    name: string
    type: string
    price_per_night: string
    status: string
    view: string
    image: string
    images: string[]
  }>({
    room_number: "",
    name: "",
    type: "Double",
    price_per_night: "100",
    status: "Available",
    view: "Jardin",
    image: "/images/room-jardin.png",
    images: ["/images/room-jardin.png"],
  })

  const loadData = useCallback(async () => {
    setLoading(true)
    const [roomsData, resData] = await Promise.all([getRooms(), getReservations()])
    if (roomsData && Array.isArray(roomsData)) setRooms(roomsData)
    if (resData && Array.isArray(resData)) setReservations(resData)
    setLoading(false)
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  /** Compute derived status for each room based on today's reservations */
  const roomsWithStatus = rooms.map((room) => {
    const activeRes = getActiveReservation(room.name, reservations)
    return {
      ...room,
      _derivedStatus: activeRes
        ? "Occupied"
        : room.status === "Maintenance" || room.status === "Cleaning"
        ? room.status
        : "Available",
      _activeRes: activeRes,
    }
  })

  /** Sync all rooms: PATCH status to backend based on reservations */
  const handleSync = async () => {
    setSyncing(true)
    let updated = 0
    for (const room of roomsWithStatus) {
      if (room._derivedStatus !== room.status) {
        const payload: any = { status: room._derivedStatus }
        if (room._activeRes) payload.current_guest = room._activeRes.guest_name
        else payload.current_guest = ""
        await updateResource("rooms", room.id || room.room_number, payload)
        updated++
      }
    }
    setSyncing(false)
    toast.success(`Synchronisation terminée — ${updated} chambre(s) mise(s) à jour.`)
    loadData()
  }

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)

    const payload = {
      ...form,
      image: form.image || form.images?.[0] || "/images/room-jardin.png",
      images: form.images || [],
    }

    const res = await createResource("rooms", payload)
    setSaving(false)
    if (res) {
      toast.success("Chambre ajoutée avec succès !")
      setIsAddOpen(false)
      setForm({
        room_number: "",
        name: "",
        type: "Double",
        price_per_night: "100",
        status: "Available",
        view: "Jardin",
        image: "/images/room-jardin.png",
        images: ["/images/room-jardin.png"],
      })
      loadData()
    } else {
      toast.error("Erreur lors de la création de la chambre.")
    }
  }

  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingRoom) return
    setSaving(true)

    const payload = {
      ...editingRoom,
      image: editingRoom.image || editingRoom.images?.[0] || "/images/room-jardin.png",
      images: editingRoom.images || [],
    }

    const res = await updateResource("rooms", editingRoom.id || editingRoom.room_number, payload)
    setSaving(false)
    if (res) {
      toast.success("Chambre modifiée avec succès !")
      setIsEditOpen(false)
      loadData()
    } else {
      toast.error("Erreur lors de la modification.")
    }
  }

  const handleDelete = async (id: any) => {
    if (!confirm("Voulez-vous vraiment supprimer cette chambre ?")) return
    const res = await deleteResource("rooms", id)
    if (res) {
      toast.success("Chambre supprimée !")
      loadData()
    } else {
      toast.error("Erreur lors de la suppression.")
    }
  }

  const available = roomsWithStatus.filter((r) => r._derivedStatus === "Available").length
  const occupied = roomsWithStatus.filter((r) => r._derivedStatus === "Occupied").length
  const other = roomsWithStatus.filter((r) => r._derivedStatus !== "Available" && r._derivedStatus !== "Occupied").length

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-serif font-semibold text-foreground">Rooms &amp; Suites</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Gérez vos chambres, galeries photos multiples et tarifs en temps réel.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Button
            variant="outline"
            onClick={handleSync}
            disabled={syncing || loading}
            className="rounded-full text-sm gap-2 border-border shadow-xs"
          >
            <RefreshCw className={`h-4 w-4 ${syncing ? "animate-spin" : ""}`} />
            Sync depuis réservations
          </Button>
          <Button
            onClick={() => setIsAddOpen(true)}
            className="bg-primary hover:bg-primary/90 text-primary-foreground text-sm rounded-full shadow-sm gap-1.5"
          >
            <Plus className="h-4 w-4" /> Ajouter une chambre
          </Button>
        </div>
      </div>

      {/* Summary pills */}
      {!loading && (
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <span className="rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/60 px-3.5 py-1 font-medium text-xs">
            {available} Disponible{available !== 1 ? "s" : ""}
          </span>
          <span className="rounded-full bg-amber-50 text-amber-700 border border-amber-200/60 px-3.5 py-1 font-medium text-xs">
            {occupied} Occupée{occupied !== 1 ? "s" : ""}
          </span>
          {other > 0 && (
            <span className="rounded-full bg-muted text-muted-foreground border border-border px-3.5 py-1 font-medium text-xs">
              {other} En maintenance / nettoyage
            </span>
          )}
          <span className="ml-auto text-xs text-muted-foreground font-medium">
            {rooms.length} chambre{rooms.length !== 1 ? "s" : ""} configurée{rooms.length !== 1 ? "s" : ""}
          </span>
        </div>
      )}

      {/* Grid of rooms */}
      {loading ? (
        <div className="flex flex-col items-center justify-center p-16 space-y-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-xs text-muted-foreground">Chargement des chambres…</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {roomsWithStatus.map((room) => {
            const isOccupied = room._derivedStatus === "Occupied"
            const isMaint = room._derivedStatus === "Maintenance"
            const isCleaning = room._derivedStatus === "Cleaning"
            const isAvailable = room._derivedStatus === "Available"
            const res = room._activeRes

            const allRoomImages = Array.from(
              new Set([room.image, ...(Array.isArray(room.images) ? room.images : [])].filter(Boolean))
            )
            const mainImageUrl = getRoomImageUrl(allRoomImages[0] || room.image)

            return (
              <Card
                key={room.id || room.room_number}
                className={`group border shadow-xs rounded-2xl overflow-hidden flex flex-col justify-between transition-all duration-300 hover:shadow-md ${
                  isOccupied
                    ? "border-amber-300/60 bg-amber-50/20"
                    : isAvailable
                    ? "border-emerald-300/60 bg-emerald-50/10"
                    : "border-border/60 bg-card"
                }`}
              >
                {/* Image Cover Header */}
                <div className="relative aspect-16/10 w-full overflow-hidden bg-muted">
                  <img
                    src={mainImageUrl}
                    alt={room.name}
                    className="size-full object-cover transition-transform duration-700 group-hover:scale-105 cursor-pointer"
                    onClick={() => setGalleryRoom(room)}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent pointer-events-none" />

                  {/* Top Badges */}
                  <div className="absolute top-3 inset-x-3 flex items-center justify-between pointer-events-none">
                    <span className="text-xs font-mono font-bold text-white bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/15 tracking-wider shadow-xs">
                      N° {room.room_number}
                    </span>
                    <div>
                      {isAvailable && <Badge className="bg-emerald-600 text-white border-none shadow-xs">Disponible</Badge>}
                      {isOccupied && <Badge variant="secondary" className="bg-amber-500 text-white border-none shadow-xs">Occupée</Badge>}
                      {isCleaning && <Badge variant="outline" className="text-blue-600 border-blue-200 bg-blue-50/95 shadow-xs">Nettoyage</Badge>}
                      {isMaint && <Badge variant="destructive" className="shadow-xs">Maintenance</Badge>}
                    </div>
                  </div>

                  {/* Bottom Title on Image */}
                  <div className="absolute bottom-3 inset-x-3 flex items-end justify-between">
                    <div className="truncate pr-2">
                      <h3 className="text-lg font-serif font-bold text-white leading-snug drop-shadow-sm truncate">
                        {room.name}
                      </h3>
                      <p className="text-xs text-white/80 font-medium">
                        {room.type} • Vue : {room.view || "Jardin"}
                      </p>
                    </div>

                    {/* Photos Count Badge */}
                    {allRoomImages.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setGalleryRoom(room)}
                        className="shrink-0 bg-black/60 hover:bg-black/80 text-white text-[11px] font-medium px-2.5 py-1 rounded-full border border-white/15 flex items-center gap-1 backdrop-blur-xs transition-colors cursor-pointer"
                        title="Voir la galerie"
                      >
                        <Camera className="size-3" />
                        <span>{allRoomImages.length}</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Details Content */}
                <CardContent className="py-4 px-5 space-y-3">
                  {isOccupied && res ? (
                    <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-200/60 space-y-1.5">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-amber-800/80 flex items-center gap-1">
                          <User className="h-3.5 w-3.5 text-amber-700" /> Client :
                        </span>
                        <span className="font-semibold text-amber-900 truncate max-w-[140px]">{res.guest_name}</span>
                      </div>
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-amber-800/80 flex items-center gap-1">
                          <CalendarX className="h-3.5 w-3.5 text-amber-700" /> Départ :
                        </span>
                        <span className="font-semibold text-amber-900">
                          {new Date(res.check_out).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-muted-foreground">Client actuel :</span>
                      <span className="font-medium text-foreground">{room.current_guest || "Aucun"}</span>
                    </div>
                  )}

                  <div className="flex justify-between items-center pt-1 border-t border-border/40">
                    <span className="text-xs text-muted-foreground">Tarif par nuit :</span>
                    <span className="font-serif font-bold text-base text-primary">
                      €{Number(room.price_per_night).toFixed(0)} <span className="text-xs font-normal text-muted-foreground">/ nuit</span>
                    </span>
                  </div>
                </CardContent>

                {/* Actions Footer */}
                <div className="p-4 pt-0 flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setEditingRoom({
                        ...room,
                        images: Array.isArray(room.images) ? room.images : [room.image].filter(Boolean),
                      })
                      setIsEditOpen(true)
                    }}
                    className="flex-1 text-xs rounded-xl border-border/80 hover:bg-accent gap-1.5"
                  >
                    <Edit className="h-3.5 w-3.5 text-muted-foreground" /> Modifier &amp; Photos
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setGalleryRoom(room)}
                    className="text-xs rounded-xl hover:bg-primary/10 text-primary px-2.5"
                    title="Voir les photos"
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(room.id || room.room_number)}
                    className="text-xs rounded-xl text-destructive hover:bg-destructive/10 hover:text-destructive px-2.5"
                    title="Supprimer la chambre"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      {/* SLIDESHOW GALLERY MODAL */}
      <RoomGalleryModal
        room={galleryRoom}
        open={Boolean(galleryRoom)}
        onOpenChange={(open) => {
          if (!open) setGalleryRoom(null)
        }}
      />

      {/* ADD DIALOG */}
      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent className="sm:max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-serif text-2xl">Ajouter une nouvelle chambre</DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Créez une chambre avec ses informations et téléversez ses photos.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleAdd} className="space-y-4 pt-2">
            {/* Multi-Image Picker */}
            <RoomMultiImagePicker
              mainImage={form.image}
              images={form.images}
              onChange={(main, allImages) => setForm({ ...form, image: main, images: allImages })}
            />

            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="space-y-1.5">
                <Label className="text-xs font-medium">Numéro de chambre *</Label>
                <Input
                  required
                  value={form.room_number}
                  onChange={(e) => setForm({ ...form, room_number: e.target.value })}
                  placeholder="Ex: 107"
                  className="rounded-xl"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-medium">Prix par nuit (€) *</Label>
                <Input
                  required
                  type="number"
                  value={form.price_per_night}
                  onChange={(e) => setForm({ ...form, price_per_night: e.target.value })}
                  placeholder="100"
                  className="rounded-xl"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-medium">Nom de la chambre *</Label>
              <Input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Ex: Chambre Suite Atlas – Vue Montagne"
                className="rounded-xl"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs font-medium">Type de literie *</Label>
                <Input
                  required
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value })}
                  placeholder="Double / Lits jumeaux"
                  className="rounded-xl"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-medium">Orientation / Vue *</Label>
                <Input
                  required
                  value={form.view}
                  onChange={(e) => setForm({ ...form, view: e.target.value })}
                  placeholder="Jardin / Piscine"
                  className="rounded-xl"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-medium">Statut initial *</Label>
              <Select value={form.status} onValueChange={(val) => setForm({ ...form, status: val })}>
                <SelectTrigger className="rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Available">Disponible</SelectItem>
                  <SelectItem value="Occupied">Occupée</SelectItem>
                  <SelectItem value="Cleaning">En Nettoyage</SelectItem>
                  <SelectItem value="Maintenance">En Maintenance</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <DialogFooter className="pt-3">
              <Button type="button" variant="outline" onClick={() => setIsAddOpen(false)} className="rounded-full">
                Annuler
              </Button>
              <Button type="submit" disabled={saving} className="rounded-full bg-primary text-primary-foreground">
                {saving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Enregistrement…
                  </>
                ) : (
                  "Enregistrer la chambre"
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* EDIT DIALOG */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="sm:max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-serif text-2xl">Modifier la chambre</DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Mettez à jour les photos, la photo principale et les informations de la chambre N° {editingRoom?.room_number}.
            </DialogDescription>
          </DialogHeader>

          {editingRoom && (
            <form onSubmit={handleEdit} className="space-y-4 pt-2">
              {/* Multi-Image Picker */}
              <RoomMultiImagePicker
                mainImage={editingRoom.image || ""}
                images={Array.isArray(editingRoom.images) ? editingRoom.images : [editingRoom.image].filter(Boolean)}
                onChange={(main, allImages) =>
                  setEditingRoom({ ...editingRoom, image: main, images: allImages })
                }
              />

              <div className="space-y-1.5 pt-2">
                <Label className="text-xs font-medium">Nom de la chambre</Label>
                <Input
                  value={editingRoom.name}
                  onChange={(e) => setEditingRoom({ ...editingRoom, name: e.target.value })}
                  className="rounded-xl"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium">Prix par nuit (€)</Label>
                  <Input
                    type="number"
                    value={editingRoom.price_per_night}
                    onChange={(e) => setEditingRoom({ ...editingRoom, price_per_night: e.target.value })}
                    className="rounded-xl"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium">Statut</Label>
                  <Select
                    value={editingRoom.status}
                    onValueChange={(val) => setEditingRoom({ ...editingRoom, status: val })}
                  >
                    <SelectTrigger className="rounded-xl">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Available">Disponible</SelectItem>
                      <SelectItem value="Occupied">Occupée</SelectItem>
                      <SelectItem value="Cleaning">En Nettoyage</SelectItem>
                      <SelectItem value="Maintenance">En Maintenance</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium">Type de literie</Label>
                  <Input
                    value={editingRoom.type || ""}
                    onChange={(e) => setEditingRoom({ ...editingRoom, type: e.target.value })}
                    className="rounded-xl"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium">Vue</Label>
                  <Input
                    value={editingRoom.view || ""}
                    onChange={(e) => setEditingRoom({ ...editingRoom, view: e.target.value })}
                    className="rounded-xl"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-medium">Client actuel</Label>
                <Input
                  value={editingRoom.current_guest || ""}
                  onChange={(e) => setEditingRoom({ ...editingRoom, current_guest: e.target.value })}
                  placeholder="Aucun"
                  className="rounded-xl"
                />
              </div>

              <DialogFooter className="pt-3">
                <Button type="button" variant="outline" onClick={() => setIsEditOpen(false)} className="rounded-full">
                  Annuler
                </Button>
                <Button type="submit" disabled={saving} className="rounded-full bg-primary text-primary-foreground">
                  {saving ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Mise à jour…
                    </>
                  ) : (
                    "Mettre à jour"
                  )}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
