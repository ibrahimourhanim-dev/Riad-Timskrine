"use client"

import React, { useState, useEffect, useCallback, useMemo } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import {
  BellRing,
  Mail,
  BedDouble,
  Users,
  MessageSquare,
  CheckCheck,
  RefreshCw,
  Search,
  CheckCircle2,
  Clock,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Eye,
  CalendarCheck,
} from "lucide-react"
import { createResource } from "@/lib/api"
import { toast } from "sonner"

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api"

export type QuoteStatus = "new" | "pending" | "confirmed"

interface Quote {
  id: number
  guest_name: string
  guest_email: string
  guest_phone: string | null
  room_name: string
  check_in: string
  check_out: string
  guests_count: number
  message: string | null
  is_read: boolean
  status?: QuoteStatus
  created_at: string
  nights_count?: number
  price_per_night?: number
  total_price?: number
}

const fallbackQuotes: Quote[] = [
  {
    id: 1,
    guest_name: "Sophie Martin",
    guest_email: "sophie@example.com",
    guest_phone: "+33 6 87 65 43 21",
    room_name: "Chambre Double – Vue sur Piscine",
    check_in: "2026-12-20",
    check_out: "2026-12-24",
    guests_count: 2,
    message: "Nous fêtons notre anniversaire de mariage. Possible d'avoir des pétales de roses ?",
    is_read: false,
    status: "new",
    created_at: "2026-08-15T00:30:00Z",
  },
  {
    id: 2,
    guest_name: "Jean-Paul Leblanc",
    guest_email: "jp@example.com",
    guest_phone: "+33 6 12 34 56 78",
    room_name: "Chambre Lits Jumeaux – Vue sur Jardin (N°1)",
    check_in: "2027-01-10",
    check_out: "2027-01-14",
    guests_count: 2,
    message: "Transfert aéroport nécessaire à 18h.",
    is_read: true,
    status: "pending",
    created_at: "2026-08-14T10:00:00Z",
  },
  {
    id: 3,
    guest_name: "Elena Rostova",
    guest_email: "elena.rostova@example.com",
    guest_phone: "+44 7700 900123",
    room_name: "Chambre Triple Confort",
    check_in: "2026-11-05",
    check_out: "2026-11-08",
    guests_count: 3,
    message: null,
    is_read: true,
    status: "confirmed",
    created_at: "2026-08-12T14:20:00Z",
  },
]

