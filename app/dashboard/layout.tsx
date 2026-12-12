"use client"

import React, { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { 
  Search, LayoutDashboard, CalendarDays, BedDouble, 
  Utensils, ConciergeBell, ClipboardList,
  CreditCard, Settings, Users, HelpCircle, LogOut, FileText, Images
} from "lucide-react"
import { logoutAction } from "@/app/actions/auth"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api"

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const [quoteUnread, setQuoteUnread] = useState(0)

  // Poll for new quote notifications every 30 seconds
  useEffect(() => {
    async function fetchUnread() {
      try {
        const res = await fetch(`${API_BASE}/quotes/unread-count`, { cache: "no-store" })
        if (res.ok) {
          const data = await res.json()
          setQuoteUnread(data.unread_count || 0)
        }
      } catch {}
    }
    fetchUnread()
    const interval = setInterval(fetchUnread, 30000)
    return () => clearInterval(interval)
  }, [])

  const isActive = (path: string) => pathname === path

  const navItemClass = (path: string) => `
    w-full justify-start font-medium rounded-xl h-11 transition-all
    ${isActive(path) 
      ? "text-secondary-foreground shadow-sm bg-secondary/10 hover:bg-secondary/20 border border-secondary/20 font-semibold" 
      : "text-foreground/70 hover:text-foreground hover:bg-muted/60"
    }
  `

  return (
    <div className="flex min-h-screen bg-background">
      {/* SIDEBAR */}
      <aside className="w-64 border-r border-border bg-card/50 flex flex-col hidden md:flex">
        <div className="h-20 flex items-center px-6 border-b border-border/50 shrink-0">
          <div className="flex items-center gap-3 text-primary">
            <img
              src="/images/logo.png"
              alt="Riad Timskrine"
              className="w-10 h-10 rounded-full object-cover border-2 border-primary/30 shadow-sm shrink-0"
            />
            <div>
              <h2 className="font-serif font-bold text-lg leading-none tracking-tight text-foreground">Riad Timskrine</h2>
              <span className="text-[10px] text-muted-foreground uppercase tracking-widest font-semibold">Admin Panel</span>
            </div>
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto py-6 px-4 space-y-6">
          {/* MAIN MANAGEMENT */}
          <div>
            <h3 className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider mb-3 px-3">Main</h3>
            <nav className="space-y-1">
              <Link href="/dashboard" className="block">
                <Button variant={isActive("/dashboard") ? "secondary" : "ghost"} className={navItemClass("/dashboard")}>
                  <LayoutDashboard className="mr-3 h-4 w-4 text-primary" />
                  Dashboard
                </Button>
              </Link>
              <Link href="/dashboard/reservations" className="block">
                <Button variant={isActive("/dashboard/reservations") ? "secondary" : "ghost"} className={navItemClass("/dashboard/reservations")}>
                  <CalendarDays className="mr-3 h-4 w-4 text-primary" />
                  Reservations
                </Button>
              </Link>
              <Link href="/dashboard/quotes" className="block">
                <Button variant={isActive("/dashboard/quotes") ? "secondary" : "ghost"} className={navItemClass("/dashboard/quotes")}>
                  <FileText className="mr-3 h-4 w-4 text-primary" />
                  <span className="flex-1 text-left">Devis & Notifications</span>
                  {quoteUnread > 0 && (
                    <span className="ml-auto inline-flex h-5 w-5 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-white animate-pulse">
                      {quoteUnread}
                    </span>
                  )}
                </Button>
              </Link>
              <Link href="/dashboard/rooms" className="block">
                <Button variant={isActive("/dashboard/rooms") ? "secondary" : "ghost"} className={navItemClass("/dashboard/rooms")}>
                  <BedDouble className="mr-3 h-4 w-4 text-primary" />
                  Rooms & Suites
                </Button>
              </Link>
              <Link href="/dashboard/gallery" className="block">
                <Button variant={isActive("/dashboard/gallery") ? "secondary" : "ghost"} className={navItemClass("/dashboard/gallery")}>
                  <Images className="mr-3 h-4 w-4 text-primary" />
                  Galerie photos
                </Button>
              </Link>
            </nav>
          </div>

          {/* RIAD SERVICES */}
          <div>
            <h3 className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider mb-3 px-3">Services & Hospitality</h3>
            <nav className="space-y-1">
              <Link href="/dashboard/dining" className="block">
                <Button variant={isActive("/dashboard/dining") ? "secondary" : "ghost"} className={navItemClass("/dashboard/dining")}>
                  <Utensils className="mr-3 h-4 w-4 text-secondary" />
                  Dining & Restaurant
                </Button>
              </Link>


              <Link href="/dashboard/requests" className="block">
                <Button variant={isActive("/dashboard/requests") ? "secondary" : "ghost"} className={navItemClass("/dashboard/requests")}>
                  <ConciergeBell className="mr-3 h-4 w-4 text-secondary" />
                  Guest Demands
                </Button>
              </Link>
            </nav>
          </div>

          {/* OPERATIONS */}
          <div>
            <h3 className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider mb-3 px-3">Operations</h3>
            <nav className="space-y-1">
              <Link href="/dashboard/housekeeping" className="block">
                <Button variant={isActive("/dashboard/housekeeping") ? "secondary" : "ghost"} className={navItemClass("/dashboard/housekeeping")}>
                  <ClipboardList className="mr-3 h-4 w-4 text-accent-foreground" />
                  Housekeeping & Staff
                </Button>
              </Link>
              <Link href="/dashboard/payment" className="block">
                <Button variant={isActive("/dashboard/payment") ? "secondary" : "ghost"} className={navItemClass("/dashboard/payment")}>
                  <CreditCard className="mr-3 h-4 w-4 text-accent-foreground" />
                  Finances & Receipts
                </Button>
              </Link>
            </nav>
          </div>

          {/* SYSTEM */}
          <div>
            <h3 className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider mb-3 px-3">System</h3>
            <nav className="space-y-1">
              <Link href="/dashboard/settings" className="block">
                <Button variant={isActive("/dashboard/settings") ? "secondary" : "ghost"} className={navItemClass("/dashboard/settings")}>
                  <Settings className="mr-3 h-4 w-4 text-muted-foreground" />
                  Settings
                </Button>
              </Link>
              <Link href="/dashboard/accounts" className="block">
                <Button variant={isActive("/dashboard/accounts") ? "secondary" : "ghost"} className={navItemClass("/dashboard/accounts")}>
                  <Users className="mr-3 h-4 w-4 text-muted-foreground" />
                  Team Accounts
                </Button>
              </Link>
              <Link href="/dashboard/help" className="block">
                <Button variant={isActive("/dashboard/help") ? "secondary" : "ghost"} className={navItemClass("/dashboard/help")}>
                  <HelpCircle className="mr-3 h-4 w-4 text-muted-foreground" />
                  Help & Support
                </Button>
              </Link>
            </nav>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* HEADER */}
        <header className="h-20 border-b border-border/50 bg-card/30 flex items-center justify-between px-8 shrink-0">
          <div className="relative w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search bookings, guests, rooms, excursions..." 
              className="pl-10 bg-background/50 border-border/50 h-10 rounded-full focus-visible:ring-1 focus-visible:ring-primary/50" 
            />
          </div>
          
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3">
              <Avatar className="h-9 w-9 border border-border">
                <AvatarImage src="/images/placeholder-user.jpg" alt="Riad Manager" />
                <AvatarFallback>RM</AvatarFallback>
              </Avatar>
              <div className="flex flex-col">
                <span className="font-medium text-sm leading-none">Riad Manager</span>
                <span className="text-[11px] text-muted-foreground mt-0.5">Ourika Valley</span>
              </div>
            </div>

            <form action={logoutAction}>
              <Button variant="outline" size="sm" type="submit" className="rounded-full text-xs gap-1.5 border-border hover:bg-destructive/10 hover:text-destructive hover:border-destructive/30">
                <LogOut className="h-4 w-4" />
                <span>Disconnect</span>
              </Button>
            </form>
          </div>
        </header>

        {/* DASHBOARD CONTENT */}
        <div className="flex-1 overflow-auto p-8">
          {children}
        </div>
      </main>
    </div>
  )
}
