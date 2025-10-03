"use client"

import { useState, useEffect } from "react"
import { AuthGuard } from "@/components/auth-guard"
import { getCurrentUser } from "@/lib/auth"
import { Database } from "@/lib/db"
import type { User, Transaction } from "@/lib/types"
import { useRouter } from "next/navigation"

export default function BalanceDetailsPage() {
  return (
    <AuthGuard>
      <BalanceDetailsContent />
    </AuthGuard>
  )
}

function BalanceDetailsContent() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [activeTab, setActiveTab] = useState<"mine" | "subordinate">("mine")
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [pendingRecharge, setPendingRecharge] = useState(0)

  useEffect(() => {
    const currentUser = getCurrentUser()
    if (currentUser) {
      // Process timed earnings to ensure balance is up to date
      Database.processTimedEarnings()
      
      const updatedUser = Database.getUserById(currentUser.id)
      if (updatedUser) {
        setUser(updatedUser)
        setTransactions(Database.getTransactions(updatedUser.id))
        // Get pending recharge amount
        setPendingRecharge(Database.getPendingRechargeAmount(updatedUser.id))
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
          // Update pending recharge amount
          setPendingRecharge(Database.getPendingRechargeAmount(updatedUser.id))
        }
      }
    }, 10000)

    return () => clearInterval(interval)
  }, [])

  const getTransactionColor = (transaction: Transaction) => {
    return transaction.amount > 0 ? "text-green-400" : "text-red-400"
  }

  const getTransactionSign = (transaction: Transaction) => {
    return transaction.amount > 0 ? "+" : ""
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
          <h1 className="text-white text-xl font-bold">ब्यालेन्स विवरण</h1>
        </div>
      </div>

      {/* Balance Summary */}
      <div className="p-4">
        <div className="bg-gradient-to-br from-blue-900/40 to-blue-800/40 backdrop-blur-sm rounded-2xl p-4 border border-blue-500/20">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-blue-200 text-sm mb-1">कुल ब्यालेन्स</p>
              <p className="text-white text-2xl font-bold">Rs {user.balance.toFixed(2)}</p>
            </div>
            {pendingRecharge > 0 && (
              <div className="text-right">
                <p className="text-yellow-400 text-sm">पेन्डिङ रिचार्ज</p>
                <p className="text-yellow-400 font-bold">Rs {pendingRecharge.toFixed(2)}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-white/10">
        <button
          onClick={() => setActiveTab("mine")}
          className={`flex-1 py-4 text-center font-semibold transition-colors ${
            activeTab === "mine" ? "text-yellow-500 border-b-2 border-yellow-500" : "text-gray-400 hover:text-white"
          }`}
        >
          मेरो आप
        </button>
        <button
          onClick={() => setActiveTab("subordinate")}
          className={`flex-1 py-4 text-center font-semibold transition-colors ${
            activeTab === "subordinate"
              ? "text-yellow-500 border-b-2 border-yellow-500"
              : "text-gray-400 hover:text-white"
          }`}
        >
          आधीन
        </button>
      </div>

      {/* Transactions List */}
      <div className="p-4">
        {transactions.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-gray-400 text-lg mb-2">अझ डेटा छैन</p>
          </div>
        ) : (
          <div className="space-y-3">
            {transactions.map((transaction) => (
              <div
                key={transaction.id}
                className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-4 border border-white/10"
              >
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <p className="text-white font-semibold">{transaction.description}</p>
                    <p className="text-gray-400 text-xs">{new Date(transaction.createdAt).toLocaleString("ne-NP")}</p>
                    {transaction.type === "recharge" && transaction.status === "pending" && (
                      <p className="text-yellow-400 text-xs mt-1">पेन्डिङ - प्रशासकको स्वीकृति पर्खनुहोस्</p>
                    )}
                  </div>
                  <div className="text-right">
                    <p className={`font-bold text-lg ${getTransactionColor(transaction)}`}>
                      {getTransactionSign(transaction)}Rs {Math.abs(transaction.amount).toFixed(2)}
                    </p>
                    <p className="text-gray-400 text-xs">
                      Balance Rs {transaction.type === "recharge" ? user.balance : user.balance}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}