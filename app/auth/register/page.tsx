"use client"

import type React from "react"
import { useState, useEffect, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Database } from "@/lib/db"
import { generateReferralCode, generateUserId, hashPassword, setCurrentUser } from "@/lib/auth"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import Link from "next/link"

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
          <div className="text-white">Loading...</div>
        </div>
      }
    >
      <RegisterContent />
    </Suspense>
  )
}

function RegisterContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [phone, setPhone] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [referralCode, setReferralCode] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    // Get referral code from URL if present
    const refCode = searchParams.get("ref")
    if (refCode) {
      setReferralCode(refCode)
    }
  }, [searchParams])

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    try {
      // Validate inputs
      if (!phone || !password || !confirmPassword) {
        setError("कृपया सबै फिल्डहरू भर्नुहोस्")
        setLoading(false)
        return
      }

      if (phone.length < 10) {
        setError("मोबाइल नम्बर कम्तिमा १० अंकको हुनुपर्छ")
        setLoading(false)
        return
      }

      if (password.length < 6) {
        setError("पासवर्ड कम्तिमा ६ अक्षरको हुनुपर्छ")
        setLoading(false)
        return
      }

      if (password !== confirmPassword) {
        setError("पासवर्ड मेल खाएन")
        setLoading(false)
        return
      }

      // Check if user already exists
      const existingUser = Database.getUserByPhone(phone)
      if (existingUser) {
        setError("यो फोन नम्बर पहिले नै दर्ता छ")
        setLoading(false)
        return
      }

      // Verify referral code if provided
      let referrerId: string | undefined
      if (referralCode) {
        const referrer = Database.getUsers().find((u) => u.referralCode === referralCode)
        if (!referrer) {
          setError("रेफरल कोड अमान्य छ")
          setLoading(false)
          return
        }
        referrerId = referrer.id
      }

      // Create new user
      const userId = generateUserId()
      const newUser = {
        id: userId,
        phone,
        password: hashPassword(password),
        referralCode: generateReferralCode(),
        referredBy: referrerId,
        balance: 250, // Signup bonus
        withdrawableBalance: 250,
        accountStatus: "active" as const, // Added default account status
        createdAt: new Date().toISOString(),
      }

      Database.createUser(newUser)

      // Create signup bonus transaction
      Database.createTransaction({
        id: `txn_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
        userId,
        type: "signup_bonus",
        amount: 250,
        status: "approved",
        createdAt: new Date().toISOString(),
        description: "साइनअप बोनस",
      })

      // Create referral record if referred
      if (referrerId) {
        Database.createReferral({
          id: `ref_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
          referrerId,
          referredUserId: userId,
          bonusAmount: 0, // Will be paid on first recharge
          bonusPaid: false,
          createdAt: new Date().toISOString(),
        })
      }

      // Set current user and redirect
      setCurrentUser(newUser)
      router.push("/dashboard")
    } catch (err) {
      setError("दर्ता गर्दा त्रुटि भयो")
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 flex flex-col items-center justify-center p-4">
      {/* Logo */}
      <div className="mb-8 text-center">
        <div className="w-32 h-32 mx-auto mb-4 relative">
          <div className="absolute inset-0 rounded-full border-4 border-red-600 flex items-center justify-center">
            <span className="text-red-600 text-5xl font-bold">RR</span>
          </div>
        </div>
        <h1 className="text-white text-2xl font-bold tracking-wider">ROLLS-ROYCE</h1>
        <p className="text-gray-400 text-sm tracking-widest">MOTOR CARS</p>
      </div>

      {/* Register Form */}
      <div className="w-full max-w-md space-y-4">
        <form onSubmit={handleRegister} className="space-y-4">
          {/* Phone Input */}
          <div className="relative">
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 flex items-center gap-2">
              <span className="text-lg">📱</span>
              <span>+977</span>
            </div>
            <Input
              type="tel"
              placeholder="मोबाइल नम्बर"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="pl-24 h-14 bg-white/10 border-white/20 text-white placeholder:text-gray-400 rounded-xl"
            />
          </div>

          {/* Password Input */}
          <div className="relative">
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-lg">🔒</div>
            <Input
              type="password"
              placeholder="पासवर्ड"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="pl-14 h-14 bg-white/10 border-white/20 text-white placeholder:text-gray-400 rounded-xl"
            />
          </div>

          {/* Confirm Password Input */}
          <div className="relative">
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-lg">🔒</div>
            <Input
              type="password"
              placeholder="पासवर्ड पुष्टि गर्नुहोस"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="pl-14 h-14 bg-white/10 border-white/20 text-white placeholder:text-gray-400 rounded-xl"
            />
          </div>

          {/* Referral Code Input */}
          <div className="relative">
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-lg">👤</div>
            <Input
              type="text"
              placeholder="रेफरल कोड (वैकल्पिक)"
              value={referralCode}
              onChange={(e) => setReferralCode(e.target.value)}
              className="pl-14 h-14 bg-white/10 border-white/20 text-white placeholder:text-gray-400 rounded-xl"
            />
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-500/20 border border-red-500 text-red-200 px-4 py-3 rounded-xl text-sm">{error}</div>
          )}

          {/* Register Button */}
          <Button
            type="submit"
            disabled={loading}
            className="w-full h-14 bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-slate-900 font-bold text-lg rounded-xl"
          >
            {loading ? "दर्ता गर्दै..." : "दर्ता गर्नुहोस"}
          </Button>
        </form>

        {/* Login Link */}
        <div className="text-center">
          <Link
            href="/auth/login"
            className="inline-block px-8 py-3 border-2 border-white/30 text-white font-semibold rounded-xl hover:bg-white/10 transition-colors"
          >
            लगईन गर्नुहोस
          </Link>
        </div>
      </div>

      {/* Footer Text */}
      <div className="mt-12 text-center">
        <p className="text-gray-500 text-sm">SPECTRE</p>
        <p className="text-gray-600 text-xs mt-1">INSPIRED BY PRIMAVERA</p>
      </div>
    </div>
  )
}
