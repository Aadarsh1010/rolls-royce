// In-memory database simulation with localStorage persistence
import type {
  User,
  InvestmentPlan,
  UserInvestment,
  Transaction,
  RechargeRequest,
  WithdrawalRequest,
  Referral,
  ESewaConfig,
  UserAccountStatus,
  TreasureCode,
  TreasureRedemption,
} from "./types"

// Initialize default investment plans
export const defaultPlans: InvestmentPlan[] = [
  {
    id: "plan-1",
    name: "Special Product -01",
    nameNepali: "विशेष उत्पादन -01",
    price: 300,
    dailyProfit: 50,
    duration: 120,
    maxPurchases: 1,
    image: "/rolls-royce-phantom-luxury-car-front-view-black-el.jpg",
  },
  {
    id: "plan-2",
    name: "Product 02",
    nameNepali: "उत्पाद 02",
    price: 600,
    dailyProfit: 120,
    duration: 120,
    maxPurchases: 1,
    image: "/rolls-royce-ghost-luxury-car-side-view-white-premi.jpg",
  },
  {
    id: "plan-3",
    name: "Product 03",
    nameNepali: "उत्पाद 03",
    price: 1000,
    dailyProfit: 210,
    duration: 120,
    maxPurchases: 1,
    image: "/rolls-royce-cullinan-luxury-suv-black-premium-eleg.jpg",
  },
  {
    id: "plan-4",
    name: "Product 04",
    nameNepali: "उत्पाद 04",
    price: 2000,
    dailyProfit: 440,
    duration: 120,
    maxPurchases: 1,
    image: "/rolls-royce-wraith-luxury-coupe-silver-sporty-eleg.jpg",
  },
  {
    id: "plan-5",
    name: "Product 05",
    nameNepali: "उत्पाद 05",
    price: 5000,
    dailyProfit: 1150,
    duration: 120,
    maxPurchases: 1,
    image: "/rolls-royce-dawn-luxury-convertible-blue-elegant-p.jpg",
  },
  {
    id: "plan-6",
    name: "Product 06",
    nameNepali: "उत्पाद 06",
    price: 10000,
    dailyProfit: 2500,
    duration: 120,
    maxPurchases: 1,
    image: "/rolls-royce-spectre-electric-luxury-car-purple-mod.jpg",
  },
  {
    id: "plan-7",
    name: "Product 07",
    nameNepali: "उत्पाद 07",
    price: 20000,
    dailyProfit: 5500,
    duration: 120,
    maxPurchases: 1,
    image: "/rolls-royce-phantom-extended-luxury-limousine-blac.jpg",
  },
  {
    id: "plan-8",
    name: "Product 08",
    nameNepali: "उत्पाद 08",
    price: 50000,
    dailyProfit: 15000,
    duration: 120,
    maxPurchases: 1,
    image: "/rolls-royce-boat-tail-ultra-luxury-bespoke-car-blu.jpg",
  },
]

// Database helper functions
export class Database {
  private static getFromStorage<T>(key: string, defaultValue: T): T {
    if (typeof window === "undefined") return defaultValue
    const data = localStorage.getItem(key)
    return data ? JSON.parse(data) : defaultValue
  }

  private static saveToStorage<T>(key: string, data: T): void {
    if (typeof window === "undefined") return
    localStorage.setItem(key, JSON.stringify(data))
  }

  // Users
  static getUsers(): User[] {
    return this.getFromStorage<User[]>("users", [])
  }

  static saveUsers(users: User[]): void {
    this.saveToStorage("users", users)
  }

  static getUserByPhone(phone: string): User | undefined {
    return this.getUsers().find((u) => u.phone === phone)
  }

  static getUserById(id: string): User | undefined {
    return this.getUsers().find((u) => u.id === id)
  }

  static createUser(user: User): void {
    const users = this.getUsers()
    users.push(user)
    this.saveUsers(users)
  }

