"use client"

import { useState, useEffect } from "react"
import { AuthGuard } from "@/components/auth-guard"
import { getCurrentUser } from "@/lib/auth"
import { Database } from "@/lib/db"
import type { User, UserInvestment, InvestmentPlan } from "@/lib/types"
import { BottomNav } from "@/components/bottom-nav"
import { Button } from "@/components/ui/button"
import Image from "next/image"
import { CountdownTimer } from "@/components/countdown-timer"

export default function IncomePage() {
  return (
    <AuthGuard>
      <IncomeContent />
    </AuthGuard>
  )
}

function IncomeContent() {
  const [user, setUser] = useState<User | null>(null)
  const [investments, setInvestments] = useState<UserInvestment[]>([])
  const [plans, setPlans] = useState<InvestmentPlan[]>([])

  const refreshData = () => {
    const currentUser = getCurrentUser()
    if (currentUser) {
      Database.processTimedEarnings()
      const updatedUser = Database.getUserById(currentUser.id)
      if (updatedUser) {
        setUser(updatedUser)
        setInvestments(Database.getUserInvestments(updatedUser.id))
        setPlans(Database.getPlans())
      }
    }
  }

  useEffect(() => {
    refreshData()

    const interval = setInterval(() => {
      Database.processTimedEarnings()
      const currentUser = getCurrentUser()
      if (currentUser) {
        const updatedUser = Database.getUserById(currentUser.id)
        if (updatedUser) {
          setUser(updatedUser)
          setInvestments(Database.getUserInvestments(updatedUser.id))
        }
      }
    }, 10000)

    return () => clearInterval(interval)
  }, [])

  const getInvestmentStatus = (investment: UserInvestment) => {
    const now = new Date()
    const expiry = new Date(investment.expiryDate)
    const daysRemaining = Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))

    if (daysRemaining <= 0 || investment.status === "completed") {
      return { status: "समाप्त", color: "text-red-400" }
    } else if (daysRemaining <= 7) {
      return { status: `${daysRemaining} दिन बाँकी`, color: "text-yellow-400" }
    } else {
      return { status: `${daysRemaining} दिन बाँकी`, color: "text-green-400" }
    }
  }

  const getTotalDailyProfit = () => {
    let total = 0
    investments.forEach((investment) => {
      if (investment.status === "active") {
        const plan = plans.find((p) => p.id === investment.planId)
        if (plan) {
          total += plan.dailyProfit
        }
      }
    })
    return total
  }

  const getTotalEarnings = () => {
    return investments.reduce((sum, inv) => sum + inv.totalEarned, 0)
  }

  if (!user) return null

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 pb-20">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-slate-800/50 backdrop-blur-sm border-b border-white/10 p-4 md:p-6">
          <div className="flex items-center justify-between">
            <h1 className="text-white text-lg md:text-xl lg:text-2xl font-bold">आम्दानी</h1>
            <Button
              onClick={refreshData}
              variant="ghost"
              className="text-yellow-500 hover:text-yellow-400 text-sm md:text-base"
            >
              रिफ्रेश गर्नुहोस्
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="p-4 md:p-6 grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-4">
          <div className="bg-gradient-to-br from-slate-800/80 to-slate-700/80 backdrop-blur-sm rounded-2xl p-4 md:p-6 border border-white/10">
            <p className="text-gray-400 text-xs md:text-sm mb-2">कुल कमाई</p>
            <p className="text-white text-2xl md:text-3xl lg:text-4xl font-bold">Rs {getTotalEarnings().toFixed(2)}</p>
          </div>

          <div className="bg-gradient-to-br from-green-900/40 to-green-800/40 backdrop-blur-sm rounded-2xl p-4 md:p-6 border border-green-500/20">
            <p className="text-green-200 text-xs md:text-sm mb-2">दैनिक नाफा</p>
            <p className="text-white text-2xl md:text-3xl lg:text-4xl font-bold">
              Rs {getTotalDailyProfit().toFixed(2)}
            </p>
            <p className="text-green-300 text-[10px] md:text-xs mt-1">प्रत्येक 24 घण्टामा स्वचालित रूपमा थपिन्छ</p>
          </div>

          <div className="bg-gradient-to-br from-blue-900/40 to-blue-800/40 backdrop-blur-sm rounded-2xl p-4 md:p-6 border border-blue-500/20">
            <p className="text-blue-200 text-xs md:text-sm mb-2">हालको ब्यालेन्स</p>
            <p className="text-white text-2xl md:text-3xl lg:text-4xl font-bold">Rs {user.balance.toFixed(2)}</p>
          </div>
        </div>

        {/* Active Investments */}
        <div className="px-4 md:px-6">
          <h2 className="text-white text-base md:text-lg lg:text-xl font-bold mb-4">सक्रिय लगानीहरू</h2>

          {investments.length === 0 ? (
            <div className="text-center py-12 md:py-16">
              <p className="text-gray-400 text-base md:text-lg mb-2">अझ डेटा छैन</p>
              <p className="text-gray-500 text-xs md:text-sm">कुनै सक्रिय लगानी छैन</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5 lg:gap-6">
              {investments.map((investment) => {
                const plan = plans.find((p) => p.id === investment.planId)
                if (!plan) return null

                const status = getInvestmentStatus(investment)
                const purchaseDate = new Date(investment.purchaseDate)
                const expiryDate = new Date(investment.expiryDate)

                return (
                  <div
                    key={investment.id}
                    className="bg-slate-800/50 backdrop-blur-sm rounded-2xl overflow-hidden border border-white/10"
                  >
                    {/* Plan Image */}
                    <div className="relative h-36 md:h-40 lg:h-48 bg-gradient-to-br from-slate-700 to-slate-800">
                      <Image
                        src={plan.image || "/placeholder.svg"}
                        alt={plan.name}
                        fill
                        className="object-cover opacity-60"
                      />
                      <div className="absolute top-2 md:top-3 right-2 md:right-3 bg-yellow-500 text-slate-900 px-2 md:px-3 py-1 rounded-full text-[10px] md:text-xs font-bold">
                        {plan.nameNepali}
                      </div>
                      <div
                        className={`absolute top-2 md:top-3 left-2 md:left-3 px-2 md:px-3 py-1 rounded-full text-[10px] md:text-xs font-bold ${
                          investment.status === "active" ? "bg-green-500 text-white" : "bg-red-500 text-white"
                        }`}
                      >
                        {investment.status === "active" ? "सक्रिय" : "समाप्त"}
                      </div>
                    </div>

                    {/* Investment Details */}
                    <div className="p-3 md:p-4 space-y-2 md:space-y-3">
                      <div className="flex justify-between items-center text-xs md:text-sm">
                        <span className="text-gray-400">दैनिक नाफा:</span>
                        <span className="text-green-400 font-bold">Rs {plan.dailyProfit.toFixed(2)}</span>
                      </div>

                      <div className="flex justify-between items-center text-xs md:text-sm">
                        <span className="text-gray-400">कुल कमाई:</span>
                        <span className="text-yellow-400 font-bold">Rs {investment.totalEarned.toFixed(2)}</span>
                      </div>

                      <div className="flex justify-between items-center text-xs md:text-sm">
                        <span className="text-gray-400">स्थिति:</span>
                        <span className={`font-semibold ${status.color}`}>{status.status}</span>
                      </div>

                      <div className="flex justify-between items-center text-xs md:text-sm">
                        <span className="text-gray-400">खरिद मिति:</span>
                        <span className="text-white">{purchaseDate.toLocaleDateString("ne-NP")}</span>
                      </div>

                      <div className="flex justify-between items-center text-xs md:text-sm">
                        <span className="text-gray-400">समाप्ति मिति:</span>
                        <span className="text-white">{expiryDate.toLocaleDateString("ne-NP")}</span>
                      </div>

                      {investment.status === "active" && (
                        <CountdownTimer targetTime={investment.nextEarningTime} onComplete={refreshData} />
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Navigation */}
      <BottomNav active="income" />
    </div>
  )
}
