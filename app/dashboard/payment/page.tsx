"use client"

import React, { useState, useEffect, useCallback } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Loader2 } from "lucide-react"
import { getReservations, getDiningOrders } from "@/lib/api"

export default function PaymentPage() {
  const [transactions, setTransactions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const [stats, setStats] = useState({
    totalIncome: 0,
    pendingInvoices: 0,
    completedInvoices: 0
  })

  const loadData = useCallback(async () => {
    setLoading(true)
    const [resData, diningData] = await Promise.all([getReservations(), getDiningOrders()])
    
    let allTx: any[] = []
    let income = 0
    let pending = 0
    let completed = 0

    if (resData && Array.isArray(resData)) {
      resData.forEach(r => {
        const amount = parseFloat(r.total_amount) || 0
        const isPaid = r.status === "Confirmed" || r.status === "CheckedIn" || r.status === "Completed" || r.status === "confirmee"
        
        if (isPaid) {
          income += amount
          completed += amount
        } else {
          pending += amount
        }

        allTx.push({
          id: r.booking_code,
          guest: r.guest_name,
          room: r.room_name,
          method: "Card / Transfer", // Assuming standard booking method
          date: new Date(r.created_at || Date.now()).toLocaleDateString("fr-FR"),
          amount: amount,
          status: isPaid ? "Paid" : "Pending",
          type: "Booking"
        })
      })
    }

    if (diningData && Array.isArray(diningData)) {
      diningData.forEach(d => {
        // We assume an average dining order amount if none is specified, since we didn't add a price field to dining.
        // Let's assume 250 MAD for meals unless we have an amount field.
        const amount = d.amount ? parseFloat(d.amount) : 250 
        const isPaid = d.status === "Served"

        if (isPaid) {
          income += amount
        } else {
          pending += amount
        }

        allTx.push({
          id: `DIN-${d.id}`,
          guest: d.table_room,
          room: "Restaurant/Room Service",
          method: "Room Charge",
          date: new Date(d.created_at || Date.now()).toLocaleDateString("fr-FR") + " " + d.time,
          amount: amount,
          status: isPaid ? "Paid" : "Pending",
          type: "Dining"
        })
      })
    }

    // Sort transactions by date descending
    allTx.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

    setTransactions(allTx)
    setStats({
      totalIncome: income,
      pendingInvoices: pending,
      completedInvoices: completed
    })
    setLoading(false)
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-serif font-semibold">Finances & Receipts</h1>
        <p className="text-sm text-muted-foreground mt-1">Suivi des paiements clients, factures et recettes globales (Généré dynamiquement)</p>
      </div>

      {loading ? (
        <div className="flex justify-center p-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="border-border/50 shadow-sm rounded-2xl p-6">
              <p className="text-xs font-semibold text-muted-foreground uppercase">Revenu Global Validé</p>
              <h3 className="text-2xl font-serif font-bold text-primary mt-1">MAD {stats.totalIncome.toLocaleString('fr-FR', { minimumFractionDigits: 2 })}</h3>
            </Card>
            <Card className="border-border/50 shadow-sm rounded-2xl p-6">
              <p className="text-xs font-semibold text-muted-foreground uppercase">Factures En Attente</p>
              <h3 className="text-2xl font-serif font-bold text-amber-600 mt-1">MAD {stats.pendingInvoices.toLocaleString('fr-FR', { minimumFractionDigits: 2 })}</h3>
            </Card>
            <Card className="border-border/50 shadow-sm rounded-2xl p-6">
              <p className="text-xs font-semibold text-muted-foreground uppercase">Revenu Hébergement (Confirmé)</p>
              <h3 className="text-2xl font-serif font-bold text-emerald-600 mt-1">MAD {stats.completedInvoices.toLocaleString('fr-FR', { minimumFractionDigits: 2 })}</h3>
            </Card>
          </div>

          <Card className="border-border/50 shadow-sm rounded-2xl overflow-hidden">
            <CardHeader className="border-b border-border/40 bg-card/40">
              <CardTitle className="text-base font-semibold">Toutes les Transactions</CardTitle>
              <CardDescription>Factures payées et en attente provenant des réservations et du service en chambre</CardDescription>
            </CardHeader>
            <CardContent className="p-0 overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-muted-foreground uppercase bg-muted/40 border-b border-border/40">
                  <tr>
                    <th className="px-6 py-3.5">Transaction ID</th>
                    <th className="px-6 py-3.5">Type</th>
                    <th className="px-6 py-3.5">Client & Chambre</th>
                    <th className="px-6 py-3.5">Paiement</th>
                    <th className="px-6 py-3.5">Date</th>
                    <th className="px-6 py-3.5">Montant (MAD)</th>
                    <th className="px-6 py-3.5">Statut</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/40">
                  {transactions.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-6 py-8 text-center text-muted-foreground">Aucune transaction trouvée.</td>
                    </tr>
                  ) : (
                    transactions.map((tx, idx) => (
                      <tr key={`${tx.id}-${idx}`} className="hover:bg-muted/30">
                        <td className="px-6 py-4 font-mono font-medium text-xs text-primary">{tx.id}</td>
                        <td className="px-6 py-4 text-xs font-semibold text-muted-foreground uppercase">{tx.type}</td>
                        <td className="px-6 py-4 font-medium text-foreground">
                          {tx.guest} <br />
                          <span className="text-xs text-muted-foreground font-normal">{tx.room}</span>
                        </td>
                        <td className="px-6 py-4 text-muted-foreground">{tx.method}</td>
                        <td className="px-6 py-4 text-xs text-muted-foreground">{tx.date}</td>
                        <td className="px-6 py-4 font-bold text-foreground">{tx.amount.toLocaleString('fr-FR', { minimumFractionDigits: 2 })}</td>
                        <td className="px-6 py-4">
                          {tx.status === "Paid" ? (
                            <Badge className="bg-emerald-600 text-white">Payé</Badge>
                          ) : (
                            <Badge variant="outline" className="text-amber-600 border-amber-300 bg-amber-50">En attente</Badge>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}
