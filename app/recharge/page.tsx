"use client"

import { useState, useEffect } from "react"
import { AuthGuard } from "@/components/auth-guard"
import { getCurrentUser } from "@/lib/auth"
import { Database } from "@/lib/db"
import type { User } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useRouter } from "next/navigation"

export default function RechargePage() {
  return (
    <AuthGuard>
      <RechargeContent />
    </AuthGuard>
  )
}

function RechargeContent() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [amount, setAmount] = useState("")
  const [error, setError] = useState("")

  useEffect(() => {
    const currentUser = getCurrentUser()
    if (currentUser) {
      // Process timed earnings to ensure balance is up to date
      Database.processTimedEarnings()
      
      const updatedUser = Database.getUserById(currentUser.id)
      if (updatedUser) {
        setUser(updatedUser)
      }
    }

    // Set up interval to refresh data like dashboard does
    const interval = setInterval(() => {
      Database.processTimedEarnings()
      const currentUser = getCurrentUser()
      if (currentUser) {
        const updatedUser = Database.getUserById(currentUser.id)
        if (updatedUser) {
          setUser(updatedUser)
        }
      }
    }, 10000)

    return () => clearInterval(interval)
  }, [])

  const handleContinue = () => {
    setError("")

    const rechargeAmount = Number.parseFloat(amount)
    if (!amount || isNaN(rechargeAmount) || rechargeAmount <= 0) {
      setError("कृपया मान्य रकम प्रविष्ट गर्नुहोस्")
      return
    }

    if (rechargeAmount < 300) {
      setError("न्यूनतम रिचार्ज रकम Rs 300 हो")
      return
    }

    // Navigate to payment confirmation page
    router.push(`/recharge/confirm?amount=${rechargeAmount}`)
  }

  if (!user) return null

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <div className="bg-slate-800/50 backdrop-blur-sm border-b border-white/10 p-4">
        <div className="flex items-center gap-3">
          <button onClick={() => router.back()} className="text-white">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h1 className="text-white text-xl font-bold">रिचार्ज</h1>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 space-y-6">
        {/* Current Balance */}
        <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-6 border border-white/10">
          <p className="text-gray-400 text-sm mb-2">हालको ब्यालेन्स</p>
          <p className="text-white text-3xl font-bold">Rs {user.balance.toFixed(2)}</p>
        </div>

        {/* Amount Input */}
        <div className="space-y-4">
          <div>
            <label className="text-white text-sm font-semibold mb-2 block">रिचार्ज रकम</label>
            <Input
              type="number"
              placeholder="रकम प्रविष्ट गर्नुहोस्"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="h-14 bg-slate-800/50 border-white/20 text-white text-lg"
            />
          </div>

          {/* Quick Amount Buttons */}
          <div className="grid grid-cols-3 gap-3">
            {[500, 1000, 2000, 5000, 10000, 20000].map((quickAmount) => (
              <Button
                key={quickAmount}
                onClick={() => setAmount(quickAmount.toString())}
                variant="outline"
                className="h-12 border-white/20 bg-white/10 text-slate-900 hover:bg-white/20 hover:text-slate-900 font-semibold"
              >
                Rs {quickAmount}
              </Button>
            ))}
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-500/20 border border-red-500 text-red-200 px-4 py-3 rounded-xl text-sm">{error}</div>
          )}

          {/* Info */}
          <div className="bg-blue-900/30 backdrop-blur-sm rounded-xl p-4 border border-blue-500/20">
            <h3 className="text-blue-200 font-semibold mb-2">महत्वपूर्ण जानकारी</h3>
            <ul className="text-blue-100 text-sm space-y-1">
              <li>• न्यूनतम रिचार्ज: Rs 300</li>
              <li>• भुक्तानी विधि: eSewa</li>
              <li>• प्रशोधन समय: 1 - 3 घण्टा</li>
              <li>• रेफरल बोनस: पहिलो रिचार्जमा 25%</li>
            </ul>
          </div>

          {/* Continue Button */}
          <Button
            onClick={handleContinue}
            className="w-full h-14 bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-slate-900 font-bold text-lg rounded-xl"
          >
            जारी राख्नुहोस्
          </Button>
        </div>
      </div>
    </div>
  )
}