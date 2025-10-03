"use client"

import { useState, useEffect } from "react"

interface CountdownTimerProps {
  targetTime: string
  onComplete?: () => void
}

export function CountdownTimer({ targetTime, onComplete }: CountdownTimerProps) {
  const [timeLeft, setTimeLeft] = useState<{
    hours: number
    minutes: number
    seconds: number
    isExpired: boolean
  }>({ hours: 0, minutes: 0, seconds: 0, isExpired: false })

  useEffect(() => {
    const calculateTimeLeft = () => {
      const target = new Date(targetTime).getTime()
      const now = new Date().getTime()
      const difference = target - now

      if (difference <= 0) {
        setTimeLeft({ hours: 0, minutes: 0, seconds: 0, isExpired: true })
        if (onComplete) {
          onComplete()
        }
        return
      }

      const hours = Math.floor(difference / (1000 * 60 * 60))
      const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60))
      const seconds = Math.floor((difference % (1000 * 60)) / 1000)

      setTimeLeft({ hours, minutes, seconds, isExpired: false })
    }

    calculateTimeLeft()
    const interval = setInterval(calculateTimeLeft, 1000)

    return () => clearInterval(interval)
  }, [targetTime, onComplete])

  if (timeLeft.isExpired) {
    return (
      <div className="flex items-center justify-center gap-2 bg-green-500/20 border border-green-500/30 rounded-lg p-3">
        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
        <span className="text-green-400 text-sm font-semibold">नाफा जम्मा भयो!</span>
      </div>
    )
  }

  return (
    <div className="bg-slate-700/50 rounded-lg p-3">
      <p className="text-gray-400 text-xs text-center mb-2">अर्को नाफा प्राप्त गर्न बाँकी समय</p>
      <div className="flex items-center justify-center gap-2">
        <div className="bg-slate-800 rounded-lg px-3 py-2 min-w-[60px] text-center">
          <div className="text-yellow-400 text-2xl font-bold">{String(timeLeft.hours).padStart(2, "0")}</div>
          <div className="text-gray-500 text-xs">घण्टा</div>
        </div>
        <div className="text-yellow-400 text-2xl font-bold">:</div>
        <div className="bg-slate-800 rounded-lg px-3 py-2 min-w-[60px] text-center">
          <div className="text-yellow-400 text-2xl font-bold">{String(timeLeft.minutes).padStart(2, "0")}</div>
          <div className="text-gray-500 text-xs">मिनेट</div>
        </div>
        <div className="text-yellow-400 text-2xl font-bold">:</div>
        <div className="bg-slate-800 rounded-lg px-3 py-2 min-w-[60px] text-center">
          <div className="text-yellow-400 text-2xl font-bold">{String(timeLeft.seconds).padStart(2, "0")}</div>
          <div className="text-gray-500 text-xs">सेकेन्ड</div>
        </div>
      </div>
    </div>
  )
}
