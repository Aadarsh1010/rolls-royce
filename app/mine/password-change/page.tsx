"use client"

import { useState, useEffect } from "react"
import { AuthGuard } from "@/components/auth-guard"
import { getCurrentUser } from "@/lib/auth"
import { Database } from "@/lib/db"
import type { User } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useRouter } from "next/navigation"

export default function PasswordChangePage() {
  return (
    <AuthGuard>
      <PasswordChangeContent />
    </AuthGuard>
  )
}

function PasswordChangeContent() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [currentPassword, setCurrentPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")

  useEffect(() => {
    const currentUser = getCurrentUser()
    if (currentUser) {
      setUser(currentUser)
    }
  }, [])

  const handlePasswordChange = () => {
    setError("")
    setSuccess("")

    if (!currentPassword || !newPassword || !confirmPassword) {
      setError("कृपया सबै फिल्डहरू भर्नुहोस्")
      return
    }

    if (!user) {
      setError("प्रयोगकर्ता फेला परेन")
      return
    }

    if (currentPassword !== user.password) {
      setError("हालको पासवर्ड गलत छ")
      return
    }

    if (newPassword.length < 6) {
      setError("नयाँ पासवर्ड कम्तिमा 6 अक्षरको हुनुपर्छ")
      return
    }

    if (newPassword !== confirmPassword) {
      setError("नयाँ पासवर्ड मेल खाएन")
      return
    }

    if (newPassword === currentPassword) {
      setError("नयाँ पासवर्ड हालको पासवर्ड भन्दा फरक हुनुपर्छ")
      return
    }

    // Update password
    Database.updateUser(user.id, { password: newPassword })

    setSuccess("पासवर्ड सफलतापूर्वक परिवर्तन भयो!")
    setCurrentPassword("")
    setNewPassword("")
    setConfirmPassword("")

    // Update local user state
    const updatedUser = Database.getUserById(user.id)
    if (updatedUser) {
      setUser(updatedUser)
    }

    setTimeout(() => {
      router.push("/mine")
    }, 2000)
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
          <h1 className="text-white text-xl font-bold">पासवर्ड परिवर्तन गर्नुहोस</h1>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 space-y-6 max-w-md mx-auto">
        <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-6 border border-white/10 space-y-5">
          <div>
            <label className="text-white text-sm font-semibold mb-2 block">हालको पासवर्ड</label>
            <Input
              type="password"
              placeholder="हालको पासवर्ड प्रविष्ट गर्नुहोस्"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="h-12 bg-slate-700/50 border-white/20 text-white"
            />
          </div>

          <div>
            <label className="text-white text-sm font-semibold mb-2 block">नयाँ पासवर्ड</label>
            <Input
              type="password"
              placeholder="नयाँ पासवर्ड प्रविष्ट गर्नुहोस्"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="h-12 bg-slate-700/50 border-white/20 text-white"
            />
          </div>

          <div>
            <label className="text-white text-sm font-semibold mb-2 block">नयाँ पासवर्ड पुष्टि गर्नुहोस्</label>
            <Input
              type="password"
              placeholder="नयाँ पासवर्ड फेरि प्रविष्ट गर्नुहोस्"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="h-12 bg-slate-700/50 border-white/20 text-white"
            />
          </div>

          {error && (
            <div className="bg-red-500/20 border border-red-500 text-red-200 px-4 py-3 rounded-xl text-sm">{error}</div>
          )}

          {success && (
            <div className="bg-green-500/20 border border-green-500 text-green-200 px-4 py-3 rounded-xl text-sm">
              {success}
            </div>
          )}

          <Button
            onClick={handlePasswordChange}
            className="w-full h-12 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-bold rounded-xl"
          >
            पासवर्ड परिवर्तन गर्नुहोस्
          </Button>
        </div>

        <div className="bg-blue-900/30 backdrop-blur-sm rounded-xl p-4 border border-blue-500/20">
          <h3 className="text-blue-200 font-semibold mb-2">पासवर्ड आवश्यकताहरू</h3>
          <ul className="text-blue-100 text-sm space-y-1">
            <li>• कम्तिमा 6 अक्षरको हुनुपर्छ</li>
            <li>• हालको पासवर्ड भन्दा फरक हुनुपर्छ</li>
            <li>• सुरक्षित पासवर्ड प्रयोग गर्नुहोस्</li>
          </ul>
        </div>
      </div>
    </div>
  )
}
