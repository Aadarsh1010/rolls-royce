"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { useRouter, usePathname } from "next/navigation"
import { AdminHeader } from "@/components/admin-header"
import { AdminSidebar } from "@/components/admin-sidebar"
import { Database } from "@/lib/db"

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [rechargeCount, setRechargeCount] = useState(0)
  const [withdrawalCount, setWithdrawalCount] = useState(0)

  useEffect(() => {
    const adminAuth = localStorage.getItem("adminAuth")
    if (adminAuth === "true") {
      setIsAuthenticated(true)
      loadCounts()
    } else if (pathname !== "/Adambaba/login") {
      router.push("/Adambaba/login")
    }
  }, [router, pathname])

  const loadCounts = () => {
    const recharges = Database.getRechargeRequests().filter((r) => r.status === "pending")
    const withdrawals = Database.getWithdrawalRequests().filter((r) => r.status === "pending")
    setRechargeCount(recharges.length)
    setWithdrawalCount(withdrawals.length)
  }

  if (pathname === "/Adambaba/login") {
    return <>{children}</>
  }

  if (!isAuthenticated) {
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900">
      <AdminHeader />
      <div className="flex">
        <AdminSidebar rechargeCount={rechargeCount} withdrawalCount={withdrawalCount} />
        <main className="flex-1 p-8">{children}</main>
      </div>
    </div>
  )
}
