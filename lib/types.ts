// Database types for Rolla Earn platform

export interface User {
  id: string
  phone: string
  password: string
  referralCode: string
  referredBy?: string
  balance: number
  withdrawableBalance: number
  lastDailySignIn?: string
  lastWithdrawalDate?: string
  accountStatus: UserAccountStatus
  createdAt: string
}

export interface InvestmentPlan {
  id: string
  name: string
  nameNepali: string
  price: number
  dailyProfit: number
  duration: number // days
  maxPurchases: number
  image: string
}

export interface UserInvestment {
  id: string
  userId: string
  planId: string
  purchaseDate: string
  expiryDate: string
  totalEarned: number
  lastEarnedDate: string
  nextEarningTime: string
  status: "active" | "completed"
}

export interface Transaction {
  id: string
  userId: string
  type: "recharge" | "withdrawal" | "investment" | "earning" | "referral_bonus" | "signup_bonus"
  amount: number
  status: "pending" | "approved" | "rejected"
  createdAt: string
  description: string
  screenshot?: string
}

export interface RechargeRequest {
  id: string
  userId: string
  amount: number
  screenshot: string
  status: "pending" | "approved" | "rejected"
  createdAt: string
  processedAt?: string
}

export interface WithdrawalRequest {
  id: string
  userId: string
  amount: number
  taxAmount: number
  netAmount: number
  bankDetails: BankDetails
  status: "pending" | "approved" | "successful" | "rejected"
  createdAt: string
  processedAt?: string
}

export interface BankDetails {
  accountHolderName: string
  bankType: "esewa" | "bank"
  accountNumber: string
  bankName?: string
}

export interface Referral {
  id: string
  referrerId: string
  referredUserId: string
  bonusAmount: number
  bonusPaid: boolean
  createdAt: string
}

export interface ESewaConfig {
  esewaNumber: string
  accountHolderName: string
  updatedAt: string
}

export type UserAccountStatus = "active" | "frozen" | "suspended" | "banned"

export interface TreasureCode {
  id: string
  code: string
  amount: number
  expiresAt: string
  createdAt: string
  isActive: boolean
}

export interface TreasureRedemption {
  id: string
  userId: string
  codeId: string
  amount: number
  redeemedAt: string
  userPhone: string
}