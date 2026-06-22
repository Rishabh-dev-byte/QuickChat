import { Resend } from "resend"

const resend = new Resend(process.env.RESEND_API_KEY)

export const sendPasswordResetEmail = async (email, resetUrl) => {
  await resend.emails.send({
    from: "QuickChat <onboarding@resend.dev>", // use this until you verify a domain
    to: email,
    subject: "Reset your QuickChat password",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #7c3aed;">QuickChat Password Reset</h2>
        <p>You requested to reset your password. Click the button below:</p>
        <a href="${resetUrl}" 
           style="display: inline-block; padding: 12px 24px; background-color: #7c3aed; 
                  color: white; text-decoration: none; border-radius: 8px; margin: 16px 0;">
          Reset Password
        </a>
        <p style="color: #666; font-size: 14px;">This link expires in <strong>15 minutes</strong>.</p>
        <p style="color: #666; font-size: 14px;">If you didn't request this, ignore this email.</p>
      </div>
    `,
  })
}