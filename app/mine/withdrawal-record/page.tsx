"use client"

import { useState, useEffect } from "react"
import { AuthGuard } from "@/components/auth-guard"
import { getCurrentUser } from "@/lib/auth"
import { Database } from "@/lib/db"
import type { User, WithdrawalRequest } from "@/lib/types"
import { useRouter } from "next/navigation"

export default function WithdrawalRecordPage() {
  return (
    <AuthGuard>
      <WithdrawalRecordContent />
    </AuthGuard>
  )
}

function WithdrawalRecordContent() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [withdrawalRequests, setWithdrawalRequests] = useState<WithdrawalRequest[]>([])

  useEffect(() => {
    const currentUser = getCurrentUser()
    if (currentUser) {
      setUser(currentUser)
      const allRequests = Database.getWithdrawalRequests()
      setWithdrawalRequests(allRequests.filter((r) => r.userId === currentUser.id))
    }
  }, [])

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
          <h1 className="text-white text-xl font-bold">निकासी रेकर्ड</h1>
        </div>
      </div>

      {/* Transactions List */}
      <div className="p-4">
        {withdrawalRequests.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-gray-400 text-lg mb-2">अझ डेटा छैन</p>
          </div>
        ) : (
          <div className="space-y-3">
            {withdrawalRequests.map((request) => (
              <div key={request.id} className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-4 border border-white/10">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <p className="text-white font-semibold">निकासी</p>
                    <p className="text-gray-400 text-xs">{new Date(request.createdAt).toLocaleString("ne-NP")}</p>
                    <p className={`text-xs mt-1 ${getStatusColor(request.status)}`}>
                      स्थिति: {getStatusText(request.status)}
                    </p>
                  </div>
                  <p className="text-red-400 font-bold text-lg">-Rs {request.amount.toFixed(2)}</p>
                </div>

                <div className="border-t border-white/10 pt-3 space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-400">निकासी रकम:</span>
                    <span className="text-white">Rs {request.amount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">कर (25%):</span>
                    <span className="text-red-400">- Rs {request.taxAmount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between font-semibold">
                    <span className="text-white">प्राप्त रकम:</span>
                    <span className="text-green-400">Rs {request.netAmount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between mt-2 pt-2 border-t border-white/10">
                    <span className="text-gray-400 text-xs">
                      {request.bankDetails.bankType === "esewa" ? "eSewa" : "बैंक"}:
                    </span>
                    <span className="text-gray-300 text-xs">{request.bankDetails.accountNumber}</span>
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