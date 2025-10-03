"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { Database } from "@/lib/db"
import type { TreasureCode } from "@/lib/types"

export default function AdminTreasurePage() {
  const [duration, setDuration] = useState("6")
  const [currentCode, setCurrentCode] = useState<TreasureCode | null>(null)
  const [allCodes, setAllCodes] = useState<TreasureCode[]>([])

  useEffect(() => {
    loadCodes()
  }, [])

  const loadCodes = () => {
    const active = Database.getActiveTreasureCode()
    const all = Database.getTreasureCodes()
    setCurrentCode(active)
    setAllCodes(all)
  }

  const generateCode = () => {
    const durationHours = Number.parseInt(duration)
    if (!durationHours || durationHours < 1 || durationHours > 24) {
      alert("Duration must be between 1 and 24 hours")
      return
    }

    // Generate random 8-character code
    const code = Math.random().toString(36).substring(2, 10).toUpperCase()
    const expiresAt = new Date()
    expiresAt.setHours(expiresAt.getHours() + durationHours)

    // Amount is not stored in code anymore, will be random 5-15 for each user
    const treasureCode: TreasureCode = {
      id: `treasure-${Date.now()}`,
      code,
      amount: 0, // Not used anymore, random amount generated on redemption
      expiresAt: expiresAt.toISOString(),
      createdAt: new Date().toISOString(),
      isActive: true,
    }

    Database.createTreasureCode(treasureCode)
    loadCodes()
    alert(
      `Code generated: ${code}\n\nShare this code with users. Each user will receive a random amount between Rs 5-15 when they redeem it.`,
    )
  }

  const deactivateCode = (codeId: string) => {
    if (confirm("Are you sure you want to deactivate this code?")) {
      Database.deactivateTreasureCode(codeId)
      loadCodes()
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString("ne-NP")
  }

  const isExpired = (expiresAt: string) => {
    return new Date(expiresAt) < new Date()
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Treasure Chest Management</h1>
        <p className="text-gray-400">Generate and manage treasure chest codes (Users get random Rs 5-15)</p>
      </div>

      {/* Generate New Code */}
      <Card className="p-6 bg-slate-800/50 border-white/10">
        <h2 className="text-xl font-semibold text-white mb-4">Generate New Code</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-gray-400 mb-2">Duration (Hours)</label>
            <Input
              type="number"
              min="1"
              max="24"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              placeholder="Enter duration"
              className="bg-slate-900/50 border-white/10 text-white"
            />
            <p className="text-xs text-gray-500 mt-1">Each user will receive random Rs 5-15 on redemption</p>
          </div>
          <div className="flex items-end">
            <Button
              onClick={generateCode}
              className="w-full bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-slate-900 font-semibold"
            >
              Generate Code
            </Button>
          </div>
        </div>
      </Card>

      {/* Current Active Code */}
      {currentCode && !isExpired(currentCode.expiresAt) && (
        <Card className="p-6 bg-gradient-to-br from-yellow-500/20 to-orange-500/20 border-yellow-500/30">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-white">Active Code</h2>
            <Button onClick={() => deactivateCode(currentCode.id)} variant="destructive" size="sm">
              Deactivate
            </Button>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-gray-300">Code:</span>
              <span className="text-2xl font-bold text-yellow-400 font-mono">{currentCode.code}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-300">Reward:</span>
              <span className="text-xl font-semibold text-white">Rs 5-15 (Random per user)</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-300">Expires At:</span>
              <span className="text-white">{formatDate(currentCode.expiresAt)}</span>
            </div>
          </div>
        </Card>
      )}

      {/* All Codes History */}
      <Card className="p-6 bg-slate-800/50 border-white/10">
        <h2 className="text-xl font-semibold text-white mb-4">Code History</h2>
        <div className="space-y-3">
          {allCodes.length === 0 ? (
            <p className="text-gray-400 text-center py-4">No codes generated yet</p>
          ) : (
            allCodes
              .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
              .map((code) => (
                <div key={code.id} className="flex items-center justify-between p-4 bg-slate-900/50 rounded-lg">
                  <div className="space-y-1">
                    <div className="flex items-center gap-3">
                      <span className="text-lg font-mono font-bold text-white">{code.code}</span>
                      <span className="text-yellow-400 font-semibold">Rs 5-15</span>
                      {code.isActive && !isExpired(code.expiresAt) && (
                        <span className="px-2 py-1 bg-green-500/20 text-green-400 text-xs rounded-full">Active</span>
                      )}
                      {isExpired(code.expiresAt) && (
                        <span className="px-2 py-1 bg-red-500/20 text-red-400 text-xs rounded-full">Expired</span>
                      )}
                      {!code.isActive && !isExpired(code.expiresAt) && (
                        <span className="px-2 py-1 bg-gray-500/20 text-gray-400 text-xs rounded-full">Deactivated</span>
                      )}
                    </div>
                    <div className="text-sm text-gray-400">
                      Created: {formatDate(code.createdAt)} | Expires: {formatDate(code.expiresAt)}
                    </div>
                  </div>
                </div>
              ))
          )}
        </div>
      </Card>
    </div>
  )
}
