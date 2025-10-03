"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Database } from "@/lib/db"
import { verifyPassword, setCurrentUser } from "@/lib/auth"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import Link from "next/link"

export default function LoginPage() {
  const router = useRouter()
  const [phone, setPhone] = useState("")
  const [password, setPassword] = useState("")
  const [rememberMe, setRememberMe] = useState(false)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const savedPhone = localStorage.getItem("rememberedPhone")
    const savedPassword = localStorage.getItem("rememberedPassword")

    if (savedPhone && savedPassword) {
      setPhone(savedPhone)
      setPassword(savedPassword)
      setRememberMe(true)
    }
  }, [])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    try {
      // Validate inputs
      if (!phone || !password) {
        setError("कृपया सबै फिल्डहरू भर्नुहोस्")
        setLoading(false)
        return
      }

      // Find user
      const user = Database.getUserByPhone(phone)
      if (!user) {
        setError("फोन नम्बर वा पासवर्ड गलत छ")
        setLoading(false)
        return
      }

      // Verify password
      if (!verifyPassword(password, user.password)) {
        setError("फोन नम्बर वा पासवर्ड गलत छ")
        setLoading(false)
        return
      }

      if (rememberMe) {
        localStorage.setItem("rememberedPhone", phone)
        localStorage.setItem("rememberedPassword", password)
      } else {
        localStorage.removeItem("rememberedPhone")
        localStorage.removeItem("rememberedPassword")
      }

      // Set current user and redirect
      setCurrentUser(user)
      // Dispatch storage event to notify other components
      if (typeof window !== "undefined") {
        window.dispatchEvent(new StorageEvent('storage', {
          key: 'currentUser',
          newValue: JSON.stringify(user),
          oldValue: localStorage.getItem('currentUser'),
          url: window.location.href
        }))
      }
      router.push("/dashboard")
    } catch (err) {
      setError("लगइन गर्दा त्रुटि भयो")
      setLoading(false)
    }
  }

  const handleRememberMeChange = (checked: boolean) => {
    setRememberMe(checked)

    // If unchecking, clear saved credentials immediately
    if (!checked) {
      localStorage.removeItem("rememberedPhone")
      localStorage.removeItem("rememberedPassword")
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

      {/* Login Form */}
      <div className="w-full max-w-md space-y-4">
        <form onSubmit={handleLogin} className="space-y-4">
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

          <div className="flex items-center space-x-2">
            <Checkbox
              id="remember"
              checked={rememberMe}
              onCheckedChange={handleRememberMeChange}
              className="border-white/30 data-[state=checked]:bg-yellow-500 data-[state=checked]:border-yellow-500"
            />
            <label htmlFor="remember" className="text-sm text-gray-300 cursor-pointer select-none">
              मलाई सम्झनुहोस् (Remember Me)
            </label>
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-500/20 border border-red-500 text-red-200 px-4 py-3 rounded-xl text-sm">{error}</div>
          )}

          {/* Login Button */}
          <Button
            type="submit"
            disabled={loading}
            className="w-full h-14 bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-slate-900 font-bold text-lg rounded-xl"
          >
            {loading ? "लगइन गर्दै..." : "लगईन गर्नुहोस"}
          </Button>
        </form>

        {/* Register Link */}
        <div className="text-center">
          <Link
            href="/auth/register"
            className="inline-block px-8 py-3 border-2 border-white/30 text-white font-semibold rounded-xl hover:bg-white/10 transition-colors"
          >
            दर्ता गर्नुहोस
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