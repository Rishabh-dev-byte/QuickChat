import {Router} from "express"
import { verifyJWT } from "../middlewares/auth.middleware.js"
import { getMessages, getUsersForSidebar, sendMessage, toggleSeen } from "../controllers/message.controller.js"
import { upload } from "../middlewares/multer.middleware.js"
const router = Router();
router.route("/getsidebarusers").get(verifyJWT,getUsersForSidebar)
router.route("/getmessage/:id").get(verifyJWT,getMessages)
router.route("/toggle/:messageId").patch(verifyJWT,toggleSeen)
router.route("/sendmsg/:id").post(verifyJWT, upload.single("image"), sendMessage)



export default router