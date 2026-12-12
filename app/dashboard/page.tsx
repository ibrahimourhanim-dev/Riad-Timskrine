"use client"

import React, { useState, useEffect, useCallback } from "react"
import { TrendingUp, TrendingDown, Loader2 } from "lucide-react"
import { 
  Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip as RechartsTooltip,
  PieChart, Pie, Cell, Line, LineChart, CartesianGrid
} from "recharts"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { getReservations, getDiningOrders } from "@/lib/api"

// Helper functions replacing date-fns
const subDays = (date: Date, days: number) => {
  const result = new Date(date)
  result.setDate(result.getDate() - days)
  return result
}
const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate())
const endOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59, 999)
const isWithinInterval = (date: Date, interval: { start: Date, end: Date }) => date >= interval.start && date <= interval.end
const formatDayMonth = (date: Date) => `${date.getDate().toString().padStart(2, '0')}/${(date.getMonth() + 1).toString().padStart(2, '0')}`

export default function DashboardPage() {
  const [loading, setLoading] = useState(true)
  
  // Dashboard states
  const [totalRevenue, setTotalRevenue] = useState(0)
  const [totalBookings, setTotalBookings] = useState(0)
  const [revenueTrend, setRevenueTrend] = useState(0)
  const [bookingTrend, setBookingTrend] = useState(0)
  
  const [revenueData, setRevenueData] = useState<any[]>([])
  const [bookingTrendData, setBookingTrendData] = useState<any[]>([])
  const [orderTimeData, setOrderTimeData] = useState<any[]>([])
  const [mostOrdered, setMostOrdered] = useState<any[]>([])

  const loadData = useCallback(async () => {
    setLoading(true)
    const [resData, diningData] = await Promise.all([getReservations(), getDiningOrders()])
    
    // Arrays containing data
    const reservations = Array.isArray(resData) ? resData : []
    const dining = Array.isArray(diningData) ? diningData : []

    const today = new Date()
    const last7DaysStart = subDays(today, 6)
    const previous7DaysStart = subDays(today, 13)

    let currentWeekRevenue = 0
    let lastWeekRevenue = 0
    let currentWeekBookings = 0
    let lastWeekBookings = 0

    // Data structures for charts
    const dailyRev: Record<string, { thisWeek: number, lastWeek: number }> = {}
    const dailyBookings: Record<string, { thisWeek: number, lastWeek: number }> = {}
    
    // Initialize last 7 days
    for (let i = 6; i >= 0; i--) {
      const d = subDays(today, i)
      const formatted = formatDayMonth(d)
      dailyRev[formatted] = { thisWeek: 0, lastWeek: 0 }
      dailyBookings[formatted] = { thisWeek: 0, lastWeek: 0 }
    }

    // Process Reservations
    reservations.forEach(r => {
      const date = new Date(r.created_at || Date.now())
      const amount = parseFloat(r.total_amount) || 0
      
      const isPaid = r.status === "Confirmed" || r.status === "CheckedIn" || r.status === "Completed" || r.status === "confirmee"

      if (isWithinInterval(date, { start: startOfDay(last7DaysStart), end: endOfDay(today) })) {
        currentWeekBookings++
        if (isPaid) currentWeekRevenue += amount
        
        const dayKey = formatDayMonth(date)
        if (dailyBookings[dayKey]) dailyBookings[dayKey].thisWeek += 1
        if (isPaid && dailyRev[dayKey]) dailyRev[dayKey].thisWeek += amount

      } else if (isWithinInterval(date, { start: startOfDay(previous7DaysStart), end: endOfDay(subDays(today, 7)) })) {
        lastWeekBookings++
        if (isPaid) lastWeekRevenue += amount
        
        // Map to equivalent day in current week for charting purposes
        const diffDays = Math.floor((today.getTime() - date.getTime()) / (1000 * 3600 * 24))
        const mappedDate = subDays(today, diffDays - 7)
        const dayKey = formatDayMonth(mappedDate)
        if (dailyBookings[dayKey]) dailyBookings[dayKey].lastWeek += 1
        if (isPaid && dailyRev[dayKey]) dailyRev[dayKey].lastWeek += amount
      }
    })

    // Process Dining (Time distribution & Most Ordered)
    let morningCount = 0
    let afternoonCount = 0
    let eveningCount = 0
    const foodCounts: Record<string, number> = {}

    dining.forEach(d => {
      const amount = d.amount ? parseFloat(d.amount) : 250
      const isPaid = d.status === "Served"
      const date = new Date(d.created_at || Date.now())

      // Revenue Logic (similarly distributed over weeks)
      if (isWithinInterval(date, { start: startOfDay(last7DaysStart), end: endOfDay(today) })) {
        if (isPaid) {
          currentWeekRevenue += amount
          const dayKey = formatDayMonth(date)
          if (dailyRev[dayKey]) dailyRev[dayKey].thisWeek += amount
        }
      } else if (isWithinInterval(date, { start: startOfDay(previous7DaysStart), end: endOfDay(subDays(today, 7)) })) {
        if (isPaid) {
          lastWeekRevenue += amount
          const diffDays = Math.floor((today.getTime() - date.getTime()) / (1000 * 3600 * 24))
          const mappedDate = subDays(today, diffDays - 7)
          const dayKey = formatDayMonth(mappedDate)
          if (dailyRev[dayKey]) dailyRev[dayKey].lastWeek += amount
        }
      }

      // Time parsing
      if (d.time) {
        const hour = parseInt(d.time.split(':')[0], 10)
        if (hour < 12) morningCount++
        else if (hour < 18) afternoonCount++
        else eveningCount++
      } else {
        afternoonCount++ // default fallback
      }

      // Food count
      if (d.item) {
        const items = d.item.split(',').map((i: string) => i.trim())
        items.forEach((i: string) => {
          foodCounts[i] = (foodCounts[i] || 0) + 1
        })
      }
    })

    // Prepare state variables
    setTotalRevenue(currentWeekRevenue)
    setTotalBookings(currentWeekBookings)
    
    setRevenueTrend(lastWeekRevenue === 0 ? 100 : ((currentWeekRevenue - lastWeekRevenue) / lastWeekRevenue) * 100)
    setBookingTrend(lastWeekBookings === 0 ? 100 : ((currentWeekBookings - lastWeekBookings) / lastWeekBookings) * 100)

    setRevenueData(Object.keys(dailyRev).map(k => ({ name: k, ...dailyRev[k] })))
    setBookingTrendData(Object.keys(dailyBookings).map(k => ({ name: k, ...dailyBookings[k] })))

    const totalDining = morningCount + afternoonCount + eveningCount || 1 // prevent div by zero
    setOrderTimeData([
      { name: "Morning", value: Math.round((morningCount/totalDining)*100), color: "var(--color-accent)" },
      { name: "Afternoon", value: Math.round((afternoonCount/totalDining)*100), color: "var(--color-primary)" },
      { name: "Evening", value: Math.round((eveningCount/totalDining)*100), color: "var(--color-secondary)" },
    ])

    const sortedFood = Object.entries(foodCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([name, count]) => ({ name, price: `${count} orders` })) // Reusing price field to show order count
    
    setMostOrdered(sortedFood.length > 0 ? sortedFood : [
      { name: "Aucune commande", price: "0 orders" }
    ])

    setLoading(false)
  }, [])

  useEffect(() => { loadData() }, [loadData])

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <>
      <h1 className="text-3xl font-serif font-semibold mb-6">Dashboard / Revenues</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* REVENUE CHART */}
        <Card className="lg:col-span-2 border-border/50 shadow-sm rounded-2xl">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle className="text-base font-semibold text-muted-foreground">Revenue Globale</CardTitle>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-3xl font-bold">MAD {totalRevenue.toLocaleString('fr-FR', { minimumFractionDigits: 2 })}</span>
                <span className={`flex items-center text-sm font-medium ${revenueTrend >= 0 ? "text-emerald-500" : "text-destructive"}`}>
                  {revenueTrend >= 0 ? <TrendingUp className="h-4 w-4 mr-1" /> : <TrendingDown className="h-4 w-4 mr-1" />} 
                  {Math.abs(revenueTrend).toFixed(1)}%
                  <span className="text-muted-foreground ml-1">vs last week</span>
                </span>
              </div>
              <CardDescription className="mt-4">Sales from last 7 days</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="h-[250px] mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'var(--color-muted-foreground)' }} dy={10} />
                <YAxis hide />
                <RechartsTooltip cursor={{fill: 'transparent'}} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                <Bar dataKey="thisWeek" name="This Week" fill="var(--color-primary)" radius={[4, 4, 0, 0]} barSize={12} />
                <Bar dataKey="lastWeek" name="Last Week" fill="var(--color-muted)" radius={[4, 4, 0, 0]} barSize={12} />
              </BarChart>
            </ResponsiveContainer>
            <div className="flex items-center gap-6 mt-2 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-primary" /> Last 7 days
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-muted" /> Previous Week
              </div>
            </div>
          </CardContent>
        </Card>

        {/* ORDER TIME */}
        <Card className="border-border/50 shadow-sm rounded-2xl flex flex-col">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle className="text-base font-semibold text-muted-foreground">Dining Time Preference</CardTitle>
              <CardDescription className="mt-1">Based on restaurant & room service</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col items-center justify-center relative">
            <div className="h-[200px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={orderTimeData} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value" stroke="none">
                    {orderTimeData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex justify-between w-full mt-4">
              {orderTimeData.map((item) => (
                <div key={item.name} className="text-center">
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground justify-center mb-1">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                    {item.name}
                  </div>
                  <div className="font-medium text-sm">{item.value}%</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* RATINGS — Real data from Booking.com & Google */}
        <Card className="border-border/50 shadow-sm rounded-2xl">
          <CardHeader className="pb-3">
            <div className="flex items-start justify-between">
              <div>
                <CardTitle className="text-base font-semibold">Avis Clients Réels</CardTitle>
                <CardDescription className="mt-0.5">Données issues de Booking.com &amp; Google</CardDescription>
              </div>
              {/* Overall scores */}
              <div className="flex items-center gap-3">
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary">9.2</div>
                  <div className="text-[10px] text-muted-foreground uppercase tracking-wider">Booking</div>
                </div>
                <div className="w-px h-8 bg-border/50" />
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary">4.8</div>
                  <div className="text-[10px] text-muted-foreground uppercase tracking-wider">Google ★</div>
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-3 pt-1">
            {[
              { label: "Personnel", score: 9.8, max: 10 },
              { label: "Propreté", score: 9.6, max: 10 },
              { label: "Confort", score: 9.2, max: 10 },
              { label: "Rapport qualité-prix", score: 9.1, max: 10 },
              { label: "Emplacement", score: 9.0, max: 10 },
            ].map((item) => (
              <div key={item.label}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-muted-foreground">{item.label}</span>
                  <span className="text-xs font-semibold text-foreground">{item.score}/10</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full rounded-full bg-primary transition-all"
                    style={{ width: `${(item.score / item.max) * 100}%` }}
                  />
                </div>
              </div>
            ))}
            <p className="text-[10px] text-muted-foreground pt-1">Basé sur les avis vérifiés de Booking.com (98+ avis) et Google</p>
          </CardContent>
        </Card>

        {/* MOST ORDERED FOOD */}
        <Card className="border-border/50 shadow-sm rounded-2xl">
          <CardHeader className="pb-4">
            <CardTitle className="text-base font-semibold">Most Ordered Items</CardTitle>
            <CardDescription>Popular items in the restaurant</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {mostOrdered.map((item, i) => (
                <div key={i} className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full overflow-hidden border border-border shadow-sm flex items-center justify-center bg-muted text-xs font-serif text-muted-foreground">
                    #{i+1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">{item.name}</p>
                  </div>
                  <div className="text-sm text-muted-foreground whitespace-nowrap">
                    {item.price}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* ORDER TREND */}
        <Card className="border-border/50 shadow-sm rounded-2xl flex flex-col">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle className="text-base font-semibold">Bookings Created</CardTitle>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-2xl font-bold">{totalBookings}</span>
                <span className={`flex items-center text-sm font-medium ${bookingTrend >= 0 ? "text-emerald-500" : "text-destructive"}`}>
                  {bookingTrend >= 0 ? <TrendingUp className="h-4 w-4 mr-1" /> : <TrendingDown className="h-4 w-4 mr-1" />} 
                  {Math.abs(bookingTrend).toFixed(1)}%
                  <span className="text-muted-foreground ml-1">vs last week</span>
                </span>
              </div>
              <CardDescription className="mt-2">New bookings in last 7 days</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="flex-1 mt-4">
            <ResponsiveContainer width="100%" height={150}>
              <LineChart data={bookingTrendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'var(--color-muted-foreground)' }} dy={10} />
                <YAxis hide />
                <RechartsTooltip cursor={{stroke: 'var(--color-border)', strokeWidth: 1, strokeDasharray: '4 4'}} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                <Line type="monotone" dataKey="thisWeek" name="This Week" stroke="var(--color-primary)" strokeWidth={3} dot={false} activeDot={{ r: 6 }} />
                <Line type="monotone" dataKey="lastWeek" name="Last Week" stroke="var(--color-muted)" strokeWidth={3} dot={false} />
              </LineChart>
            </ResponsiveContainer>
            <div className="flex items-center gap-6 mt-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-primary" /> Last 7 days
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-muted" /> Previous Week
              </div>
            </div>
          </CardContent>
        </Card>

      </div>
    </>
  )
}
