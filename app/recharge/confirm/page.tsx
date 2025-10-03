"use client"

import type React from "react"

import { useState, useEffect, Suspense } from "react"
import { AuthGuard } from "@/components/auth-guard"
import { getCurrentUser } from "@/lib/auth"
import { Database } from "@/lib/db"
import type { User, ESewaConfig } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { useRouter, useSearchParams } from "next/navigation"

export default function RechargeConfirmPage() {
  return (
    <AuthGuard>
      <Suspense fallback={<div>Loading...</div>}>
        <RechargeConfirmContent />
      </Suspense>
    </AuthGuard>
  )
}

function RechargeConfirmContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [user, setUser] = useState<User | null>(null)
  const [amount, setAmount] = useState(0)
  const [screenshot, setScreenshot] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)
  const [countdown, setCountdown] = useState(900) // 15 minutes
  const [esewaConfig, setEsewaConfig] = useState<ESewaConfig | null>(null)

  useEffect(() => {
    const currentUser = getCurrentUser()
    if (currentUser) {
      setUser(currentUser)
    }

    const amountParam = searchParams.get("amount")
    if (amountParam) {
      setAmount(Number.parseFloat(amountParam))
    }

    const config = Database.getESewaConfig()
    setEsewaConfig(config)
  }, [])

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => (prev > 0 ? prev - 1 : 0))
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setScreenshot(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSubmit = () => {
    if (!user || !screenshot) {
      alert("कृपया भुक्तानी स्क्रिनशट अपलोड गर्नुहोस्")
      return
    }

    setUploading(true)

    // Create recharge request
    const requestId = `req_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`
    Database.createRechargeRequest({
      id: requestId,
      userId: user.id,
      amount,
      screenshot,
      status: "pending",
      createdAt: new Date().toISOString(),
    })

    // Create pending transaction
    Database.createTransaction({
      id: `txn_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
      userId: user.id,
      type: "recharge",
      amount,
      status: "pending",
      createdAt: new Date().toISOString(),
      description: "रिचार्ज अनुरोध",
      screenshot,
    })

    setUploading(false)
    alert("रिचार्ज अनुरोध सफलतापूर्वक पेश गरियो! कृपया प्रशासकको स्वीकृतिको लागि पर्खनुहोस्।")
    router.push("/dashboard")
  }

  const handleCopyAccountNumber = () => {
    const accountNumber = esewaConfig?.esewaNumber || "9876543210"
    navigator.clipboard.writeText(accountNumber)
    alert("खाता नम्बर प्रतिलिपि गरियो!")
  }

  const handleCopyAccountName = () => {
    const accountName = esewaConfig?.accountHolderName || "Rolla Earn Admin"
    navigator.clipboard.writeText(accountName)
    alert("खाता धारकको नाम प्रतिलिपि गरियो!")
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
          <h1 className="text-white text-xl font-bold">भुक्तानी पुष्टि</h1>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 space-y-6">
        {/* Warning Banner */}
        <div className="bg-gradient-to-r from-blue-900/50 to-blue-800/50 backdrop-blur-sm rounded-xl p-6 border border-blue-500/30">
          <div className="flex items-start gap-3 mb-4">
            <div className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center flex-shrink-0">
              <span className="text-white font-bold">!</span>
            </div>
            <div>
              <h3 className="text-white font-bold mb-1">Warning</h3>
              <p className="text-blue-100 text-sm">
                Submitting payment vouchers can help us confirm your order as soon as possible
              </p>
            </div>
          </div>
          <p className="text-blue-200 text-sm">Please make payment to the account number below.</p>
        </div>

        {/* Payment Details */}
        <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-6 border border-white/10 space-y-4">
          <div className="flex justify-between items-center pb-4 border-b border-white/10">
            <span className="text-gray-400">Account Title</span>
            <div className="flex items-center gap-2">
              <span className="text-blue-400 font-semibold">
                {esewaConfig?.accountHolderName || "Rolla Earn Admin"}
              </span>
              <button onClick={handleCopyAccountName} className="text-gray-400 hover:text-white">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                  />
                </svg>
              </button>
            </div>
          </div>

          <div className="flex justify-between items-center pb-4 border-b border-white/10">
            <span className="text-gray-400">Bank Account</span>
            <div className="flex items-center gap-2">
              <span className="text-blue-400 font-semibold">{esewaConfig?.esewaNumber || "9876543210"}</span>
              <button onClick={handleCopyAccountNumber} className="text-gray-400 hover:text-white">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                  />
                </svg>
              </button>
            </div>
          </div>

          <div className="flex justify-between items-center pb-4 border-b border-white/10">
            <span className="text-gray-400">Bank Name</span>
            <div className="flex items-center gap-2">
              <span className="text-blue-400 font-semibold">eSewa</span>
              <button className="text-gray-400 hover:text-white">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                  />
                </svg>
              </button>
            </div>
          </div>

          <div className="flex justify-between items-center pb-4 border-b border-white/10">
            <span className="text-gray-400">Amount</span>
            <span className="text-green-400 font-bold text-xl">Rs {amount.toFixed(2)}</span>
          </div>

          <div className="flex justify-between items-center">
            <span className="text-gray-400">Countdown</span>
            <span className="text-red-400 font-bold text-xl">{formatTime(countdown)}</span>
          </div>
        </div>

        {/* Payment Voucher Upload */}
        <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-6 border border-white/10">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-2xl">👍</span>
            <h3 className="text-white font-semibold">payment voucher</h3>
          </div>

          {screenshot ? (
            <div className="relative">
              <img src={screenshot || "/placeholder.svg"} alt="Payment Screenshot" className="w-full rounded-lg" />
              <button
                onClick={() => setScreenshot(null)}
                className="absolute top-2 right-2 bg-red-500 text-white w-8 h-8 rounded-full flex items-center justify-center"
              >
                ×
              </button>
            </div>
          ) : (
            <label className="block">
              <div className="border-2 border-dashed border-white/20 rounded-xl p-12 text-center cursor-pointer hover:border-white/40 transition-colors">
                <svg
                  className="w-16 h-16 mx-auto mb-4 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                  />
                </svg>
                <p className="text-gray-400">स्क्रिनशट अपलोड गर्नुहोस्</p>
              </div>
              <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
            </label>
          )}
        </div>

        {/* Submit Button */}
        <Button
          onClick={handleSubmit}
          disabled={!screenshot || uploading}
          className="w-full h-14 bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-slate-900 font-bold text-lg rounded-xl disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {uploading ? "पेश गर्दै..." : "पेश गर्नुहोस्"}
        </Button>
      </div>
    </div>
  )
}
