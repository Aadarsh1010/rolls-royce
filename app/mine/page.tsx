"use client"

import { useState, useEffect } from "react"
import { AuthGuard } from "@/components/auth-guard"
import { getCurrentUser, logout } from "@/lib/auth"
import { Database } from "@/lib/db"
import type { User, Transaction } from "@/lib/types"
import { BottomNav } from "@/components/bottom-nav"
import { useRouter } from "next/navigation"
import Image from "next/image"

export default function MinePage() {
  return (
    <AuthGuard>
      <MineContent />
    </AuthGuard>
  )
}

function MineContent() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [activeTab, setActiveTab] = useState<"balance" | "recharge" | "withdrawal">("balance")
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [canClaimDaily, setCanClaimDaily] = useState(false)

  useEffect(() => {
    const currentUser = getCurrentUser()
    if (currentUser) {
      Database.processTimedEarnings()
      const updatedUser = Database.getUserById(currentUser.id)
      if (updatedUser) {
        setUser(updatedUser)
        setTransactions(Database.getTransactions(updatedUser.id))
        setCanClaimDaily(Database.canClaimDailySignIn(updatedUser.id))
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
          setTransactions(Database.getTransactions(updatedUser.id))
          setCanClaimDaily(Database.canClaimDailySignIn(updatedUser.id))
        }
      }
    }, 10000)

    return () => clearInterval(interval)
  }, [])

  const handleDailySignIn = () => {
    if (!user) return

    const success = Database.claimDailySignIn(user.id)
    if (success) {
      const updatedUser = Database.getUserById(user.id)
      if (updatedUser) {
        setUser(updatedUser)
        setTransactions(Database.getTransactions(user.id))
        setCanClaimDaily(false)
        alert("बधाई छ! तपाईंले Rs 5 दैनिक साइन-इन बोनस प्राप्त गर्नुभयो!")
      }
    } else {
      alert("तपाईंले आज पहिले नै दैनिक साइन-इन बोनस प्राप्त गर्नुभएको छ। कृपया भोलि फेरि प्रयास गर्नुहोस्।")
    }
  }

  const handleLogout = () => {
    if (confirm("के तपाईं लगआउट गर्न चाहनुहुन्छ?")) {
      // Clear all user-related state immediately
      setUser(null)
      setTransactions([])
      setCanClaimDaily(false)
      setActiveTab("balance")
      
      // Perform logout immediately
      logout()
      
      // Redirect to login page immediately without delay
      router.push("/auth/login")
    }
  }

  const getFilteredTransactions = () => {
    if (activeTab === "balance") {
      return transactions
    } else if (activeTab === "recharge") {
      return transactions.filter((t) => t.type === "recharge")
    } else {
      return transactions.filter((t) => t.type === "withdrawal")
    }
  }

  const getTransactionColor = (transaction: Transaction) => {
    if (transaction.amount > 0) {
      return "text-green-400"
    } else {
      return "text-red-400"
    }
  }

  const getTransactionSign = (transaction: Transaction) => {
    if (transaction.amount > 0) {
      return "+"
    } else {
      return ""
    }
  }

  if (!user) return null

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 pb-20">
      <div className="max-w-7xl mx-auto">
        <div className="relative z-10 bg-slate-900/95 backdrop-blur-sm px-4 md:px-6 py-3 md:py-4 border-b border-white/10">
          <p className="text-gray-300 text-xs md:text-sm font-medium">ID: {user.phone}</p>
        </div>

        <div className="relative h-48 md:h-64 lg:h-80 bg-gradient-to-br from-slate-700 to-slate-800">
          <Image
            src="/rolls-royce-luxury-car-showroom-elegant-premium-in.jpg"
            alt="Luxury Car"
            fill
            className="object-cover opacity-60"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900 to-transparent" />
        </div>

        <div className="px-4 md:px-6 -mt-8 mb-6 relative z-0">
          <div className="bg-gradient-to-br from-blue-900/60 to-blue-800/60 backdrop-blur-sm rounded-2xl p-4 md:p-6 lg:p-8 border border-blue-500/30">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 sm:gap-0">
              <div className="flex-1 w-full sm:w-auto">
                <p className="text-blue-200 text-xs md:text-sm mb-1">उपलब्ध ब्यालेन्स</p>
                <p className="text-white text-xl md:text-2xl lg:text-3xl font-bold">Rs {user.balance.toFixed(2)}</p>
              </div>
              <div className="flex-1 w-full sm:w-auto sm:text-right">
                <p className="text-blue-200 text-xs md:text-sm mb-1">निकासी सक्ने ब्यालेन्स</p>
                <p className="text-white text-xl md:text-2xl lg:text-3xl font-bold">
                  Rs {user.withdrawableBalance.toFixed(2)}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="px-4 md:px-6 mb-6">
          <h2 className="text-white text-base md:text-lg lg:text-xl font-bold mb-4">मेरो सेवाहरू</h2>
          <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2 md:gap-3 lg:gap-4">
            <button
              onClick={handleDailySignIn}
              disabled={!canClaimDaily}
              className={`flex flex-col items-center gap-1 md:gap-2 p-3 md:p-4 rounded-xl border transition-colors ${
                canClaimDaily
                  ? "bg-gradient-to-br from-green-600/30 to-green-500/30 border-green-400/50 hover:from-green-600/40 hover:to-green-500/40"
                  : "bg-slate-800/30 border-white/10 opacity-50 cursor-not-allowed"
              }`}
            >
              <div
                className={`w-10 h-10 md:w-12 md:h-12 rounded-lg flex items-center justify-center text-xl md:text-2xl ${
                  canClaimDaily ? "bg-green-500/30" : "bg-gray-500/20"
                }`}
              >
                🎁
              </div>
              <span className="text-white text-[10px] md:text-xs text-center leading-tight">दैनिक साइन-इन</span>
              {canClaimDaily && <span className="text-green-400 text-[9px] md:text-[10px] font-bold">+Rs 5</span>}
            </button>

            <button
              onClick={() => router.push("/mine/balance-details")}
              className="flex flex-col items-center gap-1 md:gap-2 p-3 md:p-4 bg-slate-800/50 rounded-xl border border-white/10 hover:bg-slate-700/50 transition-colors"
            >
              <div className="w-10 h-10 md:w-12 md:h-12 bg-blue-500/20 rounded-lg flex items-center justify-center text-xl md:text-2xl">
                📋
              </div>
              <span className="text-white text-[10px] md:text-xs text-center leading-tight">ब्यालेन्स विवरण</span>
            </button>

            <button
              onClick={() => router.push("/mine/recharge-record")}
              className="flex flex-col items-center gap-1 md:gap-2 p-3 md:p-4 bg-slate-800/50 rounded-xl border border-white/10 hover:bg-slate-700/50 transition-colors"
            >
              <div className="w-10 h-10 md:w-12 md:h-12 bg-green-500/20 rounded-lg flex items-center justify-center text-xl md:text-2xl">
                📝
              </div>
              <span className="text-white text-[10px] md:text-xs text-center leading-tight">रिचार्ज रेकर्ड</span>
            </button>

            <button
              onClick={() => router.push("/mine/withdrawal-record")}
              className="flex flex-col items-center gap-1 md:gap-2 p-3 md:p-4 bg-slate-800/50 rounded-xl border border-white/10 hover:bg-slate-700/50 transition-colors"
            >
              <div className="w-10 h-10 md:w-12 md:h-12 bg-red-500/20 rounded-lg flex items-center justify-center text-xl md:text-2xl">
                📄
              </div>
              <span className="text-white text-[10px] md:text-xs text-center leading-tight">निकासी रेकर्ड</span>
            </button>

            <button
              onClick={() => router.push("/mine/bank-details")}
              className="flex flex-col items-center gap-1 md:gap-2 p-3 md:p-4 bg-slate-800/50 rounded-xl border border-white/10 hover:bg-slate-700/50 transition-colors"
            >
              <div className="w-10 h-10 md:w-12 md:h-12 bg-yellow-500/20 rounded-lg flex items-center justify-center text-xl md:text-2xl">
                🏦
              </div>
              <span className="text-white text-[10px] md:text-xs text-center leading-tight">
                बैंक जानकारी परिवर्तन गर्नुहोस
              </span>
            </button>

            <button
              onClick={() => router.push("/mine/password-change")}
              className="flex flex-col items-center gap-1 md:gap-2 p-3 md:p-4 bg-slate-800/50 rounded-xl border border-white/10 hover:bg-slate-700/50 transition-colors"
            >
              <div className="w-10 h-10 md:w-12 md:h-12 bg-purple-500/20 rounded-lg flex items-center justify-center text-xl md:text-2xl">
                💳
              </div>
              <span className="text-white text-[10px] md:text-xs text-center leading-tight">पासवर्ड परिवर्तन गर्नुहोस</span>
            </button>

            <button
              onClick={() => router.push("/share")}
              className="flex flex-col items-center gap-1 md:gap-2 p-3 md:p-4 bg-slate-800/50 rounded-xl border border-white/10 hover:bg-slate-700/50 transition-colors"
            >
              <div className="w-10 h-10 md:w-12 md:h-12 bg-pink-500/20 rounded-lg flex items-center justify-center text-xl md:text-2xl">
                👥
              </div>
              <span className="text-white text-[10px] md:text-xs text-center leading-tight">मेरो टोली</span>
            </button>

            <button
              onClick={() => alert("हामी बारेमा")}
              className="flex flex-col items-center gap-1 md:gap-2 p-3 md:p-4 bg-slate-800/50 rounded-xl border border-white/10 hover:bg-slate-700/50 transition-colors"
            >
              <div className="w-10 h-10 md:w-12 md:h-12 bg-gray-500/20 rounded-lg flex items-center justify-center text-xl md:text-2xl">
                ℹ️
              </div>
              <span className="text-white text-[10px] md:text-xs text-center leading-tight">हामी बारेमा</span>
            </button>

            <button
              onClick={() => alert("डाउनलोड गर्नुहोस")}
              className="flex flex-col items-center gap-1 md:gap-2 p-3 md:p-4 bg-slate-800/50 rounded-xl border border-white/10 hover:bg-slate-700/50 transition-colors"
            >
              <div className="w-10 h-10 md:w-12 md:h-12 bg-teal-500/20 rounded-lg flex items-center justify-center text-xl md:text-2xl">
                ⬇️
              </div>
              <span className="text-white text-[10px] md:text-xs text-center leading-tight">डाउनलोड गर्नुहोस</span>
            </button>

            <button
              onClick={handleLogout}
              className="flex flex-col items-center gap-1 md:gap-2 p-3 md:p-4 bg-slate-800/50 rounded-xl border border-white/10 hover:bg-slate-700/50 transition-colors"
            >
              <div className="w-10 h-10 md:w-12 md:h-12 bg-red-500/20 rounded-lg flex items-center justify-center text-xl md:text-2xl">
                🚪
              </div>
              <span className="text-white text-[10px] md:text-xs text-center leading-tight">लगआउट गर्नुहोस</span>
            </button>
          </div>
        </div>
      </div>

      <BottomNav active="mine" />
    </div>
  )
}