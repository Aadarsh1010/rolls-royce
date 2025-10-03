"use client"

import { useRouter } from "next/navigation"
import { cn } from "@/lib/utils"

interface BottomNavProps {
  active: "home" | "income" | "share" | "mine"
}

export function BottomNav({ active }: BottomNavProps) {
  const router = useRouter()

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-slate-900/95 backdrop-blur-sm border-t border-white/10 z-50">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-4 h-14 md:h-16">
          <button
            onClick={() => router.push("/dashboard")}
            className={cn(
              "flex flex-col items-center justify-center gap-0.5 md:gap-1 transition-colors",
              active === "home" ? "text-yellow-500" : "text-gray-400 hover:text-white",
            )}
          >
            <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
              />
            </svg>
            <span className="text-[10px] md:text-xs">मुख्य पृष्ठ</span>
          </button>

          <button
            onClick={() => router.push("/income")}
            className={cn(
              "flex flex-col items-center justify-center gap-0.5 md:gap-1 transition-colors",
              active === "income" ? "text-yellow-500" : "text-gray-400 hover:text-white",
            )}
          >
            <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
              />
            </svg>
            <span className="text-[10px] md:text-xs">आयदानी</span>
          </button>

          <button
            onClick={() => router.push("/share")}
            className={cn(
              "flex flex-col items-center justify-center gap-0.5 md:gap-1 transition-colors",
              active === "share" ? "text-yellow-500" : "text-gray-400 hover:text-white",
            )}
          >
            <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
              />
            </svg>
            <span className="text-[10px] md:text-xs">साझा गर्नुहोस</span>
          </button>

          <button
            onClick={() => router.push("/mine")}
            className={cn(
              "flex flex-col items-center justify-center gap-0.5 md:gap-1 transition-colors",
              active === "mine" ? "text-yellow-500" : "text-gray-400 hover:text-white",
            )}
          >
            <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
              />
            </svg>
            <span className="text-[10px] md:text-xs">मेरो</span>
          </button>
        </div>
      </div>
    </div>
  )
}
