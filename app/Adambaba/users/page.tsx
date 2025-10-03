"use client"

import { useState, useEffect } from "react"
import { Database } from "@/lib/db"
import type { User, UserAccountStatus } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Eye, EyeOff, Lock, Unlock, Ban, UserCheck } from "lucide-react"

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([])
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [showPassword, setShowPassword] = useState(false)

  useEffect(() => {
    loadUsers()
  }, [])

  const loadUsers = () => {
    const allUsers = Database.getAllUsers()
    setUsers(allUsers)
  }

  const handleStatusChange = (userId: string, newStatus: UserAccountStatus) => {
    Database.updateUserAccountStatus(userId, newStatus)
    loadUsers()
    if (selectedUser?.id === userId) {
      const updatedUser = Database.getUserById(userId)
      if (updatedUser) setSelectedUser(updatedUser)
    }
    alert(`User account status updated to ${newStatus}`)
  }

  const calculateTotalEarnings = (userId: string): number => {
    const transactions = Database.getTransactions(userId)
    return transactions
      .filter((t) => t.type === "earning" || t.type === "referral_bonus" || t.type === "signup_bonus")
      .filter((t) => t.status === "approved")
      .reduce((sum, t) => sum + t.amount, 0)
  }

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString)
    const month = date.getMonth() + 1
    const day = date.getDate()
    const year = date.getFullYear()
    return `${month}/${day}/${year}`
  }

  const getStatusColor = (status: UserAccountStatus) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800"
      case "frozen":
        return "bg-blue-100 text-blue-800"
      case "suspended":
        return "bg-yellow-100 text-yellow-800"
      case "banned":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-white mb-8">Users</h2>

      <div className="bg-white rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Mobile
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Balance
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Withdrawable
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Total Earnings
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Joined
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {users.map((user) => (
                <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 text-sm text-gray-900">{user.phone}</td>

                  <td className="px-6 py-4 text-sm text-gray-900">Rs {user.balance.toFixed(0)}</td>

                  <td className="px-6 py-4 text-sm text-gray-900">Rs {user.withdrawableBalance.toFixed(0)}</td>

                  <td className="px-6 py-4 text-sm text-gray-900">Rs {calculateTotalEarnings(user.id).toFixed(0)}</td>

                  <td className="px-6 py-4 text-sm">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(user.accountStatus || "active")}`}
                    >
                      {user.accountStatus || "active"}
                    </span>
                  </td>

                  <td className="px-6 py-4 text-sm text-gray-900">{formatDate(user.createdAt)}</td>

                  <td className="px-6 py-4 text-sm">
                    <Button size="sm" variant="outline" onClick={() => setSelectedUser(user)} className="text-xs">
                      View Details
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selectedUser && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <h3 className="text-2xl font-bold text-gray-900">User Details</h3>
                <button
                  onClick={() => {
                    setSelectedUser(null)
                    setShowPassword(false)
                  }}
                  className="text-gray-400 hover:text-gray-600 text-2xl"
                >
                  ×
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {/* Basic Information */}
              <div className="space-y-4">
                <h4 className="text-lg font-semibold text-gray-900">Basic Information</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500">Phone Number</p>
                    <p className="text-base font-medium text-gray-900">{selectedUser.phone}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">User ID</p>
                    <p className="text-base font-medium text-gray-900">{selectedUser.id}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Referral Code</p>
                    <p className="text-base font-medium text-gray-900">{selectedUser.referralCode}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Joined Date</p>
                    <p className="text-base font-medium text-gray-900">{formatDate(selectedUser.createdAt)}</p>
                  </div>
                </div>
              </div>

              {/* Password Section */}
              <div className="space-y-4">
                <h4 className="text-lg font-semibold text-gray-900">Password</h4>
                <div className="flex items-center gap-3">
                  <div className="flex-1 bg-gray-50 rounded-lg p-3 font-mono text-sm">
                    {showPassword ? selectedUser.password : "••••••••••"}
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setShowPassword(!showPassword)}
                    className="flex items-center gap-2"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    {showPassword ? "Hide" : "Show"}
                  </Button>
                </div>
              </div>

              {/* Financial Information */}
              <div className="space-y-4">
                <h4 className="text-lg font-semibold text-gray-900">Financial Information</h4>
                <div className="grid grid-cols-3 gap-4">
                  <div className="bg-blue-50 rounded-lg p-4">
                    <p className="text-sm text-blue-600 mb-1">Total Balance</p>
                    <p className="text-2xl font-bold text-blue-900">Rs {selectedUser.balance.toFixed(0)}</p>
                  </div>
                  <div className="bg-green-50 rounded-lg p-4">
                    <p className="text-sm text-green-600 mb-1">Withdrawable</p>
                    <p className="text-2xl font-bold text-green-900">
                      Rs {selectedUser.withdrawableBalance.toFixed(0)}
                    </p>
                  </div>
                  <div className="bg-purple-50 rounded-lg p-4">
                    <p className="text-sm text-purple-600 mb-1">Total Earnings</p>
                    <p className="text-2xl font-bold text-purple-900">
                      Rs {calculateTotalEarnings(selectedUser.id).toFixed(0)}
                    </p>
                  </div>
                </div>
              </div>

              {/* Account Status */}
              <div className="space-y-4">
                <h4 className="text-lg font-semibold text-gray-900">Account Status</h4>
                <div className="flex items-center gap-3 mb-4">
                  <span className="text-sm text-gray-600">Current Status:</span>
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(selectedUser.accountStatus || "active")}`}
                  >
                    {selectedUser.accountStatus || "active"}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <Button
                    onClick={() => handleStatusChange(selectedUser.id, "active")}
                    disabled={selectedUser.accountStatus === "active"}
                    className="flex items-center gap-2 bg-green-600 hover:bg-green-700"
                  >
                    <UserCheck className="h-4 w-4" />
                    Activate
                  </Button>
                  <Button
                    onClick={() => handleStatusChange(selectedUser.id, "frozen")}
                    disabled={selectedUser.accountStatus === "frozen"}
                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700"
                  >
                    <Lock className="h-4 w-4" />
                    Freeze
                  </Button>
                  <Button
                    onClick={() => handleStatusChange(selectedUser.id, "suspended")}
                    disabled={selectedUser.accountStatus === "suspended"}
                    className="flex items-center gap-2 bg-yellow-600 hover:bg-yellow-700"
                  >
                    <Unlock className="h-4 w-4" />
                    Suspend
                  </Button>
                  <Button
                    onClick={() => handleStatusChange(selectedUser.id, "banned")}
                    disabled={selectedUser.accountStatus === "banned"}
                    className="flex items-center gap-2 bg-red-600 hover:bg-red-700"
                  >
                    <Ban className="h-4 w-4" />
                    Ban
                  </Button>
                </div>

                <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-600">
                    <strong>Active:</strong> User can use all features normally
                    <br />
                    <strong>Frozen:</strong> User cannot make transactions temporarily
                    <br />
                    <strong>Suspended:</strong> User cannot login temporarily
                    <br />
                    <strong>Banned:</strong> User is permanently blocked
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
