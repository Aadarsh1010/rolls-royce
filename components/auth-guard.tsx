"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { getCurrentUser } from "@/lib/auth"

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const checkAuth = () => {
      const user = getCurrentUser()
      if (!user) {
        // User is not authenticated, redirect to login
        router.push("/auth/login")
        setIsAuthenticated(false)
      } else {
        // User is authenticated
        setIsAuthenticated(true)
      }
      // Only set loading to false after we've determined auth status
      if (isLoading) {
        setIsLoading(false)
      }
    }

    // Check auth status on mount
    checkAuth()

    // Listen for storage changes (in case of logout in another tab)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === "currentUser") {
        // If currentUser was removed (logout), redirect to login
        if (e.newValue === null) {
          router.push("/auth/login")
          setIsAuthenticated(false)
        } else {
          // If currentUser was added (login), update auth status
          setIsAuthenticated(true)
        }
      }
    }

    // Listen for storage changes using addEventListener
    window.addEventListener("storage", handleStorageChange)
    
    // Also check authentication status periodically as a fallback
    const interval = setInterval(checkAuth, 1000)
    
    // Cleanup listener
    return () => {
      window.removeEventListener("storage", handleStorageChange)
      clearInterval(interval)
    }
  }, [router, isLoading])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-white text-xl">लोड गर्दै...</div>
      </div>
    )
  }

  // If not authenticated, don't render children
  if (!isAuthenticated) {
    return null
  }

  return <>{children}</>
}