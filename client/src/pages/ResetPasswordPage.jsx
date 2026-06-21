import { useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import axios from "axios"
import toast from "react-hot-toast"
import assets from "../assets/assets"

const ResetPasswordPage = () => {
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)
  const { token } = useParams()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match")
      return
    }

    setLoading(true)

    try {
      const { data } = await axios.post(`/api/v1/auth/reset-password/${token}`, { newPassword })

      if (data.success) {
        setDone(true)
        toast.success("Password reset successfully!")
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Invalid or expired link")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-cover bg-center flex items-center justify-center gap-8 backdrop-blur-2xl sm:justify-evenly max-sm:flex-col">
      <img src={assets.logo_big} alt="" className="max-w-50" />

      <form
        onSubmit={handleSubmit}
        className="border-2 bg-white/8 text-white border-gray-500 p-6 flex flex-col gap-6 rounded-lg shadow-lg"
      >
        <h2 className="font-bold">Reset Password</h2>

        {done ? (
          // show after successful reset
          <div className="flex flex-col gap-4">
            <p className="text-sm text-gray-400">
              Your password has been reset successfully.
            </p>
            <button
              type="button"
              onClick={() => navigate("/login")}
              className="py-3 bg-gradient-to-r from-purple-400 to-violet-600 text-white rounded-md cursor-pointer"
            >
              Go to Login
            </button>
          </div>
        ) : (
          <>
            <p className="text-sm text-gray-400">
              Enter your new password below.
            </p>
            <input
              type="password"
              placeholder="New Password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
              minLength={8}
              className="p-2 border border-gray-500 rounded-md focus:outline-none"
            />
            <input
              type="password"
              placeholder="Confirm New Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              minLength={8}
              className="p-2 border border-gray-500 rounded-md focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading}
              className="py-3 bg-gradient-to-r from-purple-400 to-violet-600 text-white rounded-md cursor-pointer disabled:opacity-50"
            >
              {loading ? "Resetting..." : "Reset Password"}
            </button>
          </>
        )}
      </form>
    </div>
  )
}

export default ResetPasswordPage