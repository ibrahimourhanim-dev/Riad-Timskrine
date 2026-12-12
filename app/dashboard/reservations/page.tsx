"use client"

import React, { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Plus, Trash2, Edit, CalendarCheck, UserCheck, Loader2 } from "lucide-react"
import { getReservations, createResource, updateResource, deleteResource } from "@/lib/api"
import { toast } from "sonner"

export default function ReservationsPage() {
  const [reservations, setReservations] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  // Dialog states
  const [isAddOpen, setIsAddOpen] = useState(false)
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [editingRes, setEditingRes] = useState<any>(null)
  const [saving, setSaving] = useState(false)

  // Form states
  const [form, setForm] = useState({
    booking_code: "RES-" + Math.floor(1000 + Math.random() * 9000),
    guest_name: "",
    guest_email: "",
    guest_phone: "",
    room_name: "Chambre Double – Vue sur Piscine",
    check_in: "",
    check_out: "",
    total_amount: "200",
    status: "Confirmed",
  })

  async function loadData() {
    setLoading(true)
    const data = await getReservations()
    if (data && Array.isArray(data)) {
      setReservations(data)
    }
    setLoading(false)
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    const res = await createResource("reservations", form)
    setSaving(false)
    if (res) {
      toast.success("Réservation ajoutée !")
      setIsAddOpen(false)
      setForm({
        booking_code: "RES-" + Math.floor(1000 + Math.random() * 9000),
        guest_name: "",
        guest_email: "",
        guest_phone: "",
        room_name: "Chambre Double – Vue sur Piscine",
        check_in: "",
        check_out: "",
        total_amount: "200",
        status: "Confirmed",
      })
      loadData()
    } else {
      toast.error("Erreur lors de la réservation.")
    }
  }

  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingRes) return
    setSaving(true)
    const res = await updateResource("reservations", editingRes.id, editingRes)
    setSaving(false)
    if (res) {
      toast.success("Réservation modifiée !")
      setIsEditOpen(false)
      loadData()
    } else {
      toast.error("Erreur lors de la modification.")
    }
  }

  const handleDelete = async (id: any) => {
    if (!confirm("Voulez-vous vraiment annuler/supprimer cette réservation ?")) return
    const res = await deleteResource("reservations", id)
    if (res) {
      toast.success("Réservation supprimée !")
      loadData()
    } else {
      toast.error("Erreur lors de la suppression.")
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-serif font-semibold">Reservations</h1>
          <p className="text-sm text-muted-foreground mt-1">Gestion des réservations, arrivées et séjours (MySQL)</p>
        </div>
        <Button onClick={() => setIsAddOpen(true)} className="bg-primary hover:bg-primary/90 text-primary-foreground text-sm rounded-full">
          <Plus className="mr-2 h-4 w-4" /> Nouvelle Réservation
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <Card className="border-border/50 shadow-sm rounded-2xl">
          <CardContent className="p-6 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase">Arrivées Confirmées</p>
              <h3 className="text-2xl font-bold font-serif mt-1">{reservations.filter(r => r.status === "Confirmed").length} Clients</h3>
            </div>
            <div className="w-10 h-10 rounded-full bg-secondary/15 flex items-center justify-center text-secondary">
              <CalendarCheck className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
        
        <Card className="border-border/50 shadow-sm rounded-2xl">
          <CardContent className="p-6 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase">En Séjour Au Riad</p>
              <h3 className="text-2xl font-bold font-serif text-secondary mt-1">{reservations.filter(r => r.status === "Checked-in").length} Clients</h3>
            </div>
            <div className="w-10 h-10 rounded-full bg-primary/15 flex items-center justify-center text-primary">
              <UserCheck className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/50 shadow-sm rounded-2xl">
          <CardContent className="p-6 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase">Revenu Total</p>
              <h3 className="text-2xl font-bold font-serif text-primary mt-1">€ {reservations.reduce((acc, curr) => acc + Number(curr.total_amount || 0), 0).toLocaleString()}</h3>
            </div>
            <div className="w-10 h-10 rounded-full bg-accent/30 flex items-center justify-center text-accent-foreground font-bold text-xs">
              EUR
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-border/50 shadow-sm rounded-2xl overflow-hidden">
        <CardHeader className="border-b border-border/50 bg-card/40 pb-4 flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base font-semibold">Liste des réservations</CardTitle>
            <CardDescription>Données synchronisées en temps réel avec Laravel</CardDescription>
          </div>
          {loading && <Loader2 className="h-4 w-4 animate-spin text-primary" />}
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-muted/40 border-b border-border/40">
                <tr>
                  <th className="px-6 py-3.5">Code</th>
                  <th className="px-6 py-3.5">Client</th>
                  <th className="px-6 py-3.5">Chambre</th>
                  <th className="px-6 py-3.5">Dates</th>
                  <th className="px-6 py-3.5">Montant Total</th>
                  <th className="px-6 py-3.5">Statut</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/40">
                {reservations.map((res) => (
                  <tr key={res.id || res.booking_code} className="hover:bg-muted/30 transition-colors">
                    <td className="px-6 py-4 font-mono font-medium text-xs text-primary">{res.booking_code}</td>
                    <td className="px-6 py-4 font-medium text-foreground">{res.guest_name}</td>
                    <td className="px-6 py-4 text-muted-foreground">{res.room_name}</td>
                    <td className="px-6 py-4 text-xs text-muted-foreground">{res.check_in} → {res.check_out}</td>
                    <td className="px-6 py-4 font-semibold text-foreground">€{res.total_amount}</td>
                    <td className="px-6 py-4">
                      {res.status === "Confirmed" && <Badge variant="secondary" className="bg-emerald-500/15 text-emerald-700 border-none">Confirmée</Badge>}
                      {res.status === "Checked-in" && <Badge className="bg-primary text-primary-foreground border-none">Arrivé</Badge>}
                      {res.status === "Pending" && <Badge variant="outline" className="text-amber-600 border-amber-300 bg-amber-50">En attente</Badge>}
                    </td>
                    <td className="px-6 py-4 text-right space-x-2">
                      <Button variant="ghost" size="sm" onClick={() => { setEditingRes({ ...res }); setIsEditOpen(true) }}>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => handleDelete(res.id)} className="text-destructive hover:bg-destructive/10">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* ADD DIALOG */}
      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent className="sm:max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-serif text-xl">Créer une réservation</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAdd} className="space-y-4">
            <div>
              <Label>Nom du client *</Label>
              <Input required value={form.guest_name} onChange={(e) => setForm({ ...form, guest_name: e.target.value })} placeholder="Marc Vasseur" />
            </div>
            <div>
              <Label>Chambre *</Label>
              <Input required value={form.room_name} onChange={(e) => setForm({ ...form, room_name: e.target.value })} placeholder="Chambre Double Vue Jardin" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Arrivée *</Label>
                <Input required type="date" value={form.check_in} onChange={(e) => setForm({ ...form, check_in: e.target.value })} />
              </div>
              <div>
                <Label>Départ *</Label>
                <Input required type="date" value={form.check_out} onChange={(e) => setForm({ ...form, check_out: e.target.value })} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Montant total (€) *</Label>
                <Input required type="number" value={form.total_amount} onChange={(e) => setForm({ ...form, total_amount: e.target.value })} />
              </div>
              <div>
                <Label>Statut *</Label>
                <Select value={form.status} onValueChange={(val) => setForm({ ...form, status: val })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Confirmed">Confirmée</SelectItem>
                    <SelectItem value="Checked-in">Arrivé</SelectItem>
                    <SelectItem value="Pending">En attente</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsAddOpen(false)}>Annuler</Button>
              <Button type="submit" disabled={saving}>
                {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Créer"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* EDIT DIALOG */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="sm:max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-serif text-xl">Modifier la réservation</DialogTitle>
          </DialogHeader>
          {editingRes && (
            <form onSubmit={handleEdit} className="space-y-4">
              <div>
                <Label>Nom du client</Label>
                <Input value={editingRes.guest_name} onChange={(e) => setEditingRes({ ...editingRes, guest_name: e.target.value })} />
              </div>
              <div>
                <Label>Chambre</Label>
                <Input value={editingRes.room_name} onChange={(e) => setEditingRes({ ...editingRes, room_name: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Montant total (€)</Label>
                  <Input type="number" value={editingRes.total_amount} onChange={(e) => setEditingRes({ ...editingRes, total_amount: e.target.value })} />
                </div>
                <div>
                  <Label>Statut</Label>
                  <Select value={editingRes.status} onValueChange={(val) => setEditingRes({ ...editingRes, status: val })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Confirmed">Confirmée</SelectItem>
                      <SelectItem value="Checked-in">Arrivé</SelectItem>
                      <SelectItem value="Pending">En attente</SelectItem>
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
