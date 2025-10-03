"use client"

import { useState, useEffect } from "react"
import { AuthGuard } from "@/components/auth-guard"
import { getCurrentUser } from "@/lib/auth"
import { Database } from "@/lib/db"
import type { User, BankDetails } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useRouter } from "next/navigation"

const WITHDRAWAL_TAX_RATE = 0.25 // 25% tax
const MIN_WITHDRAWAL = 300
const MAX_WITHDRAWAL = 200000

export default function WithdrawalPage() {
  return (
    <AuthGuard>
      <WithdrawalContent />
    </AuthGuard>
  )
}

function WithdrawalContent() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [amount, setAmount] = useState("")
  const [bankDetails, setBankDetails] = useState<BankDetails>({
    accountHolderName: "",
    bankType: "esewa",
    accountNumber: "",
  })
  const [error, setError] = useState("")
  const [showBankDialog, setShowBankDialog] = useState(false)
  const [canWithdrawToday, setCanWithdrawToday] = useState(true)

  useEffect(() => {
    const currentUser = getCurrentUser()
    if (currentUser) {
      // Process timed earnings to ensure balance is up to date
      Database.processTimedEarnings()
      
      const updatedUser = Database.getUserById(currentUser.id)
      if (updatedUser) {
        setUser(updatedUser)
        const savedBankDetails = localStorage.getItem(`bank_details_${currentUser.id}`)
        if (savedBankDetails) {
          setBankDetails(JSON.parse(savedBankDetails))
        }

        if (updatedUser.lastWithdrawalDate) {
          const lastWithdrawal = new Date(updatedUser.lastWithdrawalDate)
          const today = new Date()
          const isSameDay =
            lastWithdrawal.getDate() === today.getDate() &&
            lastWithdrawal.getMonth() === today.getMonth() &&
            lastWithdrawal.getFullYear() === today.getFullYear()
          setCanWithdrawToday(!isSameDay)
        }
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

  const withdrawAmount = Number.parseFloat(amount) || 0
  const taxAmount = withdrawAmount * WITHDRAWAL_TAX_RATE
  const netAmount = withdrawAmount - taxAmount

  const isValidWithdrawalAmount = (amt: number): boolean => {
    if (amt < MIN_WITHDRAWAL) return false
    if (amt === MIN_WITHDRAWAL) return true
    return (amt - MIN_WITHDRAWAL) % 50 === 0
  }

  const handleWithdraw = () => {
    setError("")

    if (!canWithdrawToday) {
      setError("तपाईं आज पहिले नै निकासी गरिसक्नुभएको छ। कृपया भोलि फेरि प्रयास गर्नुहोस्।")
      return
    }

    if (!amount || isNaN(withdrawAmount) || withdrawAmount <= 0) {
      setError("कृपया मान्य रकम प्रविष्ट गर्नुहोस्")
      return
    }

    if (withdrawAmount < MIN_WITHDRAWAL) {
      setError(`न्यूनतम निकासी रकम Rs ${MIN_WITHDRAWAL} हो`)
      return
    }

    if (withdrawAmount > MAX_WITHDRAWAL) {
      setError(`अधिकतम निकासी रकम Rs ${MAX_WITHDRAWAL.toLocaleString()} हो`)
      return
    }

    if (!isValidWithdrawalAmount(withdrawAmount)) {
      setError(`निकासी रकम ${MIN_WITHDRAWAL}, ${MIN_WITHDRAWAL + 50}, ${MIN_WITHDRAWAL + 100}... को श्रृंखलामा मात्र हुनुपर्छ`)
      return
    }

    if (!user || withdrawAmount > user.balance) {
      setError("अपर्याप्त ब्यालेन्स")
      return
    }

    if (!bankDetails.accountHolderName || !bankDetails.accountNumber) {
      setError("कृपया बैंक विवरण भर्नुहोस्")
      return
    }

    // Deduct amount from user's balance immediately when withdrawal request is made
    const newBalance = user.balance - withdrawAmount
    const newWithdrawableBalance = user.withdrawableBalance - withdrawAmount

    Database.updateUser(user.id, {
      balance: newBalance,
      withdrawableBalance: newWithdrawableBalance,
    })

    const requestId = `wdr_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`
    Database.createWithdrawalRequest({
      id: requestId,
      userId: user.id,
      amount: withdrawAmount,
      taxAmount,
      netAmount,
      bankDetails,
      status: "pending",
      createdAt: new Date().toISOString(),
    })

    Database.createTransaction({
      id: `txn_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
      userId: user.id,
      type: "withdrawal",
      amount: -withdrawAmount,
      status: "pending",
      createdAt: new Date().toISOString(),
      description: "निकासी अनुरोध",
    })

    // Update user state
    setUser({
      ...user,
      balance: newBalance,
      withdrawableBalance: newWithdrawableBalance,
    })

    alert("निकासी अनुरोध सफलतापूर्वक पेश गरियो! प्रशासकको स्वीकृति पछि रकम निकासी हुनेछ।")
    router.push("/dashboard")
  }

  if (!user) return null

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900">
      <div className="bg-slate-800/50 backdrop-blur-sm border-b border-white/10 p-4">
        <div className="flex items-center gap-3">
          <button onClick={() => router.back()} className="text-white">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h1 className="text-white text-xl font-bold">निकासी</h1>
        </div>
      </div>

      <div className="p-4 space-y-6">
        {!canWithdrawToday && (
          <div className="bg-red-900/30 backdrop-blur-sm rounded-xl p-4 border border-red-500/30">
            <div className="flex gap-2">
              <svg className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                  clipRule="evenodd"
                />
              </svg>
              <div>
                <h4 className="text-red-200 font-semibold mb-1">दैनिक निकासी सीमा पुगेको छ</h4>
                <p className="text-red-100 text-sm">
                  तपाईं आज पहिले नै निकासी गरिसक्नुभएको छ। प्रति दिन एक पटक मात्र निकासी गर्न सकिन्छ। कृपया भोलि फेरि प्रयास गर्नुहोस्।
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-6 border border-white/10">
          <p className="text-gray-400 text-sm mb-2">उपलब्ध ब्यालेन्स</p>
          <p className="text-white text-3xl font-bold">Rs {user.balance.toFixed(2)}</p>
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-white text-sm font-semibold mb-2 block">निकासी रकम</label>
            <Input
              type="number"
              placeholder="रकम प्रविष्ट गर्नुहोस्"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="h-14 bg-slate-800/50 border-white/20 text-white text-lg"
              disabled={!canWithdrawToday}
            />
          </div>

          {withdrawAmount > 0 && (
            <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-4 border border-white/10 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">निकासी रकम:</span>
                <span className="text-white font-semibold">Rs {withdrawAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">कर (25%):</span>
                <span className="text-red-400 font-semibold">- Rs {taxAmount.toFixed(2)}</span>
              </div>
              <div className="border-t border-white/10 pt-2 flex justify-between">
                <span className="text-white font-semibold">तपाईंले प्राप्त गर्नुहुनेछ:</span>
                <span className="text-green-400 font-bold text-lg">Rs {netAmount.toFixed(2)}</span>
              </div>
            </div>
          )}

          <div className="grid grid-cols-3 gap-3">
            {[300, 500, 1000, 5000, 10000, 50000].map((quickAmount) => (
              <Button
                key={quickAmount}
                onClick={() => setAmount(quickAmount.toString())}
                variant="outline"
                className="h-12 bg-slate-700/80 border-slate-600 text-white hover:bg-slate-600 hover:border-slate-500 font-semibold"
                disabled={quickAmount > user.balance || !canWithdrawToday}
              >
                Rs {quickAmount >= 1000 ? `${quickAmount / 1000}k` : quickAmount}
              </Button>
            ))}
          </div>

          <div className="bg-amber-900/30 backdrop-blur-sm rounded-xl p-4 border border-amber-500/30">
            <div className="flex gap-2">
              <svg className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                  clipRule="evenodd"
                />
              </svg>
              <div>
                <h4 className="text-amber-200 font-semibold mb-1">निकासी रकम सम्बन्धी सूचना</h4>
                <p className="text-amber-100 text-sm">
                  निकासी रकम {MIN_WITHDRAWAL}, {MIN_WITHDRAWAL + 50}, {MIN_WITHDRAWAL + 100}... को श्रृंखलामा मात्र हुनुपर्छ।
                  न्यूनतम निकासी रकम Rs {MIN_WITHDRAWAL} र अधिकतम Rs {MAX_WITHDRAWAL.toLocaleString()} हो। प्रति दिन एक पटक
                  मात्र निकासी गर्न सकिन्छ।
                </p>
              </div>
            </div>
          </div>

          <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-6 border border-white/10 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-white font-semibold">बैंक विवरण</h3>
              <button
                onClick={() => router.push("/mine/bank-details")}
                className="text-blue-400 text-sm hover:text-blue-300 flex items-center gap-1"
              >
                <span>सम्पादन गर्नुहोस्</span>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>

            <div>
              <label className="text-gray-400 text-sm mb-2 block">खाता धारकको नाम</label>
              <Input
                type="text"
                placeholder="पूरा नाम"
                value={bankDetails.accountHolderName}
                onChange={(e) => setBankDetails({ ...bankDetails, accountHolderName: e.target.value })}
                className="h-12 bg-slate-700/50 border-white/20 text-white"
              />
            </div>

            <div>
              <label className="text-gray-400 text-sm mb-2 block">बैंक प्रकार</label>
              <button
                onClick={() => setShowBankDialog(true)}
                className="w-full h-12 bg-slate-700/50 border border-white/20 rounded-lg text-white text-left px-4 flex items-center justify-between"
              >
                <span>{bankDetails.bankType === "esewa" ? "eSewa" : "Nepal Bank Ltd."}</span>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
            </div>

            <div>
              <label className="text-gray-400 text-sm mb-2 block">
                {bankDetails.bankType === "esewa" ? "eSewa नम्बर" : "खाता नम्बर"}
              </label>
              <Input
                type="text"
                placeholder={bankDetails.bankType === "esewa" ? "98XXXXXXXX" : "खाता नम्बर"}
                value={bankDetails.accountNumber}
                onChange={(e) => setBankDetails({ ...bankDetails, accountNumber: e.target.value })}
                className="h-12 bg-slate-700/50 border-white/20 text-white"
              />
            </div>
          </div>

          {error && (
            <div className="bg-red-500/20 border border-red-500 text-red-200 px-4 py-3 rounded-xl text-sm">{error}</div>
          )}

          <div className="bg-blue-900/30 backdrop-blur-sm rounded-xl p-4 border border-blue-500/20">
            <h3 className="text-blue-200 font-semibold mb-2">महत्वपूर्ण जानकारी</h3>
            <ul className="text-blue-100 text-sm space-y-1">
              <li>• न्यूनतम निकासी: Rs {MIN_WITHDRAWAL}</li>
              <li>• अधिकतम निकासी: Rs {MAX_WITHDRAWAL.toLocaleString()}</li>
              <li>• दैनिक निकासी सीमा: दिनमा १ पटक</li>
              <li>• निकासी विधि: eSewa वा बैंक</li>
              <li>• प्रशोधन समय: 24-48 घण्टा</li>
              <li>• निकासी शुल्क: 25% कर लाग्नेछ</li>
            </ul>
          </div>

          <Button
            onClick={handleWithdraw}
            className="w-full h-14 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white font-bold text-lg rounded-xl"
            disabled={!canWithdrawToday}
          >
            निकासी गर्नुहोस्
          </Button>
        </div>
      </div>

      {showBankDialog && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-800 rounded-2xl p-6 max-w-sm w-full border border-white/10">
            <h3 className="text-white text-xl font-bold mb-4">बैंक प्रकार चयन गर्नुहोस्</h3>
            <div className="space-y-3">
              <button
                onClick={() => {
                  setBankDetails({ ...bankDetails, bankType: "esewa" })
                  setShowBankDialog(false)
                }}
                className="w-full p-4 bg-slate-700/50 hover:bg-slate-700 border border-white/20 rounded-xl text-white text-left transition-colors"
              >
                eSewa
              </button>
              <button
                onClick={() => {
                  setBankDetails({ ...bankDetails, bankType: "bank" })
                  setShowBankDialog(false)
                }}
                className="w-full p-4 bg-slate-700/50 hover:bg-slate-700 border border-white/20 rounded-xl text-white text-left transition-colors"
              >
                Nepal Bank Ltd.
              </button>
            </div>
            <Button
              onClick={() => setShowBankDialog(false)}
              variant="outline"
              className="w-full mt-4 border-white/20 text-white hover:bg-white/10"
            >
              रद्द गर्नुहोस्
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}