  static updateUser(userId: string, updates: Partial<User>): void {
    const users = this.getUsers()
    const index = users.findIndex((u) => u.id === userId)
    if (index !== -1) {
      users[index] = { ...users[index], ...updates }
      this.saveUsers(users)
    }
  }

  // Investment Plans
  static getPlans(): InvestmentPlan[] {
    const plans = this.getFromStorage<InvestmentPlan[]>("plans", [])
    return plans.length > 0 ? plans : defaultPlans
  }

  // User Investments
  static getUserInvestments(userId: string): UserInvestment[] {
    const investments = this.getFromStorage<UserInvestment[]>("investments", [])
    return investments.filter((inv) => inv.userId === userId)
  }

  static createInvestment(investment: UserInvestment): void {
    const investments = this.getFromStorage<UserInvestment[]>("investments", [])
    investments.push(investment)
    this.saveToStorage("investments", investments)
  }

  static updateInvestment(investmentId: string, updates: Partial<UserInvestment>): void {
    const investments = this.getFromStorage<UserInvestment[]>("investments", [])
    const index = investments.findIndex((inv) => inv.id === investmentId)
    if (index !== -1) {
      investments[index] = { ...investments[index], ...updates }
      this.saveToStorage("investments", investments)
    }
  }

  // Transactions
  static getTransactions(userId: string): Transaction[] {
    const transactions = this.getFromStorage<Transaction[]>("transactions", [])
    return transactions
      .filter((t) => t.userId === userId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  }

  static getPendingRechargeAmount(userId: string): number {
    const transactions = this.getFromStorage<Transaction[]>("transactions", [])
    return transactions
      .filter((t) => t.userId === userId && t.type === "recharge" && t.status === "pending")
      .reduce((sum, transaction) => sum + transaction.amount, 0)
  }

  static createTransaction(transaction: Transaction): void {
    const transactions = this.getFromStorage<Transaction[]>("transactions", [])
    transactions.push(transaction)
    this.saveToStorage("transactions", transactions)
  }

  static updateTransactionStatus(transactionId: string, status: "pending" | "approved" | "rejected"): void {
    const transactions = this.getFromStorage<Transaction[]>("transactions", [])
    const index = transactions.findIndex((t) => t.id === transactionId)
    if (index !== -1) {
      transactions[index].status = status
      this.saveToStorage("transactions", transactions)
    }
  }

  // Recharge Requests
  static getRechargeRequests(): RechargeRequest[] {
    return this.getFromStorage<RechargeRequest[]>("rechargeRequests", [])
  }

  static createRechargeRequest(request: RechargeRequest): void {
    const requests = this.getRechargeRequests()
    requests.push(request)
    this.saveToStorage("rechargeRequests", requests)
  }

  static updateRechargeRequest(requestId: string, updates: Partial<RechargeRequest>): void {
    const requests = this.getRechargeRequests()
    const index = requests.findIndex((r) => r.id === requestId)
    if (index !== -1) {
      requests[index] = { ...requests[index], ...updates }
      this.saveToStorage("rechargeRequests", requests)
    }
  }

  // Withdrawal Requests
  static getWithdrawalRequests(): WithdrawalRequest[] {
    return this.getFromStorage<WithdrawalRequest[]>("withdrawalRequests", [])
  }

  static createWithdrawalRequest(request: WithdrawalRequest): void {
    const requests = this.getWithdrawalRequests()
    requests.push(request)
    this.saveToStorage("withdrawalRequests", requests)
  }

  static updateWithdrawalRequest(requestId: string, updates: Partial<WithdrawalRequest>): void {
    const requests = this.getWithdrawalRequests()
    const index = requests.findIndex((r) => r.id === requestId)
    if (index !== -1) {
      requests[index] = { ...requests[index], ...updates }
      this.saveToStorage("withdrawalRequests", requests)
    }
  }

  // Referrals
  static getReferrals(referrerId: string): Referral[] {
    const referrals = this.getFromStorage<Referral[]>("referrals", [])
    return referrals.filter((r) => r.referrerId === referrerId)
  }

  static createReferral(referral: Referral): void {
    const referrals = this.getFromStorage<Referral[]>("referrals", [])
    referrals.push(referral)
    this.saveToStorage("referrals", referrals)
  }

  static updateReferral(referralId: string, updates: Partial<Referral>): void {
    const referrals = this.getFromStorage<Referral[]>("referrals", [])
    const index = referrals.findIndex((r) => r.id === referralId)
    if (index !== -1) {
      referrals[index] = { ...referrals[index], ...updates }
      this.saveToStorage("referrals", referrals)
    }
  }

  // Daily Sign-in Functionality
  static canClaimDailySignIn(userId: string): boolean {
    const user = this.getUserById(userId)
    if (!user) return false

    if (!user.lastDailySignIn) return true

    const lastSignIn = new Date(user.lastDailySignIn)
    const today = new Date()

    // Check if last sign-in was on a different day
    return (
      lastSignIn.getDate() !== today.getDate() ||
      lastSignIn.getMonth() !== today.getMonth() ||
      lastSignIn.getFullYear() !== today.getFullYear()
    )
  }

  static claimDailySignIn(userId: string): boolean {
    if (!this.canClaimDailySignIn(userId)) {
      return false
    }

    const user = this.getUserById(userId)
    if (!user) return false

    // Update user balance and last sign-in date
    this.updateUser(userId, {
      balance: user.balance + 5,
      withdrawableBalance: user.withdrawableBalance + 5,
      lastDailySignIn: new Date().toISOString(),
    })

    // Create transaction record
    this.createTransaction({
      id: `txn-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      userId,
      type: "signup_bonus",
      amount: 5,
      status: "approved",
      createdAt: new Date().toISOString(),
      description: "दैनिक साइन-इन बोनस",
    })

    return true
  }

  // eSewa configuration methods
  static getESewaConfig(): ESewaConfig | null {
    return this.getFromStorage<ESewaConfig | null>("esewaConfig", null)
  }

  static saveESewaConfig(config: ESewaConfig): void {
    this.saveToStorage("esewaConfig", config)
  }

  // Methods for admin
  static getAllUsers(): User[] {
    return this.getUsers()
  }

  static getAllInvestments(): UserInvestment[] {
    return this.getFromStorage<UserInvestment[]>("investments", [])
  }

  // Treasure Codes
  static getTreasureCodes(): TreasureCode[] {
    return this.getFromStorage<TreasureCode[]>("treasureCodes", [])
  }

  static getActiveTreasureCode(): TreasureCode | null {
    const codes = this.getTreasureCodes()
    const now = new Date()
    const activeCode = codes.find((code) => code.isActive && new Date(code.expiresAt) > now)
    return activeCode || null
  }

  static createTreasureCode(code: TreasureCode): void {
    const codes = this.getTreasureCodes()
    // Deactivate all previous codes
    codes.forEach((c) => (c.isActive = false))
    codes.push(code)
    this.saveToStorage("treasureCodes", codes)
  }

  static deactivateTreasureCode(codeId: string): void {
    const codes = this.getTreasureCodes()
    const index = codes.findIndex((c) => c.id === codeId)
    if (index !== -1) {
      codes[index].isActive = false
      this.saveToStorage("treasureCodes", codes)
    }
  }

  // Treasure Redemptions
  static getTreasureRedemptions(): TreasureRedemption[] {
    return this.getFromStorage<TreasureRedemption[]>("treasureRedemptions", [])
  }

  static getRecentRedemptions(limit = 10): TreasureRedemption[] {
    const redemptions = this.getTreasureRedemptions()
    return redemptions
      .sort((a, b) => new Date(b.redeemedAt).getTime() - new Date(a.redeemedAt).getTime())
      .slice(0, limit)
  }

  static hasUserRedeemedCode(userId: string, codeId: string): boolean {
    const redemptions = this.getTreasureRedemptions()
    return redemptions.some((r) => r.userId === userId && r.codeId === codeId)
  }

  static redeemTreasureCode(userId: string, codeId: string, userPhone: string): { success: boolean; amount?: number } {
    // Check if user already redeemed this code
    if (this.hasUserRedeemedCode(userId, codeId)) {
      return { success: false }
    }

    // Generate random amount between 5 and 15
    const amount = Math.floor(Math.random() * 11) + 5 // Random number between 5-15

    // Create redemption record
    const redemption: TreasureRedemption = {
      id: `redemption-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      userId,
      codeId,
      amount,
      redeemedAt: new Date().toISOString(),
      userPhone,
    }

    const redemptions = this.getTreasureRedemptions()
    redemptions.push(redemption)
    this.saveToStorage("treasureRedemptions", redemptions)

    // Update user balance
    const user = this.getUserById(userId)
    if (user) {
      this.updateUser(userId, {
        balance: user.balance + amount,
        withdrawableBalance: user.withdrawableBalance + amount,
      })

      // Create transaction
      this.createTransaction({
        id: `txn-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        userId,
        type: "signup_bonus",
        amount,
        status: "approved",
        createdAt: new Date().toISOString(),
        description: `खजाना पेटी बोनस`,
      })
    }

    return { success: true, amount }
  }

  // Method to update user account status
  static updateUserAccountStatus(userId: string, status: UserAccountStatus): void {
    const users = this.getUsers()
    const index = users.findIndex((u) => u.id === userId)
    if (index !== -1) {
      users[index] = { ...users[index], accountStatus: status }
      this.saveUsers(users)
    }
  }

  static processDailyEarnings(): void {
    const investments = this.getFromStorage<UserInvestment[]>("investments", [])
    const plans = this.getPlans()
    const now = new Date()
    now.setHours(0, 0, 0, 0)

    investments.forEach((investment) => {
      if (investment.status !== "active") return

      const plan = plans.find((p) => p.id === investment.planId)
      if (!plan) return

      // Check if investment has expired
      const expiryDate = new Date(investment.expiryDate)
      if (now >= expiryDate) {
        this.updateInvestment(investment.id, { status: "completed" })
        return
      }

      // Check if earnings should be credited today
      const lastEarned = new Date(investment.lastEarnedDate)
      lastEarned.setHours(0, 0, 0, 0)

      const daysSinceLastEarning = Math.floor((now.getTime() - lastEarned.getTime()) / (1000 * 60 * 60 * 24))

      if (daysSinceLastEarning >= 1) {
        // Credit daily profit
        const earnings = plan.dailyProfit * daysSinceLastEarning
        const user = this.getUserById(investment.userId)

        if (user) {
          this.updateUser(user.id, {
            balance: user.balance + earnings,
            withdrawableBalance: user.withdrawableBalance + earnings,
          })

          // Update investment
          this.updateInvestment(investment.id, {
            totalEarned: investment.totalEarned + earnings,
            lastEarnedDate: now.toISOString(),
          })

          // Create transaction
          this.createTransaction({
            id: `txn-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            userId: user.id,
            type: "earning",
            amount: earnings,
            status: "approved",
            createdAt: now.toISOString(),
            description: `${plan.nameNepali} बाट दैनिक कमाई (${daysSinceLastEarning} दिन)`,
          })
        }
      }
    })
  }

  static purchaseInvestmentPlan(
    userId: string,
    planId: string,
  ): { success: boolean; message: string; investment?: UserInvestment } {
    const user = this.getUserById(userId)
    const plan = this.getPlans().find((p) => p.id === planId)

    if (!user) {
      return { success: false, message: "प्रयोगकर्ता फेला परेन" }
    }

    if (!plan) {
      return { success: false, message: "योजना फेला परेन" }
    }

    // Check account status
    if (user.accountStatus === "frozen" || user.accountStatus === "suspended" || user.accountStatus === "banned") {
      return { success: false, message: "तपाईंको खाता प्रतिबन्धित छ" }
    }

    // Check if user has sufficient balance
    if (user.balance < plan.price) {
      return { success: false, message: "तपाईंको ब्यालेन्स अपर्याप्त छ। कृपया रिचार्ज गर्नुहोस्।" }
    }

    // Check if user already has this plan
    const existingInvestments = this.getUserInvestments(userId)
    const activePlanInvestment = existingInvestments.find((inv) => inv.planId === planId && inv.status === "active")

    if (activePlanInvestment) {
      return { success: false, message: "तपाईंले यो योजना पहिले नै खरिद गर्नुभएको छ" }
    }

    // Create investment
    const investmentId = `inv-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    const purchaseDate = new Date()
    const expiryDate = new Date(purchaseDate)
    expiryDate.setDate(expiryDate.getDate() + plan.duration)

    const nextEarningTime = new Date(purchaseDate)
    nextEarningTime.setHours(nextEarningTime.getHours() + 24)

    const newInvestment: UserInvestment = {
      id: investmentId,
      userId: user.id,
      planId: plan.id,
      purchaseDate: purchaseDate.toISOString(),
      expiryDate: expiryDate.toISOString(),
      totalEarned: 0,
      lastEarnedDate: purchaseDate.toISOString(),
      nextEarningTime: nextEarningTime.toISOString(),
      status: "active",
    }

    this.createInvestment(newInvestment)

    // Deduct balance
    const newBalance = user.balance - plan.price
    const newWithdrawableBalance = Math.max(0, user.withdrawableBalance - plan.price)

    this.updateUser(user.id, {
      balance: newBalance,
      withdrawableBalance: newWithdrawableBalance,
    })

    // Create transaction
    this.createTransaction({
      id: `txn-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      userId: user.id,
      type: "investment",
      amount: -plan.price,
      status: "approved",
      createdAt: new Date().toISOString(),
      description: `${plan.nameNepali} खरिद`,
    })

    return {
      success: true,
      message: "योजना सफलतापूर्वक खरिद गरियो!",
      investment: newInvestment,
    }
  }

  static processTimedEarnings(): void {
    const investments = this.getFromStorage<UserInvestment[]>("investments", [])
    const plans = this.getPlans()
    const now = new Date()

    investments.forEach((investment) => {
      if (investment.status !== "active") return

      const plan = plans.find((p) => p.id === investment.planId)
      if (!plan) return

      // Check if investment has expired
      const expiryDate = new Date(investment.expiryDate)
      if (now >= expiryDate) {
        this.updateInvestment(investment.id, { status: "completed" })
        return
      }

      // Check if it's time to credit earnings
      const nextEarningTime = new Date(investment.nextEarningTime)

      if (now >= nextEarningTime) {
        // Credit daily profit
        const user = this.getUserById(investment.userId)

        if (user) {
          this.updateUser(user.id, {
            balance: user.balance + plan.dailyProfit,
            withdrawableBalance: user.withdrawableBalance + plan.dailyProfit,
          })

          const newNextEarningTime = new Date(now)
          newNextEarningTime.setHours(newNextEarningTime.getHours() + 24)

          // Update investment
          this.updateInvestment(investment.id, {
            totalEarned: investment.totalEarned + plan.dailyProfit,
            lastEarnedDate: now.toISOString(),
            nextEarningTime: newNextEarningTime.toISOString(),
          })

          // Create transaction
          this.createTransaction({
            id: `txn-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            userId: user.id,
            type: "earning",
            amount: plan.dailyProfit,
            status: "approved",
            createdAt: new Date().toISOString(),
            description: `${plan.nameNepali} बाट दैनिक कमाई`,
          })
        }
      }
    })
  }
}
