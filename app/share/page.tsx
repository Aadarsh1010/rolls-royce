"use client"

import { useState, useEffect } from "react"
import { AuthGuard } from "@/components/auth-guard"
import { getCurrentUser } from "@/lib/auth"
import { Database } from "@/lib/db"
import type { User, Referral } from "@/lib/types"
import { BottomNav } from "@/components/bottom-nav"
import { Button } from "@/components/ui/button"

export default function SharePage() {
  return (
    <AuthGuard>
      <ShareContent />
    </AuthGuard>
  )
}

function ShareContent() {
  const [user, setUser] = useState<User | null>(null)
  const [referrals, setReferrals] = useState<Referral[]>([])
  const [referredUsers, setReferredUsers] = useState<User[]>([])
  const [copied, setCopied] = useState(false)
  const [linkCopied, setLinkCopied] = useState(false)

  useEffect(() => {
    const currentUser = getCurrentUser()
    if (currentUser) {
      setUser(currentUser)
      const userReferrals = Database.getReferrals(currentUser.id)
      setReferrals(userReferrals)

      // Get referred users
      const referred = userReferrals
        .map((ref) => Database.getUserById(ref.referredUserId))
        .filter((u): u is User => u !== undefined)
      setReferredUsers(referred)
    }
  }, [])

  const handleCopyReferralCode = () => {
    if (!user) return

    const referralLink = `${window.location.origin}/auth/register?ref=${user.referralCode}`
    navigator.clipboard.writeText(referralLink)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleCopySignInLink = () => {
    if (!user) return

    const referralLink = `${window.location.origin}/auth/register?ref=${user.referralCode}`
    navigator.clipboard.writeText(referralLink)
    setLinkCopied(true)
    setTimeout(() => setLinkCopied(false), 2000)
  }

  const totalReferralBonus = referrals.reduce((sum, ref) => sum + ref.bonusAmount, 0)

  if (!user) return null

  const signInLink = `${typeof window !== "undefined" ? window.location.origin : ""}/auth/register?ref=${user.referralCode}`

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 pb-20">
      {/* Header */}
      <div className="bg-slate-800/50 backdrop-blur-sm border-b border-white/10 p-4">
        <h1 className="text-white text-xl md:text-2xl font-bold">साझा गर्नुहोस</h1>
      </div>

      {/* Referral Stats */}
      <div className="p-4 space-y-4">
        {/* Referral Code Card */}
        <div className="bg-gradient-to-br from-yellow-900/40 to-yellow-800/40 backdrop-blur-sm rounded-2xl p-4 md:p-6 border border-yellow-500/20">
          <p className="text-yellow-200 text-sm mb-2">तपाईंको रेफरल कोड</p>
          <div className="flex items-center justify-between mb-4">
            <p className="text-white text-2xl md:text-3xl font-bold tracking-wider">{user.referralCode}</p>
            <Button
              onClick={handleCopyReferralCode}
              className="bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-bold px-4 md:px-6"
            >
              {copied ? "प्रतिलिपि गरियो!" : "प्रतिलिपि"}
            </Button>
          </div>

          <div className="space-y-3">
            <div className="bg-slate-900/50 rounded-xl p-3 border border-white/10">
              <p className="text-gray-400 text-xs mb-2">साइन इन लिंक</p>
              <p className="text-white text-sm break-all font-mono">{signInLink}</p>
            </div>
            <Button
              onClick={handleCopySignInLink}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold h-12 rounded-xl"
            >
              {linkCopied ? "लिंक प्रतिलिपि गरियो!" : "साइन इन लिंक प्रतिलिपि गर्नुहोस्"}
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-4 border border-white/10">
            <p className="text-gray-400 text-sm mb-1">कुल रेफरल</p>
            <p className="text-white text-2xl font-bold">{referrals.length}</p>
          </div>
          <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-4 border border-white/10">
            <p className="text-gray-400 text-sm mb-1">कुल बोनस</p>
            <p className="text-green-400 text-2xl font-bold">Rs {totalReferralBonus.toFixed(2)}</p>
          </div>
        </div>

        {/* Referral Info */}
        <div className="bg-blue-900/30 backdrop-blur-sm rounded-xl p-4 border border-blue-500/20">
          <h3 className="text-blue-200 font-semibold mb-2">रेफरल बोनस</h3>
          <p className="text-blue-100 text-sm">
            तपाईंको रेफरल कोड प्रयोग गरेर साइन अप गर्ने प्रत्येक व्यक्तिको पहिलो रिचार्जमा तपाईंले 25% बोनस प्राप्त गर्नुहुनेछ!
          </p>
        </div>
      </div>

      {/* Referred Users List */}
      <div className="px-4">
        <h2 className="text-white text-lg font-bold mb-4">तपाईंको टोली</h2>

        {referredUsers.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-20 h-20 mx-auto mb-4 bg-slate-800/50 rounded-full flex items-center justify-center">
              <svg className="w-10 h-10 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                />
              </svg>
            </div>
            <p className="text-gray-400 text-lg mb-2">अझ डेटा छैन</p>
            <p className="text-gray-500 text-sm">तपाईंको रेफरल कोड साझा गर्नुहोस् र टोली बनाउनुहोस्</p>
          </div>
        ) : (
          <div className="space-y-3">
            {referredUsers.map((referredUser, index) => {
              const referral = referrals.find((r) => r.referredUserId === referredUser.id)
              const joinDate = new Date(referredUser.createdAt)

              return (
                <div
                  key={referredUser.id}
                  className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-4 border border-white/10"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-yellow-500 to-yellow-600 rounded-full flex items-center justify-center text-slate-900 font-bold text-lg">
                        {index + 1}
                      </div>
                      <div>
                        <p className="text-white font-semibold">{referredUser.phone}</p>
                        <p className="text-gray-400 text-xs">{joinDate.toLocaleDateString("ne-NP")}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-green-400 font-bold">
                        {referral?.bonusPaid ? `+Rs ${referral.bonusAmount.toFixed(2)}` : "बाँकी"}
                      </p>
                      <p className="text-gray-400 text-xs">{referral?.bonusPaid ? "भुक्तानी गरियो" : "पहिलो रिचार्ज"}</p>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Bottom Navigation */}
      <BottomNav active="share" />
    </div>
  )
}
