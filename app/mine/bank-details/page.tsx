"use client"

import { useState, useEffect } from "react"
import { AuthGuard } from "@/components/auth-guard"
import { getCurrentUser } from "@/lib/auth"
import type { BankDetails } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useRouter } from "next/navigation"

export default function BankDetailsPage() {
  return (
    <AuthGuard>
      <BankDetailsContent />
    </AuthGuard>
  )
}

function BankDetailsContent() {
  const router = useRouter()
  const [bankDetails, setBankDetails] = useState<BankDetails>({
    accountHolderName: "",
    bankType: "esewa",
    accountNumber: "",
  })
  const [showBankDialog, setShowBankDialog] = useState(false)
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    const user = getCurrentUser()
    if (user) {
      // Load saved bank details
      const saved = localStorage.getItem(`bank_details_${user.id}`)
      if (saved) {
        setBankDetails(JSON.parse(saved))
      }
    }
  }, [])

  const handleSave = () => {
    const user = getCurrentUser()
    if (!user) return

    if (!bankDetails.accountHolderName || !bankDetails.accountNumber) {
      alert("कृपया सबै विवरण भर्नुहोस्")
      return
    }

    // Save to localStorage
    localStorage.setItem(`bank_details_${user.id}`, JSON.stringify(bankDetails))
    setSuccess(true)

    setTimeout(() => {
      setSuccess(false)
      router.back()
    }, 2000)
  }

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
          <h1 className="text-white text-xl font-bold">बैंक विवरण</h1>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 space-y-6">
        <div className="bg-blue-900/30 backdrop-blur-sm rounded-xl p-4 border border-blue-500/20">
          <div className="flex gap-2">
            <svg className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                clipRule="evenodd"
              />
            </svg>
            <div>
              <h4 className="text-blue-200 font-semibold mb-1">सूचना</h4>
              <p className="text-blue-100 text-sm">
                यहाँ सुरक्षित गरिएको बैंक विवरण निकासी गर्दा स्वतः प्रयोग हुनेछ। कृपया सही जानकारी प्रविष्ट गर्नुहोस्।
              </p>
            </div>
          </div>
        </div>

        <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-6 border border-white/10 space-y-5">
          <div>
            <label className="text-white text-sm font-semibold mb-2 block">खाता धारकको नाम</label>
            <Input
              type="text"
              placeholder="पूरा नाम प्रविष्ट गर्नुहोस्"
              value={bankDetails.accountHolderName}
              onChange={(e) => setBankDetails({ ...bankDetails, accountHolderName: e.target.value })}
              className="h-12 bg-slate-700/50 border-white/20 text-white"
            />
            <p className="text-gray-400 text-xs mt-1">तपाईंको बैंक खाता वा eSewa मा दर्ता भएको नाम</p>
          </div>

          <div>
            <label className="text-white text-sm font-semibold mb-2 block">भुक्तानी विधि</label>
            <button
              onClick={() => setShowBankDialog(true)}
              className="w-full h-12 bg-slate-700/50 border border-white/20 rounded-lg text-white text-left px-4 flex items-center justify-between hover:bg-slate-700 transition-colors"
            >
              <div className="flex items-center gap-3">
                {bankDetails.bankType === "esewa" ? (
                  <>
                    <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-xs font-bold">eS</span>
                    </div>
                    <span>eSewa</span>
                  </>
                ) : (
                  <>
                    <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-xs font-bold">🏦</span>
                    </div>
                    <span>बैंक खाता</span>
                  </>
                )}
              </div>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
          </div>

          <div>
            <label className="text-white text-sm font-semibold mb-2 block">
              {bankDetails.bankType === "esewa" ? "eSewa नम्बर" : "बैंक खाता नम्बर"}
            </label>
            <Input
              type="text"
              placeholder={bankDetails.bankType === "esewa" ? "98XXXXXXXX" : "खाता नम्बर प्रविष्ट गर्नुहोस्"}
              value={bankDetails.accountNumber}
              onChange={(e) => setBankDetails({ ...bankDetails, accountNumber: e.target.value })}
              className="h-12 bg-slate-700/50 border-white/20 text-white"
            />
            <p className="text-gray-400 text-xs mt-1">
              {bankDetails.bankType === "esewa" ? "तपाईंको eSewa मोबाइल नम्बर" : "तपाईंको बैंक खाता नम्बर"}
            </p>
          </div>

          {bankDetails.bankType === "bank" && (
            <div>
              <label className="text-white text-sm font-semibold mb-2 block">बैंकको नाम (वैकल्पिक)</label>
              <Input
                type="text"
                placeholder="उदाहरण: Nepal Bank Ltd."
                value={bankDetails.bankName || ""}
                onChange={(e) => setBankDetails({ ...bankDetails, bankName: e.target.value })}
                className="h-12 bg-slate-700/50 border-white/20 text-white"
              />
            </div>
          )}
        </div>

        {success && (
          <div className="bg-green-500/20 border border-green-500 text-green-200 px-4 py-3 rounded-xl text-sm flex items-center gap-2">
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                clipRule="evenodd"
              />
            </svg>
            <span>बैंक विवरण सफलतापूर्वक सुरक्षित गरियो!</span>
          </div>
        )}

        <Button
          onClick={handleSave}
          className="w-full h-14 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-bold text-lg rounded-xl"
        >
          सुरक्षित गर्नुहोस्
        </Button>
      </div>

      {/* Bank Type Selection Dialog */}
      {showBankDialog && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-800 rounded-2xl p-6 max-w-sm w-full border border-white/10">
            <h3 className="text-white text-xl font-bold mb-4">भुक्तानी विधि चयन गर्नुहोस्</h3>
            <div className="space-y-3">
              <button
                onClick={() => {
                  setBankDetails({ ...bankDetails, bankType: "esewa", accountNumber: "" })
                  setShowBankDialog(false)
                }}
                className="w-full p-4 bg-slate-700/50 hover:bg-slate-700 border border-white/20 rounded-xl text-white text-left transition-colors flex items-center gap-3"
              >
                <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center">
                  <span className="text-white font-bold">eS</span>
                </div>
                <div>
                  <div className="font-semibold">eSewa</div>
                  <div className="text-sm text-gray-400">डिजिटल वालेट</div>
                </div>
              </button>
              <button
                onClick={() => {
                  setBankDetails({ ...bankDetails, bankType: "bank", accountNumber: "" })
                  setShowBankDialog(false)
                }}
                className="w-full p-4 bg-slate-700/50 hover:bg-slate-700 border border-white/20 rounded-xl text-white text-left transition-colors flex items-center gap-3"
              >
                <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-xl">🏦</span>
                </div>
                <div>
                  <div className="font-semibold">बैंक खाता</div>
                  <div className="text-sm text-gray-400">बैंक ट्रान्सफर</div>
                </div>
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
