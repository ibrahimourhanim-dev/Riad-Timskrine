"use client"

import React, { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Plus, Trash2, Edit, CheckCircle2, Loader2 } from "lucide-react"
import { getClientDemands, createResource, updateResource, deleteResource } from "@/lib/api"
import { toast } from "sonner"

export default function RequestsPage() {
  const [requests, setRequests] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  // Dialog states
  const [isAddOpen, setIsAddOpen] = useState(false)
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [editingReq, setEditingReq] = useState<any>(null)
  const [saving, setSaving] = useState(false)

  // Form state
  const [form, setForm] = useState({
    guest_name: "",
    room_name: "Chambre 101",
    request: "",
    priority: "Medium",
    status: "Pending",
  })

  async function loadData() {
    setLoading(true)
    const data = await getClientDemands()
    if (data && Array.isArray(data)) {
      setRequests(data)
    }
    setLoading(false)
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    const res = await createResource("demands", form)
    setSaving(false)
    if (res) {
      toast.success("Demande ajoutée !")
      setIsAddOpen(false)
      setForm({ guest_name: "", room_name: "Chambre 101", request: "", priority: "Medium", status: "Pending" })
      loadData()
    } else {
      toast.error("Erreur lors de l'ajout.")
    }
  }

  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingReq) return
    setSaving(true)
    const res = await updateResource("demands", editingReq.id, editingReq)
    setSaving(false)
    if (res) {
      toast.success("Demande modifiée !")
      setIsEditOpen(false)
      loadData()
    } else {
      toast.error("Erreur lors de la modification.")
    }
  }

  const handleComplete = async (id: any) => {
    const res = await updateResource("demands", id, { status: "Completed" })
    if (res) {
      toast.success("Demande marquée comme terminée !")
      loadData()
    }
  }

  const handleDelete = async (id: any) => {
    if (!confirm("Supprimer cette demande ?")) return
    const res = await deleteResource("demands", id)
    if (res) {
      toast.success("Demande supprimée !")
      loadData()
    } else {
      toast.error("Erreur lors de la suppression.")
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-serif font-semibold">Guest Demands & Concierge</h1>
          <p className="text-sm text-muted-foreground mt-1">Gestion interactive des demandes et services conciergerie (MySQL)</p>
        </div>
        <Button onClick={() => setIsAddOpen(true)} className="bg-primary hover:bg-primary/90 text-primary-foreground text-sm rounded-full">
          <Plus className="mr-2 h-4 w-4" /> Ajouter une demande
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center p-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="space-y-4">
          {requests.map((req) => (
            <Card key={req.id || req.demand_code} className="border-border/50 shadow-sm rounded-2xl p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-foreground text-base">{req.guest_name}</span>
                    <span className="text-xs text-muted-foreground">• {req.demand_code || "REQ"}</span>
                    <span className="text-xs font-semibold text-primary">({req.room_name})</span>
                  </div>
                  <p className="text-sm text-muted-foreground/90">{req.request}</p>
                </div>

                <div className="flex items-center gap-3">
                  {req.priority === "High" && <Badge variant="destructive" className="text-xs">Priorité Haute</Badge>}
                  {req.priority === "Medium" && <Badge variant="outline" className="text-amber-600 border-amber-300 bg-amber-50 text-xs">Moyenne</Badge>}
                  {req.priority === "Low" && <Badge variant="secondary" className="text-xs">Normale</Badge>}

                  {req.status === "Completed" ? (
                    <Badge className="bg-emerald-600 text-white border-none gap-1">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Terminé
                    </Badge>
                  ) : (
                    <Button onClick={() => handleComplete(req.id)} size="sm" className="bg-primary hover:bg-primary/90 text-primary-foreground text-xs rounded-xl">
                      Marquer Terminé
                    </Button>
                  )}

                  <Button variant="ghost" size="sm" onClick={() => { setEditingReq({ ...req }); setIsEditOpen(true) }}>
                    <Edit className="h-4 w-4 text-muted-foreground" />
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => handleDelete(req.id)} className="text-destructive hover:bg-destructive/10">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* ADD DIALOG */}
      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent className="sm:max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-serif text-xl">Ajouter une demande client</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAdd} className="space-y-4">
            <div>
              <Label>Nom du client *</Label>
              <Input required value={form.guest_name} onChange={(e) => setForm({ ...form, guest_name: e.target.value })} placeholder="Jean Dupont" />
            </div>
            <div>
              <Label>Chambre / Emplacement *</Label>
              <Input required value={form.room_name} onChange={(e) => setForm({ ...form, room_name: e.target.value })} placeholder="Chambre 102" />
            </div>
            <div>
              <Label>Demande / Service souhaité *</Label>
              <Textarea required value={form.request} onChange={(e) => setForm({ ...form, request: e.target.value })} placeholder="Transfert aéroport à 14h, Thé menthe au jardin..." />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Priorité</Label>
                <Select value={form.priority} onValueChange={(val) => setForm({ ...form, priority: val })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="High">Haute</SelectItem>
                    <SelectItem value="Medium">Moyenne</SelectItem>
                    <SelectItem value="Low">Normale</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Statut</Label>
                <Select value={form.status} onValueChange={(val) => setForm({ ...form, status: val })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Pending">En attente</SelectItem>
                    <SelectItem value="In Progress">En cours</SelectItem>
                    <SelectItem value="Completed">Terminé</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsAddOpen(false)}>Annuler</Button>
              <Button type="submit" disabled={saving}>
                {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Ajouter"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* EDIT DIALOG */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="sm:max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-serif text-xl">Modifier la demande</DialogTitle>
          </DialogHeader>
          {editingReq && (
            <form onSubmit={handleEdit} className="space-y-4">
              <div>
                <Label>Nom du client</Label>
                <Input value={editingReq.guest_name} onChange={(e) => setEditingReq({ ...editingReq, guest_name: e.target.value })} />
              </div>
              <div>
                <Label>Demande</Label>
                <Textarea value={editingReq.request} onChange={(e) => setEditingReq({ ...editingReq, request: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Priorité</Label>
                  <Select value={editingReq.priority} onValueChange={(val) => setEditingReq({ ...editingReq, priority: val })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="High">Haute</SelectItem>
                      <SelectItem value="Medium">Moyenne</SelectItem>
                      <SelectItem value="Low">Normale</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Statut</Label>
                  <Select value={editingReq.status} onValueChange={(val) => setEditingReq({ ...editingReq, status: val })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Pending">En attente</SelectItem>
                      <SelectItem value="In Progress">En cours</SelectItem>
                      <SelectItem value="Completed">Terminé</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsEditOpen(false)}>Annuler</Button>
                <Button type="submit" disabled={saving}>
                  {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Mettre à jour"}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