export default function QuotesPage() {
  const [quotes, setQuotes] = useState<Quote[]>(fallbackQuotes)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<"all" | "new" | "pending" | "confirmed">("all")
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(6)
  const [selectedQuote, setSelectedQuote] = useState<Quote | null>(null)
  const [confirmingId, setConfirmingId] = useState<number | null>(null)

  const getStoredStatus = (id: number): QuoteStatus | null => {
    if (typeof window === "undefined") return null
    return (localStorage.getItem(`quote_status_${id}`) as QuoteStatus) || null
  }

  const setStoredStatus = (id: number, status: QuoteStatus) => {
    if (typeof window === "undefined") return
    localStorage.setItem(`quote_status_${id}`, status)
  }

  const loadQuotes = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/quotes`, { cache: "no-store" })
      if (res.ok) {
        const data = await res.json()
        const rawQuotes: Quote[] = data.quotes || data
        const enriched = rawQuotes.map((q) => {
          const stored = getStoredStatus(q.id)
          let currentStatus: QuoteStatus = stored || (q.is_read ? "pending" : "new")
          return {
            ...q,
            status: currentStatus,
          }
        })
        setQuotes(enriched)
      }
    } catch {
      setQuotes((prev) =>
        prev.map((q) => ({
          ...q,
          status: getStoredStatus(q.id) || q.status || (q.is_read ? "pending" : "new"),
        }))
      )
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    loadQuotes()
    const interval = setInterval(loadQuotes, 30000)
    return () => clearInterval(interval)
  }, [loadQuotes])

  const handleRefresh = () => {
    setRefreshing(true)
    loadQuotes()
  }

  const formatDate = (iso: string) => {
    if (!iso) return "—"
    return new Date(iso).toLocaleDateString("fr-FR", {
      day: "numeric",
      month: "short",
      year: "numeric",
    })
  }

  const formatDateTime = (iso: string) => {
    if (!iso) return "—"
    return new Date(iso).toLocaleString("fr-FR", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const getNights = (q: Quote) => {
    if (q.nights_count) return q.nights_count
    if (!q.check_in || !q.check_out) return 1
    const diff = Math.ceil(
      (new Date(q.check_out).getTime() - new Date(q.check_in).getTime()) /
        (1000 * 60 * 60 * 24)
    )
    return diff > 0 ? diff : 1
  }

  const getTotalPrice = (q: Quote) => {
    if (q.total_price) return q.total_price
    const nights = getNights(q)
    const name = (q.room_name || "").toLowerCase()
    let rate = 100
    if (name.includes("piscine")) rate = 120
    else if (name.includes("140")) rate = 140
    else if (name.includes("jardin")) rate = 90
    return nights * rate
  }

  const handleConfirmToReservation = async (quote: Quote) => {
    setConfirmingId(quote.id)
    const totalAmount = getTotalPrice(quote)
    const bookingCode = `RES-${Math.floor(1000 + Math.random() * 9000)}`

    try {
      await createResource("reservations", {
        booking_code: bookingCode,
        guest_name: quote.guest_name,
        guest_email: quote.guest_email,
        guest_phone: quote.guest_phone,
        room_name: quote.room_name,
        check_in: quote.check_in,
        check_out: quote.check_out,
        total_amount: totalAmount,
        status: "Confirmed",
      })

      try {
        await fetch(`${API_BASE}/quotes/${quote.id}/read`, { method: "PATCH" })
      } catch {}

      setStoredStatus(quote.id, "confirmed")
      setQuotes((prev) =>
        prev.map((q) =>
          q.id === quote.id ? { ...q, is_read: true, status: "confirmed" } : q
        )
      )

      if (selectedQuote && selectedQuote.id === quote.id) {
        setSelectedQuote((prev) => (prev ? { ...prev, status: "confirmed", is_read: true } : null))
      }

      toast.success(`Réservation ${bookingCode} confirmée !`, {
        description: `Demande de ${quote.guest_name} transférée avec succès dans les réservations.`,
      })
    } catch {
      toast.error("Erreur lors de la création de la réservation.")
    } finally {
      setConfirmingId(null)
    }
  }

  const handleContactGmail = (quote: Quote) => {
    const nights = getNights(quote)
    const total = getTotalPrice(quote)

    const subject = encodeURIComponent(
      `Proposition de devis pour votre séjour (${nights} nuits) – Riad Timskrine`
    )
    const body = encodeURIComponent(
      `Bonjour ${quote.guest_name},\n\n` +
        `Nous avons bien reçu votre demande de devis pour un séjour au Riad Timskrine (Vallée de l'Ourika).\n\n` +
        `Détails de votre demande :\n` +
        `• Chambre : ${quote.room_name}\n` +
        `• Date d'arrivée : ${formatDate(quote.check_in)}\n` +
        `• Date de départ : ${formatDate(quote.check_out)} (${nights} nuit${nights > 1 ? "s" : ""})\n` +
        `• Voyageurs : ${quote.guests_count} personne(s)\n` +
        `• Montant total estimé : ${total.toFixed(2)} €\n\n` +
        (quote.message ? `Vos remarques : "${quote.message}"\n\n` : "") +
        `Nous avons le plaisir de vous confirmer la disponibilité de la chambre pour ces dates. ` +
        `Pourriez-vous nous confirmer votre venue afin que nous validions définitivement votre réservation ?\n\n` +
        `Restant à votre entière disposition pour tout renseignement complémentaire.\n\n` +
        `Bien chaleureusement,\n` +
        `L'équipe du Riad Timskrine\n` +
        `Route de l'Ourika, Marrakech\n` +
        `+212 5 24 00 00 00`
    )

    window.open(`mailto:${quote.guest_email}?subject=${subject}&body=${body}`, "_blank")

    if (quote.status !== "confirmed") {
      setStoredStatus(quote.id, "pending")
      setQuotes((prev) =>
        prev.map((q) => (q.id === quote.id ? { ...q, is_read: true, status: "pending" } : q))
      )
      if (selectedQuote && selectedQuote.id === quote.id) {
        setSelectedQuote((prev) => (prev ? { ...prev, status: "pending", is_read: true } : null))
      }
      try {
        fetch(`${API_BASE}/quotes/${quote.id}/read`, { method: "PATCH" })
      } catch {}
    }

    toast.info(`Client de messagerie ouvert pour ${quote.guest_name}`, {
      description: "Le devis a été marqué comme En attente de réponse.",
    })
  }

  const handleDelete = async (id: number) => {
    if (!confirm("Voulez-vous vraiment supprimer cette demande de devis ?")) return
    try {
      await fetch(`${API_BASE}/quotes/${id}`, { method: "DELETE" })
    } catch {}
    setQuotes((prev) => prev.filter((q) => q.id !== id))
    if (selectedQuote && selectedQuote.id === id) {
      setSelectedQuote(null)
    }
    toast.success("Devis supprimé !")
  }

  const filteredQuotes = useMemo(() => {
    return quotes.filter((q) => {
      const query = searchQuery.toLowerCase()
      const matchesSearch =
        q.guest_name.toLowerCase().includes(query) ||
        q.guest_email.toLowerCase().includes(query) ||
        (q.guest_phone && q.guest_phone.toLowerCase().includes(query)) ||
        q.room_name.toLowerCase().includes(query)

      if (!matchesSearch) return false

      const status = q.status || (!q.is_read ? "new" : "pending")
      if (statusFilter === "new") return !q.is_read || status === "new"
      if (statusFilter === "pending") return status === "pending"
      if (statusFilter === "confirmed") return status === "confirmed"

      return true
    })
  }, [quotes, searchQuery, statusFilter])

  const totalPages = Math.max(1, Math.ceil(filteredQuotes.length / itemsPerPage))
  const paginatedQuotes = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage
    return filteredQuotes.slice(start, start + itemsPerPage)
  }, [filteredQuotes, currentPage, itemsPerPage])

  useEffect(() => {
    setCurrentPage(1)
  }, [searchQuery, statusFilter, itemsPerPage])

  const countNew = quotes.filter((q) => !q.is_read || q.status === "new").length
  const countPending = quotes.filter((q) => q.status === "pending").length
  const countConfirmed = quotes.filter((q) => q.status === "confirmed").length

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-serif font-semibold flex items-center gap-3">
            Devis & Demandes
            {countNew > 0 && (
              <span className="inline-flex items-center justify-center h-7 px-2.5 rounded-full bg-destructive text-white text-xs font-bold animate-pulse">
                {countNew} nouveau{countNew > 1 ? "x" : ""}
              </span>
            )}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Gestion des demandes de devis, validation directe en réservation et contact client Gmail
          </p>
        </div>
        <Button
          variant="outline"
          onClick={handleRefresh}
          disabled={refreshing}
          className="gap-2 rounded-full text-sm self-start sm:self-auto border-border"
        >
          <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
          Actualiser
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card
          onClick={() => setStatusFilter("all")}
          className={`cursor-pointer transition-all border-border/60 hover:border-primary/50 shadow-sm rounded-2xl ${
            statusFilter === "all" ? "ring-2 ring-primary/40 bg-primary/5" : ""
          }`}
        >
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                Total reçus
              </p>
              <h3 className="text-2xl font-bold font-serif mt-1 text-foreground">{quotes.length}</h3>
            </div>
            <div className="h-11 w-11 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
              <Mail className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card
          onClick={() => setStatusFilter("new")}
          className={`cursor-pointer transition-all border-border/60 hover:border-destructive/50 shadow-sm rounded-2xl ${
            statusFilter === "new" ? "ring-2 ring-destructive/40 bg-destructive/5" : ""
          }`}
        >
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                Nouveaux / Non lus
              </p>
              <h3 className="text-2xl font-bold font-serif mt-1 text-destructive">{countNew}</h3>
            </div>
            <div className="h-11 w-11 rounded-xl bg-destructive/10 flex items-center justify-center text-destructive">
              <BellRing className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card
          onClick={() => setStatusFilter("pending")}
          className={`cursor-pointer transition-all border-border/60 hover:border-amber-500/50 shadow-sm rounded-2xl ${
            statusFilter === "pending" ? "ring-2 ring-amber-500/40 bg-amber-500/5" : ""
          }`}
        >
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                En attente (Contact)
              </p>
              <h3 className="text-2xl font-bold font-serif mt-1 text-amber-600 dark:text-amber-400">
                {countPending}
              </h3>
            </div>
            <div className="h-11 w-11 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-600 dark:text-amber-400">
              <Clock className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card
          onClick={() => setStatusFilter("confirmed")}
          className={`cursor-pointer transition-all border-border/60 hover:border-emerald-500/50 shadow-sm rounded-2xl ${
            statusFilter === "confirmed" ? "ring-2 ring-emerald-500/40 bg-emerald-500/5" : ""
          }`}
        >
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                Confirmés (Réservés)
              </p>
              <h3 className="text-2xl font-bold font-serif mt-1 text-emerald-600 dark:text-emerald-400">
                {countConfirmed}
              </h3>
            </div>
            <div className="h-11 w-11 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <CheckCheck className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filter & Search Bar */}
      <Card className="border-border/60 shadow-sm rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-border/60 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1.5">
            <Button
              size="sm"
              variant={statusFilter === "all" ? "default" : "ghost"}
              onClick={() => setStatusFilter("all")}
              className="rounded-full text-xs h-8"
            >
              Tous ({quotes.length})
            </Button>
            <Button
              size="sm"
              variant={statusFilter === "new" ? "default" : "ghost"}
              onClick={() => setStatusFilter("new")}
              className="rounded-full text-xs h-8 text-destructive hover:text-destructive"
            >
              Nouveaux ({countNew})
            </Button>
            <Button
              size="sm"
              variant={statusFilter === "pending" ? "default" : "ghost"}
              onClick={() => setStatusFilter("pending")}
              className="rounded-full text-xs h-8 text-amber-600 hover:text-amber-600"
            >
              En attente ({countPending})
            </Button>
            <Button
              size="sm"
              variant={statusFilter === "confirmed" ? "default" : "ghost"}
              onClick={() => setStatusFilter("confirmed")}
              className="rounded-full text-xs h-8 text-emerald-600 hover:text-emerald-600"
            >
              Confirmés ({countConfirmed})
            </Button>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Rechercher un client, chambre..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 h-9 rounded-xl border-border text-xs"
              />
            </div>
            <select
              aria-label="Nombre d'éléments par page"
              value={itemsPerPage}
              onChange={(e) => setItemsPerPage(Number(e.target.value))}
              className="h-9 px-2.5 rounded-xl border border-border bg-background text-xs text-muted-foreground outline-none cursor-pointer"
            >
              <option value={5}>5 / page</option>
              <option value={6}>6 / page</option>
              <option value={10}>10 / page</option>
              <option value={20}>20 / page</option>
            </select>
          </div>
        </div>

        {/* Table View */}
        <div className="overflow-x-auto">
          {paginatedQuotes.length === 0 ? (
            <div className="p-12 text-center">
              <Mail className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-sm font-medium text-foreground">Aucune demande de devis trouvée</p>
              <p className="text-xs text-muted-foreground mt-1">
                Modifiez vos filtres ou effectuez une nouvelle recherche.
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader className="bg-muted/30">
                <TableRow className="hover:bg-transparent">
                  <TableHead className="w-[240px]">Client & Contact</TableHead>
                  <TableHead>Chambre</TableHead>
                  <TableHead>Dates & Séjour</TableHead>
                  <TableHead>Voyageurs</TableHead>
                  <TableHead>Montant Estimé</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedQuotes.map((quote) => {
                  const nights = getNights(quote)
                  const total = getTotalPrice(quote)
                  const status = quote.status || (!quote.is_read ? "new" : "pending")

                  return (
                    <TableRow
                      key={quote.id}
                      className={`transition-colors cursor-pointer ${
                        status === "new" ? "bg-destructive/5 font-medium" : ""
                      }`}
                      onClick={() => setSelectedQuote(quote)}
                    >
                      {/* Guest */}
                      <TableCell className="py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="h-9 w-9 rounded-full bg-primary/10 text-primary flex items-center justify-center font-serif font-bold text-sm shrink-0">
                            {quote.guest_name.charAt(0).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-foreground truncate">
                              {quote.guest_name}
                            </p>
                            <p className="text-xs text-muted-foreground truncate">{quote.guest_email}</p>
                            {quote.guest_phone && (
                              <p className="text-[11px] text-muted-foreground/80">{quote.guest_phone}</p>
                            )}
                          </div>
                        </div>
                      </TableCell>

                      {/* Room */}
                      <TableCell>
                        <div className="flex items-center gap-2 max-w-[220px]">
                          <BedDouble className="h-4 w-4 text-primary shrink-0" />
                          <span className="text-sm font-medium text-foreground truncate">
                            {quote.room_name}
                          </span>
                        </div>
                      </TableCell>

                      {/* Dates */}
                      <TableCell>
                        <div className="space-y-1">
                          <div className="flex items-center gap-1 text-xs text-foreground">
                            <span>{formatDate(quote.check_in)}</span>
                            <span className="text-muted-foreground">→</span>
                            <span>{formatDate(quote.check_out)}</span>
                          </div>
                          <Badge variant="outline" className="text-[10px] py-0 px-2 font-normal bg-background">
                            {nights} nuit{nights > 1 ? "s" : ""}
                          </Badge>
                        </div>
                      </TableCell>

                      {/* Pax */}
                      <TableCell>
                        <span className="inline-flex items-center gap-1 text-xs text-muted-foreground font-medium">
                          <Users className="h-3.5 w-3.5 text-secondary" />
                          {quote.guests_count} pers.
                        </span>
                      </TableCell>

                      {/* Total */}
                      <TableCell>
                        <div>
                          <span className="text-sm font-serif font-bold text-primary">
                            {total.toFixed(2)} €
                          </span>
                          <span className="block text-[10px] text-muted-foreground">
                            ({(total / nights).toFixed(0)} € / nuit)
                          </span>
                        </div>
                      </TableCell>

                      {/* Status */}
                      <TableCell>
                        {status === "new" && (
                          <Badge className="bg-destructive/15 text-destructive hover:bg-destructive/20 border-none text-[11px] gap-1 font-medium">
                            <span className="h-1.5 w-1.5 rounded-full bg-destructive animate-ping" />
                            Nouveau
                          </Badge>
                        )}
                        {status === "pending" && (
                          <Badge variant="secondary" className="bg-amber-500/15 text-amber-700 dark:text-amber-400 border-none text-[11px] gap-1 font-medium">
                            <Clock className="h-3 w-3" />
                            En attente
                          </Badge>
                        )}
                        {status === "confirmed" && (
                          <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-none text-[11px] gap-1 font-medium">
                            <CheckCircle2 className="h-3 w-3" />
                            Confirmé
                          </Badge>
                        )}
                      </TableCell>

                      {/* Actions */}
                      <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-1.5">
                          {status !== "confirmed" ? (
                            <Button
                              size="sm"
                              disabled={confirmingId === quote.id}
                              onClick={() => handleConfirmToReservation(quote)}
                              className="h-8 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs gap-1 shadow-xs"
                              title="Confirmer directement et créer la réservation"
                            >
                              <CalendarCheck className="h-3.5 w-3.5" />
                              <span className="hidden sm:inline">Confirmer</span>
                            </Button>
                          ) : (
                            <Badge className="bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-xs py-1 px-2">
                              Réservé ✓
                            </Badge>
                          )}

                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleContactGmail(quote)}
                            className="h-8 rounded-lg border-amber-300 dark:border-amber-800 text-amber-700 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950 text-xs gap-1"
                            title="Contacter par Gmail et passer en attente"
                          >
                            <Mail className="h-3.5 w-3.5" />
                            <span className="hidden sm:inline">Gmail</span>
                          </Button>

                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setSelectedQuote(quote)}
                            className="h-8 w-8 p-0 rounded-lg text-muted-foreground hover:text-foreground"
                            title="Voir les détails"
                          >
                            <Eye className="h-4 w-4" />
                          </Button>

                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleDelete(quote.id)}
                            className="h-8 w-8 p-0 rounded-lg text-destructive hover:bg-destructive/10"
                            title="Supprimer la demande"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          )}
        </div>

        {/* Pagination Footer */}
        {filteredQuotes.length > 0 && (
          <div className="p-4 border-t border-border/60 bg-card flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
            <div>
              Affichage de{" "}
              <strong>
                {Math.min(filteredQuotes.length, (currentPage - 1) * itemsPerPage + 1)}
              </strong>{" "}
              à{" "}
              <strong>
                {Math.min(filteredQuotes.length, currentPage * itemsPerPage)}
              </strong>{" "}
              sur <strong>{filteredQuotes.length}</strong> devis
            </div>

            <div className="flex items-center gap-1.5">
              <Button
                variant="outline"
                size="sm"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="h-8 rounded-lg border-border text-xs gap-1"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Précédent
              </Button>

              <div className="flex items-center gap-1 px-1">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                  <Button
                    key={pageNum}
                    size="sm"
                    variant={currentPage === pageNum ? "default" : "ghost"}
                    onClick={() => setCurrentPage(pageNum)}
                    className="h-8 w-8 p-0 rounded-lg text-xs font-medium"
                  >
                    {pageNum}
                  </Button>
                ))}
              </div>

              <Button
                variant="outline"
                size="sm"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="h-8 rounded-lg border-border text-xs gap-1"
              >
                Suivant
                <ChevronRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* DETAIL DIALOG */}
      <Dialog open={!!selectedQuote} onOpenChange={(open) => !open && setSelectedQuote(null)}>
        {selectedQuote && (
          <DialogContent className="sm:max-w-xl rounded-2xl border-border">
            <DialogHeader>
              <div className="flex items-center justify-between gap-3">
                <DialogTitle className="font-serif text-xl">
                  Détail de la demande #{selectedQuote.id}
                </DialogTitle>
                <div>
                  {selectedQuote.status === "confirmed" && (
                    <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-none text-xs gap-1">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Confirmé & Réservé
                    </Badge>
                  )}
                  {selectedQuote.status === "pending" && (
                    <Badge variant="secondary" className="bg-amber-500/15 text-amber-700 dark:text-amber-400 border-none text-xs gap-1">
                      <Clock className="h-3.5 w-3.5" /> En attente de réponse
                    </Badge>
                  )}
                  {(!selectedQuote.status || selectedQuote.status === "new") && (
                    <Badge className="bg-destructive/15 text-destructive border-none text-xs gap-1">
                      <BellRing className="h-3.5 w-3.5" /> Nouveau devis
                    </Badge>
                  )}
                </div>
              </div>
              <DialogDescription className="text-xs text-muted-foreground">
                Reçu le {formatDateTime(selectedQuote.created_at)} via le formulaire en ligne
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-2 text-sm">
              <div className="rounded-xl border border-border/80 bg-muted/30 p-4 space-y-2">
                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                  Coordonnées du client
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div>
                    <span className="text-xs text-muted-foreground">Nom complet :</span>
                    <p className="font-semibold text-foreground">{selectedQuote.guest_name}</p>
                  </div>
                  <div>
                    <span className="text-xs text-muted-foreground">Email :</span>
                    <p className="font-medium text-primary">
                      <a href={`mailto:${selectedQuote.guest_email}`} className="underline">
                        {selectedQuote.guest_email}
                      </a>
                    </p>
                  </div>
                  {selectedQuote.guest_phone && (
                    <div>
                      <span className="text-xs text-muted-foreground">Téléphone :</span>
                      <p className="font-medium text-foreground">{selectedQuote.guest_phone}</p>
                    </div>
                  )}
                  <div>
                    <span className="text-xs text-muted-foreground">Voyageurs :</span>
                    <p className="font-medium text-foreground">{selectedQuote.guests_count} personne(s)</p>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-border/80 bg-card p-4 space-y-3">
                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                  Détails du séjour & Tarifs
                </span>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div className="bg-muted/40 p-2.5 rounded-lg">
                    <span className="text-[11px] text-muted-foreground block">Chambre</span>
                    <span className="font-semibold text-foreground text-xs">{selectedQuote.room_name}</span>
                  </div>
                  <div className="bg-muted/40 p-2.5 rounded-lg">
                    <span className="text-[11px] text-muted-foreground block">Arrivée</span>
                    <span className="font-semibold text-foreground text-xs">{formatDate(selectedQuote.check_in)}</span>
                  </div>
                  <div className="bg-muted/40 p-2.5 rounded-lg">
                    <span className="text-[11px] text-muted-foreground block">Départ</span>
                    <span className="font-semibold text-foreground text-xs">{formatDate(selectedQuote.check_out)}</span>
                  </div>
                </div>

                <div className="bg-primary/10 border border-primary/20 rounded-xl p-3.5 flex items-center justify-between">
                  <div>
                    <span className="text-xs text-primary font-semibold uppercase tracking-wider block">
                      Total Estimé ({getNights(selectedQuote)} nuits)
                    </span>
                    <span className="text-[11px] text-muted-foreground">
                      Calculé selon tarif de la chambre
                    </span>
                  </div>
                  <span className="text-xl font-serif font-bold text-primary">
                    {getTotalPrice(selectedQuote).toFixed(2)} €
                  </span>
                </div>
              </div>

              {selectedQuote.message && (
                <div className="rounded-xl border border-border/80 bg-secondary/5 p-4">
                  <span className="text-xs font-semibold text-secondary uppercase tracking-wide flex items-center gap-1.5 mb-1.5">
                    <MessageSquare className="h-3.5 w-3.5" /> Message & Demandes particulières
                  </span>
                  <p className="text-sm text-foreground/90 italic leading-relaxed">
                    "{selectedQuote.message}"
                  </p>
                </div>
              )}
            </div>

            <DialogFooter className="flex flex-col sm:flex-row gap-2 pt-3 border-t border-border">
              {selectedQuote.status !== "confirmed" ? (
                <Button
                  onClick={() => handleConfirmToReservation(selectedQuote)}
                  disabled={confirmingId === selectedQuote.id}
                  className="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs gap-1.5 flex-1"
                >
                  <CalendarCheck className="h-4 w-4" />
                  Confirmer vers Réservation
                </Button>
              ) : (
                <Badge className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-xs py-2 px-3 justify-center flex-1">
                  ✓ Déjà confirmée en réservation
                </Badge>
              )}

              <Button
                variant="outline"
                onClick={() => handleContactGmail(selectedQuote)}
                className="rounded-xl border-amber-300 dark:border-amber-800 text-amber-700 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950 text-xs gap-1.5"
              >
                <Mail className="h-4 w-4" />
                Contacter par Gmail
              </Button>

              <Button
                type="button"
                variant="ghost"
                onClick={() => setSelectedQuote(null)}
                className="rounded-xl text-xs"
              >
                Fermer
              </Button>
            </DialogFooter>
          </DialogContent>
        )}
      </Dialog>
    </div>
  )
}
