"use client"

import React, { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Plus, Trash2, Edit, Clock, Check, Loader2 } from "lucide-react"
import { getDiningOrders, createResource, updateResource, deleteResource } from "@/lib/api"
import { toast } from "sonner"

export default function DiningPage() {
  const [orders, setOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  // Dialog states
  const [isAddOpen, setIsAddOpen] = useState(false)
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [editingOrder, setEditingOrder] = useState<any>(null)
  const [saving, setSaving] = useState(false)

  // Form state
  const [form, setForm] = useState({
    table_room: "Table Jardin 1",
    phone: "",
    item: "Tajine Poulet aux Citrons Confits & Thé Menthe",
    time: "13:30",
    status: "Pending",
  })

  async function loadData() {
    setLoading(true)
    const data = await getDiningOrders()
    if (data && Array.isArray(data)) {
      setOrders(data)
    }
    setLoading(false)
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    const res = await createResource("dining", form)
    setSaving(false)
    if (res) {
      toast.success("Commande repas ajoutée !")
      setIsAddOpen(false)
      setForm({ table_room: "Table Jardin 1", phone: "", item: "Tajine Poulet aux Citrons Confits & Thé Menthe", time: "13:30", status: "Pending" })
      loadData()
    } else {
      toast.error("Erreur lors de la création de la commande.")
    }
  }

  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingOrder) return
    setSaving(true)
    const res = await updateResource("dining", editingOrder.id, editingOrder)
    setSaving(false)
    if (res) {
      toast.success("Commande modifiée !")
      setIsEditOpen(false)
      loadData()
    } else {
      toast.error("Erreur lors de la modification.")
    }
  }

  const markServed = async (id: any) => {
    const res = await updateResource("dining", id, { status: "Served" })
    if (res) {
      toast.success("Commande servie !")
      loadData()
    }
  }

  const handleDelete = async (id: any) => {
    if (!confirm("Supprimer cette commande ?")) return
    const res = await deleteResource("dining", id)
    if (res) {
      toast.success("Commande supprimée !")
      loadData()
    } else {
      toast.error("Erreur lors de la suppression.")
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-serif font-semibold">Dining & Restaurant</h1>
          <p className="text-sm text-muted-foreground mt-1">Gestion de la restauration, commandes patio et room service (MySQL)</p>
        </div>
        <Button onClick={() => setIsAddOpen(true)} className="bg-primary hover:bg-primary/90 text-primary-foreground text-sm rounded-full">
          <Plus className="mr-2 h-4 w-4" /> Nouvelle Commande
        </Button>
      </div>

      {/* Status summary pills */}
      {!loading && orders.length > 0 && (
        <div className="flex items-center gap-3 text-sm">
          <span className="rounded-full bg-secondary/15 text-secondary px-3 py-1 font-medium">
            {orders.filter((o) => o.status === "Pending").length} En attente
          </span>
          <span className="rounded-full bg-amber-100 text-amber-700 px-3 py-1 font-medium">
            {orders.filter((o) => o.status === "Preparing").length} En préparation
          </span>
          <span className="rounded-full bg-emerald-100 text-emerald-700 px-3 py-1 font-medium">
            {orders.filter((o) => o.status === "Served").length} Servis
          </span>
          <span className="ml-auto text-muted-foreground text-xs">{orders.length} commande{orders.length > 1 ? "s" : ""} au total</span>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center p-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-2xl border border-border/50 bg-card p-12 text-center text-muted-foreground">
          Aucune commande pour le moment.
        </div>
      ) : (
        <div className="rounded-2xl border border-border/50 bg-card overflow-hidden shadow-sm">
          <table className="w-full text-sm border-collapse">
            <colgroup>
              <col style={{ width: "200px" }} />
              <col />
              <col style={{ width: "110px" }} />
              <col style={{ width: "130px" }} />
              <col style={{ width: "110px" }} />
            </colgroup>
            <thead>
              <tr className="bg-muted/40 border-b border-border/50">
                <th className="text-left px-5 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Table / Chambre</th>
                <th className="text-left px-5 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Plats &amp; Boissons</th>
                <th className="text-left px-5 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Heure</th>
                <th className="text-left px-5 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Statut</th>
                <th className="text-right px-5 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {orders.map((order) => {
                const borderColor =
                  order.status === "Served" ? "border-l-emerald-500"
                  : order.status === "Preparing" ? "border-l-amber-400"
                  : "border-l-secondary"
                return (
                  <tr
                    key={order.id}
                    className={`border-l-4 ${borderColor} hover:bg-muted/20 transition-colors`}
                  >
                    <td className="px-5 py-3.5 font-semibold text-primary text-xs whitespace-nowrap">
                      <div className="font-mono">{order.table_room}</div>
                      {order.phone && <div className="text-[10px] text-muted-foreground mt-0.5">{order.phone}</div>}
                    </td>
                    <td className="px-5 py-3.5 text-foreground max-w-0">
                      <span className="block truncate">{order.item}</span>
                    </td>
                    <td className="px-5 py-3.5 text-muted-foreground whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 shrink-0" /> {order.time}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      {order.status === "Served" && <Badge className="bg-emerald-600 text-white">Servi</Badge>}
                      {order.status === "Preparing" && <Badge variant="outline" className="text-amber-600 border-amber-300 bg-amber-50">En préparation</Badge>}
                      {order.status === "Pending" && <Badge variant="secondary" className="bg-secondary/15 text-secondary">En attente</Badge>}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1">
                        {order.status !== "Served" && (
                          <Button onClick={() => markServed(order.id)} size="sm" variant="ghost"
                            className="h-8 w-8 p-0 text-emerald-600 hover:bg-emerald-50 hover:text-emerald-700" title="Marquer comme servi">
                            <Check className="h-4 w-4" />
                          </Button>
                        )}
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground"
                          onClick={() => { setEditingOrder({ ...order }); setIsEditOpen(true) }} title="Modifier">
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-destructive hover:bg-destructive/10"
                          onClick={() => handleDelete(order.id)} title="Supprimer">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* ADD DIALOG */}
      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent className="sm:max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-serif text-xl">Nouvelle commande repas</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAdd} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Table / Chambre *</Label>
                <Input required value={form.table_room} onChange={(e) => setForm({ ...form, table_room: e.target.value })} placeholder="Table 2 / Ch 103" />
              </div>
              <div>
                <Label>Téléphone</Label>
                <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+212 6..." />
              </div>
            </div>
            <div>
              <Label>Plats & Boissons *</Label>
              <Input required value={form.item} onChange={(e) => setForm({ ...form, item: e.target.value })} placeholder="Tajine d'agneau, Salade marocaine..." />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Heure *</Label>
                <Input required value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} placeholder="13:30 / 20:00" />
              </div>
              <div>
                <Label>Statut *</Label>
                <Select value={form.status} onValueChange={(val) => setForm({ ...form, status: val })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Pending">En attente</SelectItem>
                    <SelectItem value="Preparing">En préparation</SelectItem>
                    <SelectItem value="Served">Servi</SelectItem>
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
            <DialogTitle className="font-serif text-xl">Modifier la commande</DialogTitle>
          </DialogHeader>
          {editingOrder && (
            <form onSubmit={handleEdit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Table / Chambre</Label>
                  <Input value={editingOrder.table_room} onChange={(e) => setEditingOrder({ ...editingOrder, table_room: e.target.value })} />
                </div>
                <div>
                  <Label>Téléphone</Label>
                  <Input value={editingOrder.phone || ""} onChange={(e) => setEditingOrder({ ...editingOrder, phone: e.target.value })} />
                </div>
              </div>
              <div>
                <Label>Plats & Boissons</Label>
                <Input value={editingOrder.item} onChange={(e) => setEditingOrder({ ...editingOrder, item: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Heure</Label>
                  <Input value={editingOrder.time} onChange={(e) => setEditingOrder({ ...editingOrder, time: e.target.value })} />
                </div>
                <div>
                  <Label>Statut</Label>
                  <Select value={editingOrder.status} onValueChange={(val) => setEditingOrder({ ...editingOrder, status: val })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Pending">En attente</SelectItem>
                      <SelectItem value="Preparing">En préparation</SelectItem>
                      <SelectItem value="Served">Servi</SelectItem>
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
