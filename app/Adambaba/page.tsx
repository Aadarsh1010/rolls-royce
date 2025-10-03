"use client"

import { useState, useEffect } from "react"
import { Database } from "@/lib/db"

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    pendingRecharges: 0,
    pendingWithdrawals: 0,
    totalInvestments: 0,
  })

  useEffect(() => {
    loadStats()
  }, [])

  const loadStats = () => {
    const users = Database.getAllUsers()
    const recharges = Database.getRechargeRequests().filter((r) => r.status === "pending")
    const withdrawals = Database.getWithdrawalRequests().filter((r) => r.status === "pending")
    const investments = Database.getAllInvestments()

    setStats({
      totalUsers: users.length,
      pendingRecharges: recharges.length,
      pendingWithdrawals: withdrawals.length,
      totalInvestments: investments.length,
    })
  }

  return (
    <div>
      <h2 className="text-3xl font-bold text-white mb-8">Dashboard</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl p-6 text-white shadow-lg shadow-blue-500/20 border border-blue-500/20">
          <h3 className="text-lg font-semibold mb-2 text-blue-100">Total Users</h3>
          <p className="text-4xl font-bold">{stats.totalUsers}</p>
        </div>

        <div className="bg-gradient-to-br from-yellow-600 to-yellow-700 rounded-2xl p-6 text-white shadow-lg shadow-yellow-500/20 border border-yellow-500/20">
          <h3 className="text-lg font-semibold mb-2 text-yellow-100">Pending Recharges</h3>
          <p className="text-4xl font-bold">{stats.pendingRecharges}</p>
        </div>

        <div className="bg-gradient-to-br from-red-600 to-red-700 rounded-2xl p-6 text-white shadow-lg shadow-red-500/20 border border-red-500/20">
          <h3 className="text-lg font-semibold mb-2 text-red-100">Pending Withdrawals</h3>
          <p className="text-4xl font-bold">{stats.pendingWithdrawals}</p>
        </div>

        <div className="bg-gradient-to-br from-green-600 to-green-700 rounded-2xl p-6 text-white shadow-lg shadow-green-500/20 border border-green-500/20">
          <h3 className="text-lg font-semibold mb-2 text-green-100">Total Investments</h3>
          <p className="text-4xl font-bold">{stats.totalInvestments}</p>
        </div>
      </div>
    </div>
  )
}
