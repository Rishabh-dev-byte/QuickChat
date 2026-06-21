import { Router } from "express"
import { forgotPassword, resetPassword } from "../controllers/reset.controller.js"

const router = Router()

router.route("/forgot-password").post(forgotPassword)
router.route("/reset-password/:token").post(resetPassword)

export default router