import { asyncHandler } from "../utils/asyncHandler.js";
import { uploadOnCloudinary } from "../utils/Cloudinary.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import { Group } from "../models/group.model.js";
import { groupMessage } from "../models/groupMessage.model.js";
import { io, userSocketMap } from "../app.js";

export const createGroup = asyncHandler(async (req, res) => {
  const { name, members } = req.body;
  const admin = req.user._id;

  if (!name) {
    throw new ApiError(400, "group name is required");
  }
  if (!members || members.length === 0) {
    throw new ApiError(400, "atleast one member is required");
  }

  const parsedMembers =
    typeof members === "string" ? JSON.parse(members) : members;
  const allMembers = [...new Set([...parsedMembers, admin.toString()])];

  const avatarLocalPath = req.file?.path;
  let avatarUrl = "";

  if (avatarLocalPath) {
    const avatar = await uploadOnCloudinary(avatarLocalPath);
    if (avatar?.url) {
      avatarUrl = avatar.url.replace("http://", "https://");
    }
  }

  const group = await Group.create({
    name,
    avatar: avatarUrl,
    members: allMembers,
    admin,
  });

  const populatedGroup = await Group.findById(group._id)
    .populate("members", "-password -refreshToken")
    .populate("admin", "-password -refreshToken");

  res
    .status(201)
    .json(new ApiResponse(201, populatedGroup, "group created successfully"));
});

export const getMyGroup = asyncHandler(async (req, res) => {
  const myGroup = await Group.find({ members: req.user._id })
    .populate("members", "-password -refreshToken")
    .populate("admin", "-password -refreshToken")
    .sort({ updatedAt: -1 });

  return res
    .status(200)
    .json(new ApiResponse(200, myGroup, "group fetched successfully"));
});

export const sendGroupMessage = asyncHandler(async (req, res) => {
 
  const { text } = req.body;

  const group = await Group.findById(req.params.groupId);
  if (!group) {
    throw new ApiError(400, "group not found");
  }

  let groupMsg = {
    seenBy: [req.user._id],
  };

  if (text) groupMsg.text = text;
  
  
  const imageLocalPath = req.file?.path;
  
  if (imageLocalPath) {
    const img = await uploadOnCloudinary(imageLocalPath);
    if (img?.url) {
      groupMsg.image = img.url.replace("http://", "https://");
    }
  }

  const createdMsg = await groupMessage.create({
    ...groupMsg,
    groupId: group._id,
    senderId: req.user._id,
  });

  if (!createdMsg) {
    throw new ApiError(400, "msg not sent in group");
  }

  const populatedMsg = await groupMessage
    .findById(createdMsg._id)
    .populate("senderId", "fullName avatar");

  group.members.forEach((memberId) => {
    const memberStr = memberId.toString();
    if (memberStr !== req.user._id.toString()) {
      const memberSocketId = userSocketMap[memberStr];
      if (memberSocketId) {
        io.to(memberSocketId).emit("groupMessage", populatedMsg);
      }
    }
  });

  res
    .status(200)
    .json(
      new ApiResponse(200, populatedMsg, "msg sent to the grp successfully"),
    );
});

export const getGroupMsg = asyncHandler(async (req, res) => {
  const { groupId } = req.params;

  const group = await Group.findById(groupId);
  if (!group) {
    throw new ApiError(400, "group not found");
  }

  if (!group.members.includes(req.user._id)) {
    throw new ApiError(400, "you cannot access this group");
  }

  const messages = await groupMessage
    .find({ groupId })
    .populate("senderId", "fullName avatar")
    .sort({ createdAt: 1 });

  await groupMessage.updateMany(
    { groupId, seenBy: { $ne: req.user._id } },
    { $push: { seenBy: req.user._id } },
  );

  return res
    .status(200)
    .json(new ApiResponse(200, messages, "messages fetched successfully"));
});

export const addMember = asyncHandler(async (req, res) => {
  const { groupId } = req.params;
  const { userId } = req.body;
  const adminId = req.user._id;

  const group = await Group.findById(groupId);
  if (!group) throw new ApiError(400, "group not found");

  if (group.admin.toString() !== adminId.toString()) {
    throw new ApiError(403, "only admin can add members");
  }

  if (group.members.includes(userId)) {
    throw new ApiError(400, "user is already in this group");
  }

  group.members.push(userId);
  await group.save({ validateBeforeSave: false });

  const updatedGroup = await Group.findById(groupId)
    .populate("members", "-password -refreshToken")
    .populate("admin", "-password -refreshToken");

  return res
    .status(200)
    .json(new ApiResponse(200, updatedGroup, "member added successfully"));
});

export const removeMember = asyncHandler(async (req, res) => {
  const { groupId } = req.params;
  const { userId } = req.body;
  const adminId = req.user._id;

  const group = await Group.findById(groupId);
  if (!group) throw new ApiError(400, "group not found");

  if (group.admin.toString() !== adminId.toString()) {
    throw new ApiError(403, "only admin can remove members");
  }

  if (group.admin.toString() === userId) {
    throw new ApiError(400, "admin cannot be removed");
  }

  group.members = group.members.filter(
  (m) => m && m.toString() !== userId.toString()
);
  await group.save({ validateBeforeSave: false });

  const updatedGroup = await Group.findById(groupId)
    .populate("members", "-password -refreshToken")
    .populate("admin", "-password -refreshToken");

  return res
    .status(200)
    .json(new ApiResponse(200, updatedGroup, "member removed successfully"));
});

export const updateGroup = asyncHandler(async (req, res) => {
  const { groupId } = req.params;
  const { name } = req.body;
  const adminId = req.user._id;
  const avatarLocalPath = req.file?.path;

  const group = await Group.findById(groupId);
  if (!group) throw new ApiError(400, "group not found");

  if (group.admin.toString() !== adminId.toString()) {
    throw new ApiError(403, "only admin can update group");
  }

  const updtGrp = {};
  if (name) updtGrp.name = name;

  if (avatarLocalPath) {
    const avatar = await uploadOnCloudinary(avatarLocalPath);
    if (avatar?.url) {
      updtGrp.avatar = avatar.url.replace("http://", "https://");
    }
  }

  const updatedGroup = await Group.findByIdAndUpdate(
    groupId,
    { $set: updtGrp },
    { new: true },
  )
    .populate("members", "-password -refreshToken")
    .populate("admin", "-password -refreshToken");

  return res
    .status(200)
    .json(new ApiResponse(200, updatedGroup, "group updated successfully"));
});

export const deleteGroup = asyncHandler(async (req, res) => {
  const { groupId } = req.params;
  const adminId = req.user._id;

  const group = await Group.findById(groupId);
  if (!group) throw new ApiError(404, "group not found");

  if (group.admin.toString() !== adminId.toString()) {
    throw new ApiError(403, "only admin can delete group");
  }

  await Group.findByIdAndDelete(groupId);
  await groupMessage.deleteMany({ groupId });

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "group deleted successfully"));
});

export const leaveGroup = asyncHandler(async (req, res) => {
  const { groupId } = req.params;
  const userId = req.user._id;

  const group = await Group.findById(groupId);
  if (!group) throw new ApiError(404, "group not found");

  if (group.admin.toString() === userId.toString()) {
    throw new ApiError(
      400,
      "admin cannot leave — transfer admin or delete group",
    );
  }

  group.members = group.members.filter(
    (m) => m.toString() !== userId.toString(),
  );
  await group.save();

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "left group successfully"));
});
