import { Router } from "express"
import { verifyJWT } from "../middlewares/auth.middleware.js"
import { upload } from "../middlewares/multer.middleware.js"
import {
  createGroup,
  getMyGroup,       
  sendGroupMessage,
  getGroupMsg,      
  addMember,
  removeMember,
  updateGroup,
  deleteGroup,
  leaveGroup
} from "../controllers/group.controller.js"

const router = Router()

router.route("/create").post(verifyJWT, upload.single("avatar"), createGroup)
router.route("/mygroups").get(verifyJWT, getMyGroup)
router.route("/messages/:groupId").get(verifyJWT, getGroupMsg)
router.route("/sendmessage/:groupId").post(verifyJWT, upload.single("image"), sendGroupMessage)
router.route("/addmember/:groupId").post(verifyJWT, addMember)
router.route("/removemember/:groupId").post(verifyJWT, removeMember)
router.route("/update/:groupId").patch(verifyJWT, upload.single("avatar"), updateGroup)
router.route("/delete/:groupId").delete(verifyJWT, deleteGroup)
router.route("/leave/:groupId").post(verifyJWT, leaveGroup)

export default router

