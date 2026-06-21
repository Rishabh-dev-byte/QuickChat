import mongoose, { Schema } from "mongoose"

const resetTokenSchema = new Schema({
  userId: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  token: {
    type: String,
    required: true,
  },
  expiresAt: {
    type: Date,
    required: true,
    expires: 0, // MongoDB auto-deletes document after expiresAt
  },
})

export const ResetToken = mongoose.model("ResetToken", resetTokenSchema)