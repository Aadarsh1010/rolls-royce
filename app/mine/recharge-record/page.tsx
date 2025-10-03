"use client"

import { useState, useEffect } from "react"
import { AuthGuard } from "@/components/auth-guard"
import { getCurrentUser } from "@/lib/auth"
import { Database } from "@/lib/db"
import type { User, Transaction } from "@/lib/types"
import { useRouter } from "next/navigation"

export default function RechargeRecordPage() {
  return (
    <AuthGuard>
      <RechargeRecordContent />
    </AuthGuard>
  )
}

function RechargeRecordContent() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [pendingRecharge, setPendingRecharge] = useState(0)

  useEffect(() => {
    const currentUser = getCurrentUser()
    if (currentUser) {
      setUser(currentUser)
      const allTransactions = Database.getTransactions(currentUser.id)
      setTransactions(allTransactions.filter((t) => t.type === "recharge"))
      // Get pending recharge amount
      setPendingRecharge(Database.getPendingRechargeAmount(currentUser.id))
    }
  }, [])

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
          <h1 className="text-white text-xl font-bold">रिचार्ज रेकर्ड</h1>
        </div>
      </div>

      {/* Pending Recharge Summary */}
      {pendingRecharge > 0 && (
        <div className="p-4">
          <div className="bg-gradient-to-br from-yellow-900/40 to-yellow-800/40 backdrop-blur-sm rounded-xl p-4 border border-yellow-500/30">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-yellow-200 text-sm mb-1">पेन्डिङ रिचार्ज</p>
                <p className="text-white text-xl font-bold">Rs {pendingRecharge.toFixed(2)}</p>
              </div>
              <div className="text-right">
                <p className="text-yellow-200 text-xs">प्रशासकको स्वीकृति पर्खनुहोस्</p>
              </div>
            </div>
          </div>
        </div>
      )}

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
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-white font-semibold">रिचार्ज</p>
                    <p className="text-gray-400 text-xs">{new Date(transaction.createdAt).toLocaleString("ne-NP")}</p>
                    <p className="text-gray-400 text-xs mt-1">
                      स्थिति:{" "}
                      {transaction.status === "approved"
                        ? "स्वीकृत"
                        : transaction.status === "rejected"
                          ? "अस्वीकृत"
                          : "पेन्डिङ"}
                    </p>
                    {transaction.status === "pending" && (
                      <p className="text-yellow-400 text-xs mt-1">प्रशासकको स्वीकृति पर्खनुहोस्</p>
                    )}
                  </div>
                  <p className="text-green-400 font-bold text-lg">+Rs {transaction.amount.toFixed(2)}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}