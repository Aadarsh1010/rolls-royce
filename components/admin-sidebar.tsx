"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"

interface AdminSidebarProps {
  rechargeCount: number
  withdrawalCount: number
}

export function AdminSidebar({ rechargeCount, withdrawalCount }: AdminSidebarProps) {
  const pathname = usePathname()

  const menuItems = [
    { href: "/Adambaba", label: "Dashboard", exact: true },
    { href: "/Adambaba/recharge", label: `Recharge Requests (${rechargeCount})` },
    { href: "/Adambaba/withdrawal", label: `Withdrawal Requests (${withdrawalCount})` },
    { href: "/Adambaba/users", label: "Users" },
    { href: "/Adambaba/esewa-config", label: "eSewa Config" },
    { href: "/Adambaba/treasure", label: "Treasure Chest" },
  ]

  return (
    <div className="w-64 bg-slate-800/50 backdrop-blur-sm border-r border-white/10 min-h-screen">
      <nav className="p-4 space-y-2">
        {menuItems.map((item) => {
          const isActive = item.exact ? pathname === item.href : pathname.startsWith(item.href)

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "block px-4 py-3 rounded-lg text-sm font-medium transition-colors",
                isActive
                  ? "bg-gradient-to-r from-red-600 to-red-700 text-white shadow-lg shadow-red-500/20"
                  : "text-gray-300 hover:bg-slate-700/50 hover:text-white",
              )}
            >
              {item.label}
            </Link>
          )
        })}
      </nav>
    </div>
  )
}
