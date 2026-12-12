"use client"

import React from "react"
import { Card } from "@/components/ui/card"
import { HelpCircle, PhoneCall } from "lucide-react"

export default function HelpPage() {
  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-3xl font-serif font-semibold">Help & Support</h1>
        <p className="text-sm text-muted-foreground mt-1">Documentation, operational guides, and administrator emergency contacts</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="border-border/50 shadow-sm rounded-2xl p-6">
          <HelpCircle className="h-8 w-8 text-primary mb-3" />
          <h3 className="font-serif font-bold text-lg text-foreground">Operational Guide</h3>
          <p className="text-xs text-muted-foreground mt-1">
            Learn how to quickly add bookings, manage room cleaning schedules, and handle guest demands directly from your admin panel.
          </p>
        </Card>

        <Card className="border-border/50 shadow-sm rounded-2xl p-6">
          <PhoneCall className="h-8 w-8 text-secondary mb-3" />
          <h3 className="font-serif font-bold text-lg text-foreground">24/7 Technical Support</h3>
          <p className="text-xs text-muted-foreground mt-1">
            Direct hotline for technical assistance with your Riad Timskrine management system.
          </p>
          <div className="mt-4">
            <span className="text-sm font-semibold text-primary font-mono">+212 6 00 00 00 00</span>
          </div>
        </Card>
      </div>
    </div>
  )
}
