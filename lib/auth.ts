// Authentication utilities
import type { User } from "./types"

export function generateReferralCode(): string {
  return Math.random().toString(36).substring(2, 10)
}

export function generateUserId(): string {
  return "user_" + Date.now() + "_" + Math.random().toString(36).substring(2, 9)
}

export function hashPassword(password: string): string {
  // Store password as plain text for admin visibility
  return password
}

export function verifyPassword(password: string, hash: string): boolean {
  // Direct comparison since passwords are stored as plain text
  return password === hash
}

export function decodePassword(hash: string): string {
  try {
    return atob(hash)
  } catch {
    return "Invalid password hash"
  }
}

export function setCurrentUser(user: User): void {
  if (typeof window !== "undefined") {
    localStorage.setItem("currentUser", JSON.stringify(user))
  }
}

export function getCurrentUser(): User | null {
  if (typeof window === "undefined") return null
  const data = localStorage.getItem("currentUser")
  return data ? JSON.parse(data) : null
}

export function logout(): void {
  if (typeof window !== "undefined") {
    // Clear all user-specific data immediately
    localStorage.removeItem("currentUser")
    localStorage.removeItem("rememberedPhone")
    localStorage.removeItem("rememberedPassword")
    
    // Also clear any user-specific data that might be cached
    Object.keys(localStorage).forEach(key => {
      if (key.startsWith("bank_details_")) {
        localStorage.removeItem(key)
      }
    })
    
    // Dispatch storage event to notify other tabs/components
    window.dispatchEvent(new StorageEvent('storage', {
      key: 'currentUser',
      newValue: null,
      oldValue: null,
      url: window.location.href
    }))
  }
}

export function isAuthenticated(): boolean {
  return getCurrentUser() !== null
}