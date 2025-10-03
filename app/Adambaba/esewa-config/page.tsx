"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Database } from "@/lib/db"
import type { ESewaConfig } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export default function ESewaConfigPage() {
  const [config, setConfig] = useState<ESewaConfig>({
    esewaNumber: "",
    accountHolderName: "",
    updatedAt: "",
  })
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    const savedConfig = Database.getESewaConfig()
    if (savedConfig) {
      setConfig(savedConfig)
    }
  }, [])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)

    const updatedConfig: ESewaConfig = {
      ...config,
      updatedAt: new Date().toISOString(),
    }

    Database.saveESewaConfig(updatedConfig)
    setConfig(updatedConfig)

    setTimeout(() => {
      setIsSaving(false)
      alert("eSewa configuration updated successfully!")
    }, 500)
  }

  return (
    <div>
      <h2 className="text-3xl font-bold text-white mb-8">eSewa Configuration</h2>

      <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-8 border border-white/10 max-w-2xl">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <Label htmlFor="esewaNumber" className="text-white font-medium">
              eSewa Number
            </Label>
            <Input
              id="esewaNumber"
              type="text"
              placeholder="Enter eSewa number"
              value={config.esewaNumber}
              onChange={(e) => setConfig({ ...config, esewaNumber: e.target.value })}
              required
              className="mt-2 bg-slate-700/50 border-white/20 text-white placeholder:text-gray-500"
            />
          </div>

          <div>
            <Label htmlFor="accountHolderName" className="text-white font-medium">
              Account Holder Name
            </Label>
            <Input
              id="accountHolderName"
              type="text"
              placeholder="Enter account holder name"
              value={config.accountHolderName}
              onChange={(e) => setConfig({ ...config, accountHolderName: e.target.value })}
              required
              className="mt-2 bg-slate-700/50 border-white/20 text-white placeholder:text-gray-500"
            />
          </div>

          <Button
            type="submit"
            disabled={isSaving}
            className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white"
          >
            {isSaving ? "Updating..." : "Update Configuration"}
          </Button>
        </form>

        {config.updatedAt && (
          <p className="mt-4 text-sm text-gray-400">
            Last updated: {new Date(config.updatedAt).toLocaleString("ne-NP")}
          </p>
        )}
      </div>
    </div>
  )
}
