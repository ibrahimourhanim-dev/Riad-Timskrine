"use client"

import React, { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Plus, Trash2, Edit, Loader2 } from "lucide-react"
import { getHousekeepingTasks, createResource, updateResource, deleteResource } from "@/lib/api"
import { toast } from "sonner"

export default function HousekeepingPage() {
  const [tasks, setTasks] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  // Dialog states
  const [isAddOpen, setIsAddOpen] = useState(false)
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<any>(null)
  const [saving, setSaving] = useState(false)

  // Form state
  const [form, setForm] = useState({
    room_name: "Chambre 101",
    staff_name: "Aicha",
    status: "In Progress",
    notes: "Changement des draps",
  })

  async function loadData() {
    setLoading(true)
    const data = await getHousekeepingTasks()
    if (data && Array.isArray(data)) {
      setTasks(data)
    }
    setLoading(false)
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    const res = await createResource("housekeeping", form)
    setSaving(false)
    if (res) {
      toast.success("Tâche ajoutée !")
      setIsAddOpen(false)
      setForm({ room_name: "Chambre 101", staff_name: "Aicha", status: "In Progress", notes: "Changement des draps" })
      loadData()
    } else {
      toast.error("Erreur lors de l'ajout.")
    }
  }

  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingTask) return
    setSaving(true)
    const res = await updateResource("housekeeping", editingTask.id, editingTask)
    setSaving(false)
    if (res) {
      toast.success("Tâche modifiée !")
      setIsEditOpen(false)
      loadData()
    } else {
      toast.error("Erreur lors de la modification.")
    }
  }

  const toggleClean = async (task: any) => {
    const nextStatus = task.status === "Cleaned" ? "In Progress" : "Cleaned"
    const res = await updateResource("housekeeping", task.id, { status: nextStatus })
    if (res) {
      toast.success(`Statut mis à jour : ${nextStatus}`)
      loadData()
    }
  }

  const handleDelete = async (id: any) => {
    if (!confirm("Supprimer cette tâche de ménage ?")) return
    const res = await deleteResource("housekeeping", id)
    if (res) {
      toast.success("Tâche supprimée !")
      loadData()
    } else {
      toast.error("Erreur lors de la suppression.")
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-serif font-semibold">Housekeeping & Operations</h1>
          <p className="text-sm text-muted-foreground mt-1">Gestion du ménage, propreté des chambres et personnel (MySQL)</p>
        </div>
        <Button onClick={() => setIsAddOpen(true)} className="bg-primary hover:bg-primary/90 text-primary-foreground text-sm rounded-full">
          <Plus className="mr-2 h-4 w-4" /> Nouvelle tâche
        </Button>
      </div>

      <Card className="border-border/50 shadow-sm rounded-2xl overflow-hidden">
        <CardHeader className="border-b border-border/40 bg-card/40 flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base font-semibold">Planning du Ménage</CardTitle>
            <CardDescription>Mise à jour en direct des statuts de nettoyage par chambre</CardDescription>
          </div>
          {loading && <Loader2 className="h-4 w-4 animate-spin text-primary" />}
        </CardHeader>
        <CardContent className="p-0">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-muted-foreground uppercase bg-muted/40 border-b border-border/40">
              <tr>
                <th className="px-6 py-3.5">Chambre</th>
                <th className="px-6 py-3.5">Gouvernante / Staff</th>
                <th className="px-6 py-3.5">Statut</th>
                <th className="px-6 py-3.5">Notes</th>
                <th className="px-6 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {tasks.map((task) => (
                <tr key={task.id || task.room_name} className="hover:bg-muted/30">
                  <td className="px-6 py-4 font-semibold text-foreground">{task.room_name}</td>
                  <td className="px-6 py-4 text-muted-foreground">{task.staff_name}</td>
                  <td className="px-6 py-4">
                    {task.status === "Cleaned" && <Badge className="bg-emerald-600 text-white">Propre & Prête</Badge>}
                    {task.status === "In Progress" && <Badge variant="outline" className="text-amber-600 border-amber-300 bg-amber-50">En cours</Badge>}
                    {task.status === "Needs Cleaning" && <Badge variant="secondary" className="bg-secondary/15 text-secondary">À nettoyer</Badge>}
                  </td>
                  <td className="px-6 py-4 text-xs text-muted-foreground">{task.notes}</td>
                  <td className="px-6 py-4 text-right space-x-2">
                    <Button onClick={() => toggleClean(task)} variant="outline" size="sm" className="text-xs h-8 rounded-lg">
                      Basculer Statut
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => { setEditingTask({ ...task }); setIsEditOpen(true) }}>
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => handleDelete(task.id)} className="text-destructive hover:bg-destructive/10">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* ADD DIALOG */}
      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent className="sm:max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-serif text-xl">Ajouter une tâche ménage</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAdd} className="space-y-4">
            <div>
              <Label>Chambre *</Label>
              <Input required value={form.room_name} onChange={(e) => setForm({ ...form, room_name: e.target.value })} placeholder="Chambre 101" />
            </div>
            <div>
              <Label>Membre du personnel *</Label>
              <Input required value={form.staff_name} onChange={(e) => setForm({ ...form, staff_name: e.target.value })} placeholder="Aicha / Khadija" />
            </div>
            <div>
              <Label>Statut *</Label>
              <Select value={form.status} onValueChange={(val) => setForm({ ...form, status: val })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Cleaned">Propre & Prête</SelectItem>
                  <SelectItem value="In Progress">En cours</SelectItem>
                  <SelectItem value="Needs Cleaning">À nettoyer</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Notes</Label>
              <Input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Renouvellement des serviettes..." />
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
            <DialogTitle className="font-serif text-xl">Modifier la tâche</DialogTitle>
          </DialogHeader>
          {editingTask && (
            <form onSubmit={handleEdit} className="space-y-4">
              <div>
                <Label>Chambre</Label>
                <Input value={editingTask.room_name} onChange={(e) => setEditingTask({ ...editingTask, room_name: e.target.value })} />
              </div>
              <div>
                <Label>Staff attribué</Label>
                <Input value={editingTask.staff_name} onChange={(e) => setEditingTask({ ...editingTask, staff_name: e.target.value })} />
              </div>
              <div>
                <Label>Statut</Label>
                <Select value={editingTask.status} onValueChange={(val) => setEditingTask({ ...editingTask, status: val })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Cleaned">Propre & Prête</SelectItem>
                    <SelectItem value="In Progress">En cours</SelectItem>
                    <SelectItem value="Needs Cleaning">À nettoyer</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Notes</Label>
                <Input value={editingTask.notes || ""} onChange={(e) => setEditingTask({ ...editingTask, notes: e.target.value })} />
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
