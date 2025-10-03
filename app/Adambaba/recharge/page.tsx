"use client"

import { useState, useEffect } from "react"
import { Database } from "@/lib/db"
import type { RechargeRequest, Referral, Transaction } from "@/lib/types"
import { Button } from "@/components/ui/button"

export default function RechargeRequestsPage() {
  const [rechargeRequests, setRechargeRequests] = useState<RechargeRequest[]>([])
  const [selectedRecharge, setSelectedRecharge] = useState<RechargeRequest | null>(null)

  useEffect(() => {
    loadRequests()
  }, [])

  const loadRequests = () => {
    const allRecharges = Database.getRechargeRequests()
    setRechargeRequests(allRecharges.filter((r) => r.status === "pending"))
  }

  const handleApproveRecharge = (request: RechargeRequest) => {
    const user = Database.getUserById(request.userId)
    if (!user) return

    // Check if this is user's first recharge
    const userTransactions = Database.getTransactions(user.id)
    const previousRecharges = userTransactions.filter((t) => t.type === "recharge" && t.status === "approved")
    const isFirstRecharge = previousRecharges.length === 0

    // Update user balance
    const newBalance = user.balance + request.amount
    const newWithdrawableBalance = user.withdrawableBalance + request.amount
    Database.updateUser(user.id, {
      balance: newBalance,
      withdrawableBalance: newWithdrawableBalance,
    })

    // Update recharge request
    Database.updateRechargeRequest(request.id, {
      status: "approved",
      processedAt: new Date().toISOString(),
    })

    // Update transaction
    const allTransactions = Database.getTransactions(user.id)
    const transactionToUpdate = allTransactions.find((t) => t.userId === user.id && t.screenshot === request.screenshot)
    if (transactionToUpdate) {
      Database.updateTransactionStatus(transactionToUpdate.id, "approved")
    }

    // Handle referral bonus if first recharge
    if (isFirstRecharge && user.referredBy) {
      const referrer = Database.getUserById(user.referredBy)
      if (referrer) {
        const bonusAmount = request.amount * 0.25 // 25% bonus

        // Update referrer balance
        Database.updateUser(referrer.id, {
          balance: referrer.balance + bonusAmount,
          withdrawableBalance: referrer.withdrawableBalance + bonusAmount,
        })

        // Update referral record
        const allReferrals = Database.getReferrals(referrer.id)
        const referralToUpdate = allReferrals.find((r) => r.referredUserId === user.id)
        if (referralToUpdate) {
          Database.updateReferral(referralToUpdate.id, {
            bonusAmount: bonusAmount,
            bonusPaid: true
          })
        }

        // Create referral bonus transaction
        Database.createTransaction({
          id: `txn_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
          userId: referrer.id,
          type: "referral_bonus",
          amount: bonusAmount,
          status: "approved",
          createdAt: new Date().toISOString(),
          description: `रेफरल बोनस (${user.phone})`,
        })
      }
    }

    alert("रिचार्ज स्वीकृत गरियो!")
    loadRequests()
    setSelectedRecharge(null)
  }

  const handleRejectRecharge = (request: RechargeRequest) => {
    Database.updateRechargeRequest(request.id, {
      status: "rejected",
      processedAt: new Date().toISOString(),
    })

    // Update transaction
    const user = Database.getUserById(request.userId)
    if (user) {
      const allTransactions = Database.getTransactions(user.id)
      const transactionToUpdate = allTransactions.find((t) => t.userId === user.id && t.screenshot === request.screenshot)
      if (transactionToUpdate) {
        Database.updateTransactionStatus(transactionToUpdate.id, "rejected")
      }
    }

    alert("रिचार्ज अस्वीकार गरियो")
    loadRequests()
    setSelectedRecharge(null)
  }

  return (
    <div>
      <h2 className="text-3xl font-bold text-white mb-8">Recharge Requests</h2>

      {rechargeRequests.length === 0 ? (
        <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-12 text-center border border-white/10">
          <p className="text-gray-400 text-lg">No pending recharge requests</p>
        </div>
      ) : (
        <div className="space-y-4">
          {rechargeRequests.map((request) => {
            const user = Database.getUserById(request.userId)
            if (!user) return null

            return (
              <div
                key={request.id}
                className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 border border-white/10 hover:border-blue-500/30 transition-colors"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-white font-semibold text-lg">User: {user.phone}</p>
                    <p className="text-blue-400 text-xl font-bold mt-1">Amount: Rs {request.amount.toFixed(2)}</p>
                    <p className="text-gray-400 text-sm mt-2">
                      Date: {new Date(request.createdAt).toLocaleString("ne-NP")}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      onClick={() => setSelectedRecharge(request)}
                      variant="outline"
                      className="border-white/20 text-white hover:bg-white/10"
                    >
                      View Screenshot
                    </Button>
                    <Button
                      onClick={() => handleApproveRecharge(request)}
                      className="bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800"
                    >
                      Approve
                    </Button>
                    <Button
                      onClick={() => handleRejectRecharge(request)}
                      className="bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800"
                    >
                      Reject
                    </Button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Screenshot Modal */}
      {selectedRecharge && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-800 rounded-2xl p-6 max-w-2xl w-full border border-white/10">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-white text-xl font-bold">Payment Screenshot</h3>
              <button onClick={() => setSelectedRecharge(null)} className="text-gray-400 hover:text-white">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <img
              src={selectedRecharge.screenshot || "/placeholder.svg"}
              alt="Payment Screenshot"
              className="w-full rounded-lg"
            />
            <div className="flex gap-3 mt-4">
              <Button
                onClick={() => handleApproveRecharge(selectedRecharge)}
                className="flex-1 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800"
              >
                Approve
              </Button>
              <Button
                onClick={() => handleRejectRecharge(selectedRecharge)}
                className="flex-1 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800"
              >
                Reject
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
