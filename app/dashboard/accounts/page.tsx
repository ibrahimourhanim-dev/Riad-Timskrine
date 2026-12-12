"use client"

import React, { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Plus } from "lucide-react"

const initialStaff = [
  { id: 1, name: "Ibrahim Manager", email: "admin@riadtimskrine.com", role: "General Manager", status: "Active" },
  { id: 2, name: "Fatima Spa", email: "fatima@riadtimskrine.com", role: "Hammam Manager", status: "Active" },
  { id: 3, name: "Aicha Housekeeping", email: "aicha@riadtimskrine.com", role: "Head of Housekeeping", status: "Active" }
]

export default function AccountsPage() {
  const [staffList, setStaffList] = useState(initialStaff)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-serif font-semibold">Team Accounts & Permissions</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage admin access, receptionist, kitchen, and housekeeping staff accounts</p>
        </div>
        <Button className="bg-primary hover:bg-primary/90 text-primary-foreground text-sm">
          <Plus className="mr-2 h-4 w-4" /> Add Team Member
        </Button>
      </div>

      <Card className="border-border/50 shadow-sm rounded-2xl overflow-hidden">
        <CardHeader className="border-b border-border/40 bg-card/40">
          <CardTitle className="text-base font-semibold">Authorized Riad Staff</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-muted-foreground uppercase bg-muted/40 border-b border-border/40">
              <tr>
                <th className="px-6 py-3.5">Name</th>
                <th className="px-6 py-3.5">Email</th>
                <th className="px-6 py-3.5">Role</th>
                <th className="px-6 py-3.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {staffList.map((member) => (
                <tr key={member.id} className="hover:bg-muted/30">
                  <td className="px-6 py-4 font-semibold text-foreground">{member.name}</td>
                  <td className="px-6 py-4 text-muted-foreground font-mono text-xs">{member.email}</td>
                  <td className="px-6 py-4 font-medium text-foreground">{member.role}</td>
                  <td className="px-6 py-4">
                    <Badge className="bg-emerald-600 text-white">{member.status}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  )
}
