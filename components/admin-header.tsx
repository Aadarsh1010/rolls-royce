"use client"

import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"

export function AdminHeader() {
  const router = useRouter()

  const handleLogout = () => {
    // Use consistent approach for removing admin auth
    if (typeof window !== "undefined") {
      localStorage.removeItem("adminAuth")
      // Dispatch storage event to notify other components
      window.dispatchEvent(new StorageEvent('storage', {
        key: 'adminAuth',
        newValue: null,
        oldValue: localStorage.getItem('adminAuth'),
        url: window.location.href
      }))
    }
    router.push("/Adambaba/login")
  }

  return (
    <header className="bg-gradient-to-r from-red-600 to-red-700 text-white px-6 py-4 flex justify-between items-center border-b border-white/10 shadow-lg">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full border-2 border-white flex items-center justify-center">
          <span className="text-white text-lg font-bold">A</span>
        </div>
        <h1 className="text-xl font-bold">Admin Panel</h1>
      </div>
      <Button onClick={handleLogout} variant="ghost" className="text-white hover:bg-white/20">
        Logout
      </Button>
    </header>
  )
}