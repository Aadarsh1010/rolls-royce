"use client"

import { useState, useEffect } from "react"
import { AuthGuard } from "@/components/auth-guard"
import { getCurrentUser } from "@/lib/auth"
import { Database } from "@/lib/db"
import type { User, InvestmentPlan, UserInvestment } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { BottomNav } from "@/components/bottom-nav"
import { logout } from "@/lib/auth"

export default function DashboardPage() {
  return (
    <AuthGuard>
      <DashboardContent />
    </AuthGuard>
  )
}

function DashboardContent() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [plans, setPlans] = useState<InvestmentPlan[]>([])
  const [userInvestments, setUserInvestments] = useState<UserInvestment[]>([])
  const [selectedPlan, setSelectedPlan] = useState<InvestmentPlan | null>(null)
  const [showConfirmDialog, setShowConfirmDialog] = useState(false)
  const [canClaimDaily, setCanClaimDaily] = useState(false)
  const [pendingRecharge, setPendingRecharge] = useState(0)

  const handleLogout = () => {
    if (confirm("के तपाईं लगआउट गर्न चाहनुहुन्छ?")) {
      // Perform logout immediately
      logout()
      
      // Redirect to login page immediately without delay
      router.push("/auth/login")
    }
  }

  useEffect(() => {
    const currentUser = getCurrentUser()
    if (currentUser) {
      if (currentUser.accountStatus === "banned") {
        alert("तपाईंको खाता प्रतिबन्धित गरिएको छ। कृपया समर्थनसँग सम्पर्क गर्नुहोस्।")
        router.push("/auth/login")
        return
      }
      if (currentUser.accountStatus === "suspended") {
        alert("तपाईंको खाता निलम्बित गरिएको छ। कृपया समर्थनसँग सम्पर्क गर्नुहोस्।")
        router.push("/auth/login")
        return
      }

      Database.processTimedEarnings()

      const updatedUser = Database.getUserById(currentUser.id)
      if (updatedUser) {
        setUser(updatedUser)
        setPlans(Database.getPlans())
        setUserInvestments(Database.getUserInvestments(updatedUser.id))
        checkDailySignIn(updatedUser)
        // Get pending recharge amount
        setPendingRecharge(Database.getPendingRechargeAmount(updatedUser.id))
      }
    }

    const interval = setInterval(() => {
      Database.processTimedEarnings()
      const currentUser = getCurrentUser()
      if (currentUser) {
        const updatedUser = Database.getUserById(currentUser.id)
        if (updatedUser) {
          setUser(updatedUser)
          setPlans(Database.getPlans())
          setUserInvestments(Database.getUserInvestments(updatedUser.id))
          // Update pending recharge amount
          setPendingRecharge(Database.getPendingRechargeAmount(updatedUser.id))
          checkDailySignIn(updatedUser)
        }
      }
    }, 10000)

    return () => clearInterval(interval)
  }, [router])

  const checkDailySignIn = (currentUser: User) => {
    if (!currentUser.lastDailySignIn) {
      setCanClaimDaily(true)
      return
    }

    const lastSignIn = new Date(currentUser.lastDailySignIn)
    const today = new Date()
    lastSignIn.setHours(0, 0, 0, 0)
    today.setHours(0, 0, 0, 0)

    setCanClaimDaily(today.getTime() > lastSignIn.getTime())
  }

  const handleDailySignIn = () => {
    if (!user || !canClaimDaily) return

    if (user.accountStatus === "frozen") {
      alert("तपाईंको खाता स्थिर गरिएको छ। कृपया समर्थनसँग सम्पर्क गर्नुहोस्।")
      return
    }

    const dailyBonus = 5
    const newBalance = user.balance + dailyBonus
    const newWithdrawableBalance = user.withdrawableBalance + dailyBonus

    Database.updateUser(user.id, {
      balance: newBalance,
      withdrawableBalance: newWithdrawableBalance,
      lastDailySignIn: new Date().toISOString(),
    })

    Database.createTransaction({
      id: `txn_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
      userId: user.id,
      type: "signup_bonus",
      amount: dailyBonus,
      status: "approved",
      createdAt: new Date().toISOString(),
      description: "दैनिक साइन-इन बोनस",
    })

    setUser({
      ...user,
      balance: newBalance,
      withdrawableBalance: newWithdrawableBalance,
      lastDailySignIn: new Date().toISOString(),
    })
    setCanClaimDaily(false)
    alert("बधाई छ! तपाईंले Rs 5 दैनिक साइन-इन बोनस प्राप्त गर्नुभयो!")
  }

  const handleInvest = (plan: InvestmentPlan) => {
    if (user?.accountStatus === "frozen") {
      alert("तपाईंको खाता स्थिर गरिएको छ। कृपया समर्थनसँग सम्पर्क गर्नुहोस्।")
      return
    }
    if (user?.accountStatus === "suspended") {
      alert("तपाईंको खाता निलम्बित गरिएको छ। कृपया समर्थनसँग सम्पर्क गर्नुहोस्।")
      return
    }

    setSelectedPlan(plan)
    setShowConfirmDialog(true)
  }

  const confirmInvestment = () => {
    if (!user || !selectedPlan) return

    const result = Database.purchaseInvestmentPlan(user.id, selectedPlan.id)

    if (!result.success) {
      alert(result.message)
      setShowConfirmDialog(false)
      return
    }

    const updatedUser = Database.getUserById(user.id)
    if (updatedUser) {
      setUser(updatedUser)
      setUserInvestments(Database.getUserInvestments(updatedUser.id))
    }

    setShowConfirmDialog(false)
    alert(result.message)
  }

  const getPlanProgress = (planId: string) => {
    const investment = userInvestments.find((inv) => inv.planId === planId && inv.status === "active")
    return investment ? 1 : 0
  }

  if (!user) return null

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 pb-20">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-slate-800/50 backdrop-blur-sm border-b border-white/10 p-4 md:p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 md:gap-4">
              <div className="w-10 h-10 md:w-12 md:h-12 rounded-full border-2 border-red-600 flex items-center justify-center">
                <span className="text-red-600 text-lg md:text-xl font-bold">RR</span>
              </div>
              <div>
                <p className="text-white text-xs md:text-sm font-semibold">ID: {user.phone}</p>
                <p className="text-gray-400 text-[10px] md:text-xs">ROLLS-ROYCE MOTOR CARS</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="text-white text-sm md:text-base bg-red-600 hover:bg-red-700 px-3 py-1 md:px-4 md:py-2 rounded-lg transition-colors"
            >
              लगआउट
            </button>
          </div>
        </div>

        {/* Balance Cards */}
        <div className="p-4 md:p-6">
          <div className="bg-gradient-to-br from-blue-900/40 to-blue-800/40 backdrop-blur-sm rounded-2xl p-4 md:p-6 lg:p-8 border border-blue-500/20">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 sm:gap-0">
              <div className="flex-1 w-full sm:w-auto">
                <p className="text-blue-200 text-xs md:text-sm mb-1">उपलब्ध ब्यालेन्स</p>
                <p className="text-white text-2xl md:text-3xl lg:text-4xl font-bold">Rs {user.balance.toFixed(2)}</p>
                {pendingRecharge > 0 && (
                  <p className="text-yellow-400 text-sm mt-1">
                    पेन्डिङ रिचार्ज: Rs {pendingRecharge.toFixed(2)}
                  </p>
                )}
              </div>
              <div className="flex-1 w-full sm:w-auto sm:text-right">
                <p className="text-blue-200 text-xs md:text-sm mb-1">निकासी सक्ने ब्यालेन्स</p>
                <p className="text-white text-2xl md:text-3xl lg:text-4xl font-bold">
                  Rs {user.withdrawableBalance.toFixed(2)}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Daily Sign-in Button */}
        {canClaimDaily && (
          <div className="px-4 md:px-6 mb-4">
            <button
              onClick={handleDailySignIn}
              className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 rounded-2xl p-4 md:p-5 border border-green-500/30 transition-all duration-300 shadow-lg shadow-green-500/20"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 md:gap-4">
                  <div className="w-10 h-10 md:w-12 md:h-12 bg-white/20 rounded-full flex items-center justify-center text-xl md:text-2xl">
                    🎁
                  </div>
                  <div className="text-left">
                    <p className="text-white font-bold text-base md:text-lg">दैनिक साइन-इन</p>
                    <p className="text-green-100 text-xs md:text-sm">आजको बोनस प्राप्त गर्नुहोस्</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-white font-bold text-xl md:text-2xl">+Rs 5</p>
                  <p className="text-green-100 text-[10px] md:text-xs">क्लिक गर्नुहोस्</p>
                </div>
              </div>
            </button>
          </div>
        )}

        {/* Quick Actions */}
        <div className="px-4 md:px-6 mb-6">
          <div className="grid grid-cols-4 md:grid-cols-4 lg:grid-cols-4 gap-2 md:gap-3 lg:gap-4">
            <button
              onClick={() => router.push("/recharge")}
              className="flex flex-col items-center gap-1 md:gap-2 p-3 md:p-4 bg-slate-800/50 rounded-xl border border-white/10 hover:bg-slate-700/50 transition-colors"
            >
              <div className="w-10 h-10 md:w-12 md:h-12 bg-blue-500/20 rounded-lg flex items-center justify-center text-xl md:text-2xl">
                💳
              </div>
              <span className="text-white text-[10px] md:text-xs text-center leading-tight">रिचार्ज गर्नुहोस</span>
            </button>
            <button
              onClick={() => router.push("/treasure")}
              className="flex flex-col items-center gap-1 md:gap-2 p-3 md:p-4 bg-slate-800/50 rounded-xl border border-white/10 hover:bg-slate-700/50 transition-colors"
            >
              <div className="w-10 h-10 md:w-12 md:h-12 bg-yellow-500/20 rounded-lg flex items-center justify-center text-xl md:text-2xl">
                🎁
              </div>
              <span className="text-white text-[10px] md:text-xs text-center leading-tight">खजाना पेटी</span>
            </button>
            <button
              onClick={handleDailySignIn}
              disabled={!canClaimDaily}
              className={`flex flex-col items-center gap-1 md:gap-2 p-3 md:p-4 rounded-xl border transition-colors ${
                canClaimDaily
                  ? "bg-green-500/20 border-green-500/30 hover:bg-green-500/30"
                  : "bg-slate-800/50 border-white/10 opacity-50 cursor-not-allowed"
              }`}
            >
              <div
                className={`w-10 h-10 md:w-12 md:h-12 rounded-lg flex items-center justify-center text-xl md:text-2xl ${
                  canClaimDaily ? "bg-green-500/30" : "bg-green-500/20"
                }`}
              >
                ✓
              </div>
              <span className="text-white text-[10px] md:text-xs text-center leading-tight">दैनिक साइन-इन</span>
              {canClaimDaily && <span className="text-green-400 text-[9px] md:text-[10px] font-bold">+Rs 5</span>}
            </button>
            <button
              onClick={() => router.push("/withdrawal")}
              className="flex flex-col items-center gap-1 md:gap-2 p-3 md:p-4 bg-slate-800/50 rounded-xl border border-white/10 hover:bg-slate-700/50 transition-colors"
            >
              <div className="w-10 h-10 md:w-12 md:h-12 bg-red-500/20 rounded-lg flex items-center justify-center text-xl md:text-2xl">
                ⬇
              </div>
              <span className="text-white text-[10px] md:text-xs text-center leading-tight">निकासी गर्नुहोस</span>
            </button>
          </div>
        </div>

        {/* Investment Plans */}
        <div className="px-4 md:px-6 space-y-4">
          <h2 className="text-white text-base md:text-lg lg:text-xl font-bold">लगानी योजनाहरू</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5 lg:gap-6">
            {plans.map((plan) => {
              const progress = getPlanProgress(plan.id)
              const maxPurchases = plan.maxPurchases

              return (
                <div
                  key={plan.id}
                  className="bg-slate-800/50 backdrop-blur-sm rounded-2xl overflow-hidden border border-white/10"
                >
                  {/* Plan Image */}
                  <div className="relative h-40 md:h-48 lg:h-56 bg-gradient-to-br from-slate-700 to-slate-800">
                    <Image
                      src={plan.image || "/placeholder.svg"}
                      alt={plan.name}
                      fill
                      className="object-cover opacity-60"
                    />
                    <div className="absolute top-3 md:top-4 right-3 md:right-4 bg-yellow-500 text-slate-900 px-3 md:px-4 py-1 rounded-full text-xs md:text-sm font-bold">
                      {plan.nameNepali}
                    </div>
                  </div>

                  {/* Plan Details */}
                  <div className="p-4 md:p-5">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <p className="text-blue-400 text-xs md:text-sm mb-1">उत्पादन मूल्य: Rs {plan.price}</p>
                        <p className="text-green-400 text-sm md:text-base lg:text-lg font-bold">
                          उत्पादनको म्याद सकिने मिति: {plan.duration} दिनहरू
                        </p>
                        <p className="text-yellow-400 text-sm md:text-base lg:text-lg font-bold">
                          दैनिक नाफा: Rs {plan.dailyProfit.toFixed(1)}
                        </p>
                      </div>
                    </div>

                    {/* Progress */}
                    <div className="mb-4">
                      <div className="flex justify-between text-xs md:text-sm mb-2">
                        <span className="text-gray-400">अधीनस्थ:</span>
                        <span className="text-white font-semibold">
                          {progress}/{maxPurchases}
                        </span>
                      </div>
                      <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-yellow-500 to-yellow-600 transition-all duration-300"
                          style={{ width: `${(progress / maxPurchases) * 100}%` }}
                        />
                      </div>
                    </div>

                    {/* Invest Button */}
                    <Button
                      onClick={() => handleInvest(plan)}
                      disabled={progress >= maxPurchases}
                      className="w-full h-11 md:h-12 bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-slate-900 font-bold rounded-xl disabled:opacity-50 disabled:cursor-not-allowed text-sm md:text-base"
                    >
                      {progress >= maxPurchases ? "पूर्ण भयो" : "अहिले लगानी गर्नुहोस"}
                    </Button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Confirm Dialog */}
        {showConfirmDialog && selectedPlan && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-slate-800 rounded-2xl p-5 md:p-6 max-w-sm w-full border border-white/10">
              <h3 className="text-white text-lg md:text-xl font-bold mb-4">लगानी पुष्टि गर्नुहोस्</h3>
              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-sm md:text-base">
                  <span className="text-gray-400">योजना:</span>
                  <span className="text-white font-semibold">{selectedPlan.nameNepali}</span>
                </div>
                <div className="flex justify-between text-sm md:text-base">
                  <span className="text-gray-400">मूल्य:</span>
                  <span className="text-white font-semibold">Rs {selectedPlan.price}</span>
                </div>
                <div className="flex justify-between text-sm md:text-base">
                  <span className="text-gray-400">तपाईंको ब्यालेन्स:</span>
                  <span
                    className={`font-semibold ${user.balance >= selectedPlan.price ? "text-green-400" : "text-red-400"}`}
                  >
                    Rs {user.balance.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between text-sm md:text-base">
                  <span className="text-gray-400">दैनिक नाफा:</span>
                  <span className="text-green-400 font-semibold">Rs {selectedPlan.dailyProfit}</span>
                </div>
                <div className="flex justify-between text-sm md:text-base">
                  <span className="text-gray-400">अवधि:</span>
                  <span className="text-white font-semibold">{selectedPlan.duration} दिन</span>
                </div>
                <div className="flex justify-between text-sm md:text-base">
                  <span className="text-gray-400">कुल कमाई:</span>
                  <span className="text-yellow-400 font-semibold">
                    Rs {(selectedPlan.dailyProfit * selectedPlan.duration).toFixed(2)}
                  </span>
                </div>
              </div>
              <div className="flex gap-3">
                <Button
                  onClick={() => setShowConfirmDialog(false)}
                  className="flex-1 bg-slate-700 hover:bg-slate-600 text-white border border-white/20 h-11 md:h-12 text-sm md:text-base"
                >
                  रद्द गर्नुहोस्
                </Button>
                <Button
                  onClick={confirmInvestment}
                  disabled={user.balance < selectedPlan.price}
                  className="flex-1 bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-slate-900 font-bold disabled:opacity-50 disabled:cursor-not-allowed h-11 md:h-12 text-sm md:text-base"
                >
                  पुष्टि गर्नुहोस्
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Navigation */}
      <BottomNav active="home" />
    </div>
  )
}