"use client"

import { useState, useEffect } from "react"
import { Database } from "@/lib/db"
import type { WithdrawalRequest } from "@/lib/types"
import { Button } from "@/components/ui/button"

export default function WithdrawalRequestsPage() {
  const [withdrawalRequests, setWithdrawalRequests] = useState<WithdrawalRequest[]>([])

  useEffect(() => {
    loadRequests()
  }, [])

  const loadRequests = () => {
    const allWithdrawals = Database.getWithdrawalRequests()
    // Show all requests, not just pending ones
    setWithdrawalRequests(allWithdrawals)
  }

  const handleApproveWithdrawal = (request: WithdrawalRequest) => {
    // Only approve if currently pending
    if (request.status !== "pending") {
      alert("यो निकासी अनुरोध पहिले नै स्वीकृत वा अस्वीकृत गरिएको छ!")
      return
    }

    const user = Database.getUserById(request.userId)
    if (!user) {
      alert("प्रयोगकर्ता फेला परेन!")
      return
    }

    // Note: Balance was already deducted when user made the request
    // Just update the status and add withdrawal date

    Database.updateUser(user.id, {
      lastWithdrawalDate: new Date().toISOString(),
    })

    // Update withdrawal request status
    Database.updateWithdrawalRequest(request.id, {
      status: "approved",
      processedAt: new Date().toISOString(),
    })

    // Update transaction status
    const allTransactions = Database.getTransactions(user.id)
    const transactionToUpdate = allTransactions.find(
      (t) =>
        t.userId === request.userId &&
        t.type === "withdrawal" &&
        t.amount === -request.amount &&
        t.status === "pending",
    )
    if (transactionToUpdate) {
      Database.updateTransactionStatus(transactionToUpdate.id, "approved")
    }

    alert("निकासी स्वीकृत गरियो!")
    loadRequests()
  }

  const handleMarkAsSuccessful = (request: WithdrawalRequest) => {
    // Only mark as successful if currently approved
    if (request.status !== "approved") {
      alert("पहिले निकासी स्वीकृत गर्नुपर्छ!")
      return
    }

    // Update withdrawal request status to successful
    Database.updateWithdrawalRequest(request.id, {
      status: "successful",
      processedAt: new Date().toISOString(),
    })

    alert("निकासी सफल रूपमा पूरा भयो!")
    loadRequests()
  }

  const handleRejectWithdrawal = (request: WithdrawalRequest) => {
    // Only reject if currently pending
    if (request.status !== "pending") {
      alert("यो निकासी अनुरोध पहिले नै स्वीकृत वा अस्वीकृत गरिएको छ!")
      return
    }

    const user = Database.getUserById(request.userId)
    if (user) {
      // Return the deducted amount to user since it was deducted on request
      const newBalance = user.balance + request.amount
      const newWithdrawableBalance = user.withdrawableBalance + request.amount

      Database.updateUser(user.id, {
        balance: newBalance,
        withdrawableBalance: newWithdrawableBalance,
      })

      // Create a transaction to reflect the refund
      Database.createTransaction({
        id: `txn_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
        userId: user.id,
        type: "withdrawal",
        amount: request.amount, // Positive amount to add back
        status: "approved",
        createdAt: new Date().toISOString(),
        description: "निकासी अस्वीकृत - रकम फिर्ता",
      })
    }

    // Update withdrawal request status
    Database.updateWithdrawalRequest(request.id, {
      status: "rejected",
      processedAt: new Date().toISOString(),
    })

    // Update transaction status
    const userTransactions = Database.getTransactions(request.userId)
    const transactionToUpdate = userTransactions.find(
      (t) =>
        t.userId === request.userId &&
        t.type === "withdrawal" &&
        t.amount === -request.amount &&
        t.status === "pending",
    )
    if (transactionToUpdate) {
      Database.updateTransactionStatus(transactionToUpdate.id, "rejected")
    }

    alert("निकासी अस्वीकार गरियो र रकम फिर्ता गरियो")
    loadRequests()
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case "pending":
        return "पेन्डिङ"
      case "approved":
        return "स्वीकृत"
      case "successful":
        return "सफल"
      case "rejected":
        return "अस्वीकृत"
      default:
        return status
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "text-yellow-400"
      case "approved":
        return "text-blue-400"
      case "successful":
        return "text-green-400"
      case "rejected":
        return "text-red-400"
      default:
        return "text-gray-400"
    }
  }

  return (
    <div>
      <h2 className="text-3xl font-bold text-white mb-8">Withdrawal Requests</h2>

      {withdrawalRequests.length === 0 ? (
        <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-12 text-center border border-white/10">
          <p className="text-gray-400 text-lg">No withdrawal requests</p>
        </div>
      ) : (
        <div className="space-y-4">
          {withdrawalRequests.map((request) => {
            const user = Database.getUserById(request.userId)
            if (!user) return null

            return (
              <div
                key={request.id}
                className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 border border-white/10 hover:border-red-500/30 transition-colors"
              >
                <div className="flex justify-between items-start">
                  <div className="space-y-2">
                    <p className="text-white font-semibold text-lg">User: {user.phone}</p>
                    <div className="space-y-1 text-sm">
                      <p className="text-blue-400 text-lg font-bold">
                        Withdrawal Amount: Rs {request.amount.toFixed(2)}
                      </p>
                      <p className="text-red-400 font-semibold">Tax (25%): - Rs {request.taxAmount.toFixed(2)}</p>
                      <p className="text-green-400 font-bold text-lg">Net Amount: Rs {request.netAmount.toFixed(2)}</p>
                    </div>
                    <div className="pt-2 border-t border-white/10">
                      <p className={`font-semibold ${getStatusColor(request.status)}`}>
                        Status: {getStatusText(request.status)}
                      </p>
                      <p className="text-gray-300 text-sm">
                        {request.bankDetails.bankType === "esewa" ? "eSewa" : "Bank"}:{" "}
                        {request.bankDetails.accountNumber}
                      </p>
                      <p className="text-gray-300 text-sm">Name: {request.bankDetails.accountHolderName}</p>
                    </div>
                    <p className="text-gray-500 text-xs">Date: {new Date(request.createdAt).toLocaleString("ne-NP")}</p>
                    {request.processedAt && (
                      <p className="text-gray-500 text-xs">
                        Processed: {new Date(request.processedAt).toLocaleString("ne-NP")}
                      </p>
                    )}
                  </div>
                  <div className="flex gap-2 flex-col">
                    {request.status === "pending" && (
                      <Button
                        onClick={() => handleApproveWithdrawal(request)}
                        className="bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800"
                      >
                        Approve
                      </Button>
                    )}
                    {request.status === "approved" && (
                      <Button
                        onClick={() => handleMarkAsSuccessful(request)}
                        className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800"
                      >
                        Mark as Successful
                      </Button>
                    )}
                    {request.status === "pending" && (
                      <Button
                        onClick={() => handleRejectWithdrawal(request)}
                        className="bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800"
                      >
                        Reject
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}