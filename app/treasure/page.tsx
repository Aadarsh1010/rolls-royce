"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { Database } from "@/lib/db"
import { getCurrentUser } from "@/lib/auth"
import type { TreasureCode, TreasureRedemption } from "@/lib/types"

export default function TreasurePage() {
  const router = useRouter()
  const [code, setCode] = useState("")
  const [activeCode, setActiveCode] = useState<TreasureCode | null>(null)
  const [recentWinners, setRecentWinners] = useState<TreasureRedemption[]>([])
  const [message, setMessage] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [timeRemaining, setTimeRemaining] = useState("")

  useEffect(() => {
    const user = getCurrentUser()
    if (!user) {
      router.push("/auth/login")
      return
    }

    loadData()
    const interval = setInterval(loadData, 1000)
    return () => clearInterval(interval)
  }, [router])

  const loadData = () => {
    const active = Database.getActiveTreasureCode()
    const winners = Database.getRecentRedemptions(10)
    setActiveCode(active)
    setRecentWinners(winners)
    updateCountdown(active)
  }

  const updateCountdown = (code: TreasureCode | null) => {
    if (!code) {
      setTimeRemaining("")
      return
    }

    const now = new Date()
    const expires = new Date(code.expiresAt)
    const diff = expires.getTime() - now.getTime()

    if (diff <= 0) {
      setTimeRemaining("समाप्त भयो")
      return
    }

    const hours = Math.floor(diff / (1000 * 60 * 60))
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
    const seconds = Math.floor((diff % (1000 * 60)) / 1000)

    setTimeRemaining(
      `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`,
    )
  }

  const handleRedeem = () => {
    const user = getCurrentUser()
    if (!user) return

    if (!code.trim()) {
      setMessage("कृपया कोड प्रविष्ट गर्नुहोस्")
      return
    }

    if (!activeCode) {
      setMessage("कुनै सक्रिय कोड उपलब्ध छैन")
      return
    }

    if (code.toUpperCase() !== activeCode.code) {
      setMessage("अवैध कोड")
      return
    }

    if (new Date(activeCode.expiresAt) < new Date()) {
      setMessage("कोड समाप्त भएको छ")
      return
    }

    setIsLoading(true)

    const result = Database.redeemTreasureCode(user.id, activeCode.id, user.phone)

    if (result.success && result.amount) {
      setMessage(`बधाई छ! तपाईंले Rs ${result.amount} जित्नुभयो!`)
      setCode("")
      loadData()
    } else {
      setMessage("तपाईंले यो कोड पहिले नै प्रयोग गर्नुभएको छ")
    }

    setIsLoading(false)
  }

  const maskPhone = (phone: string) => {
    if (phone.length < 7) return phone
    return phone.substring(0, 3) + "****" + phone.substring(phone.length - 3)
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 pb-20">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="bg-slate-900/50 backdrop-blur-sm border-b border-white/10 p-4 md:p-6">
          <div className="flex items-center gap-3">
            <button onClick={() => router.back()} className="text-white">
              <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <h1 className="text-lg md:text-xl lg:text-2xl font-bold text-white">खजाना पेटी</h1>
          </div>
        </div>

        {/* Main Content */}
        <div className="p-4 md:p-6 space-y-4 md:space-y-6">
          {/* Main Card */}
          <Card className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 border-white/10 overflow-hidden">
            <div className="relative p-4 md:p-6 lg:p-8">
              {/* Rolls Royce Branding */}
              <div className="text-center mb-6 md:mb-8">
                <div className="text-2xl md:text-3xl lg:text-4xl font-light text-white tracking-[0.3em] mb-1">
                  ROLLS-ROYCE
                </div>
                <div className="text-xs md:text-sm text-gray-400 tracking-[0.2em]">MOTOR CARS</div>
              </div>

              {/* Code Input Section */}
              <div className="space-y-4 md:space-y-5">
                <p className="text-center text-gray-300 text-xs md:text-sm">खजानाको चेस्ट कोड प्रविष्ट गर्नुहोस्</p>

                <Input
                  type="text"
                  value={code}
                  onChange={(e) => {
                    setCode(e.target.value.toUpperCase())
                    setMessage("")
                  }}
                  placeholder="कोड यहाँ राख्नुहोस्"
                  className="bg-white text-slate-900 text-center text-base md:text-lg font-mono tracking-wider h-11 md:h-12"
                  maxLength={10}
                />

                {activeCode && timeRemaining && (
                  <div className="text-center">
                    <p className="text-[10px] md:text-xs text-gray-400 mb-1">समय बाँकी</p>
                    <div className="text-2xl md:text-3xl lg:text-4xl font-bold text-yellow-400 font-mono tracking-wider">
                      {timeRemaining}
                    </div>
                  </div>
                )}

                <Button
                  onClick={handleRedeem}
                  disabled={isLoading || !activeCode || timeRemaining === "समाप्त भयो"}
                  className="w-full bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-slate-900 font-bold h-11 md:h-12 text-sm md:text-base disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? "प्रशोधन गर्दै..." : "खजानाको बाकस प्राप्त गर्नुहोस्"}
                </Button>

                {message && (
                  <div
                    className={`text-center text-xs md:text-sm font-semibold ${
                      message.includes("बधाई") ? "text-green-400" : "text-red-400"
                    }`}
                  >
                    {message}
                  </div>
                )}
              </div>
            </div>
          </Card>

          {/* Recent Winners */}
          <Card className="bg-slate-800/50 border-white/10 p-4 md:p-5">
            <h2 className="text-white font-semibold mb-3 text-center text-sm md:text-base">हालैका विजेताहरू</h2>
            <div className="space-y-2 max-h-64 md:max-h-80 overflow-y-auto">
              {recentWinners.length === 0 ? (
                <p className="text-gray-400 text-center text-xs md:text-sm py-4">अझै कुनै विजेता छैन</p>
              ) : (
                recentWinners.map((winner) => (
                  <div
                    key={winner.id}
                    className="flex items-center justify-between p-2 md:p-3 bg-slate-900/50 rounded-lg"
                  >
                    <span className="text-gray-300 font-mono text-xs md:text-sm">{maskPhone(winner.userPhone)}</span>
                    <span className="text-yellow-400 font-semibold text-xs md:text-sm">Rs {winner.amount}</span>
                  </div>
                ))
              )}
            </div>
          </Card>

          {/* Info Card */}
          <Card className="bg-gradient-to-br from-blue-900/20 to-purple-900/20 border-blue-500/30 p-4 md:p-5">
            <h3 className="text-white font-semibold mb-2 md:mb-3 text-sm md:text-base">कसरी खेल्ने?</h3>
            <ul className="text-gray-300 text-xs md:text-sm space-y-1 md:space-y-2">
              <li>• Admin ले कोड सेयर गर्दा तुरुन्त प्रविष्ट गर्नुहोस्</li>
              <li>• कोड समाप्त हुनु अघि प्रविष्ट गर्नुहोस् (काउन्टडाउन हेर्नुहोस्)</li>
              <li>• सही कोड प्रविष्ट गरेपछि Rs 5-15 (अनियमित) पाउनुहुन्छ</li>
              <li>• प्रत्येक कोड एक पटक मात्र प्रयोग गर्न सकिन्छ</li>
              <li>• सबै प्रयोगकर्ताहरूको लागि एउटै कोड</li>
            </ul>
          </Card>
        </div>
      </div>
    </div>
  )
}
