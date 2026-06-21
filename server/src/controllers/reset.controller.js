import crypto from "crypto"
import { User } from "../models/user.model.js"
import { ResetToken } from "../models/resetToken.model.js"
import { sendPasswordResetEmail } from "../utils/sendEmail.js"
import ApiError from "../utils/ApiError.js"
import ApiResponse from "../utils/ApiResponse.js"
import { asyncHandler } from "../utils/asyncHandler.js"

export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body

  if (!email) {
    throw new ApiError(400, "email is required")
  }

  const user = await User.findOne({ email })

  if (!user) {
    return res
      .status(200)
      .json(new ApiResponse(200, {}, "if this email exists, a reset link has been sent"))
  }

  await ResetToken.deleteMany({ userId: user._id })

  const rawToken = crypto.randomBytes(32).toString("hex")
  const hashedToken = crypto.createHash("sha256").update(rawToken).digest("hex")

  await ResetToken.create({
    userId: user._id,
    token: hashedToken,
    expiresAt: new Date(Date.now() + 15 * 60 * 1000),
  })

  const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${rawToken}`

  await sendPasswordResetEmail(user.email, resetUrl)

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "if this email exists, a reset link has been sent"))
})

export const resetPassword = asyncHandler(async (req, res) => {
  const { token } = req.params
  const { newPassword } = req.body

  if (!token || !newPassword) {
    throw new ApiError(400, "token and new password are required")
  }

  if (newPassword.length < 8) {
    throw new ApiError(400, "password must be at least 8 characters")
  }

  const hashedToken = crypto.createHash("sha256").update(token).digest("hex")

  const resetToken = await ResetToken.findOne({
    token: hashedToken,
    expiresAt: { $gt: new Date() },
  })

  if (!resetToken) {
    throw new ApiError(400, "invalid or expired reset token")
  }

  const user = await User.findById(resetToken.userId)

  if (!user) {
    throw new ApiError(404, "user not found")
  }

  // same pattern as your changePassword
  const isPasswordCorrect = user.isPasswordCorrect(oldpassword)

      if(!isPasswordCorrect){
        throw new ApiError(400,"invalid old password")
      }

      user.password = newpassword
      await user.save({validateBeforeSave:false})

      return res.status(200).json(new ApiResponse(200,"","password updated successfully"))
})