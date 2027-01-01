import React, { useState } from "react";
import assets from "../assets/assets";
import { useAuthContext } from "../context/AuthContext";
import { useChatContext } from "../context/ChatContext";

const RightSidebar = ({ mobileOpen = false, onClose }) => {
  const {
    selectedUsers,
    message,
    selectedGroup,
    groupMessages,
    addMember,
    removeMember,
    updateGroup,
    deleteGroup,
    leaveGroup,
    users,
  } = useChatContext();
  const { logout, onlineUsers, authUser } = useAuthContext();

  const [showAddMember, setShowAddMember] = useState(false);
  const [showUpdateGroup, setShowUpdateGroup] = useState(false);
  const [newGroupName, setNewGroupName] = useState("");
  const [newAvatar, setNewAvatar] = useState(null);

  const isAdmin = selectedGroup?.admin?._id === authUser?._id;

  const handleUpdateGroup = async (e) => {
    e.preventDefault()
    if (!newGroupName && !newAvatar) return

    const formData = new FormData()
    if (newGroupName) formData.append("name", newGroupName)
    if (newAvatar) formData.append("avatar", newAvatar)

    await updateGroup(selectedGroup._id, formData)
    setShowUpdateGroup(false)
    setNewGroupName("")
    setNewAvatar(null)
  }

  if (!selectedUsers && !selectedGroup) return null;

  return (
   <div
  className={`bg-[#8185B2]/10 text-white w-full h-full relative overflow-y-scroll ${
    mobileOpen
      ? "max-md:fixed max-md:inset-0 max-md:z-50 max-md:bg-[#14102a]"
      : "max-md:hidden"
  }`}
>
  {/* sirf mobile pe dikhne wala back button */}
  <button
    type="button"
    onClick={onClose}
    className="md:hidden absolute top-3 left-3 z-10 flex items-center gap-1 rounded-full bg-white/10 px-3 py-1.5 text-sm cursor-pointer"
  >
    ← Back
  </button>

  {/* baaki poora purana content as it is */}

      {/* 1-1 CHAT SIDEBAR */}
      {selectedUsers && (
        <>
          <div className="flex flex-col pt-16 items-center font-light mx-auto gap-2 text-xs">
            <img
              src={selectedUsers?.avatar || assets.avatar_icon}
              className="w-20 aspect-[1/1] rounded-full"
            />
            <h1 className="px-10 text-xl font-medium mx-auto flex items-center gap-2">
              {onlineUsers.includes(String(selectedUsers._id)) ? (
                <p className="w-2 h-2 rounded-full bg-green-500"></p>
              ) : (
                <p className="w-2 h-2 rounded-full bg-gray-500"></p>
              )}
              {selectedUsers?.fullName}
            </h1>
            <p className="mx-auto">{selectedUsers?.bio}</p>
          </div>

          <hr className="border-[#ffffff50] my-4" />

          <div className="px-5 text-xs">
            <p>Media</p>
            <div className="mt-2 max-h-48 overflow-y-auto grid grid-cols-2 gap-4 opacity-80 mb-2">
              {message.filter((msg) => msg.image).map((msg, index) => (
                <div key={index} onClick={() => window.open(msg.image)} className="cursor-pointer rounded">
                  <img src={msg.image} className="h-full rounded-md" />
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* GROUP CHAT SIDEBAR */}
      {selectedGroup && (
        <>
          <div className="flex flex-col pt-10 items-center font-light mx-auto gap-2 text-xs">
            <div className="w-20 h-20 rounded-full bg-violet-500/30 flex items-center justify-center text-2xl font-bold">
              {selectedGroup.avatar ? (
                <img src={selectedGroup.avatar} alt="" className="w-full h-full rounded-full object-cover" />
              ) : (
                selectedGroup.name.charAt(0).toUpperCase()
              )}
            </div>
            <h1 className="text-xl font-medium">{selectedGroup.name}</h1>
            <p className="text-gray-400">{selectedGroup.members?.length} members</p>
            {isAdmin && <p className="text-violet-400 text-xs">You are admin</p>}

            {/* Edit button — sirf admin ke liye */}
            {isAdmin && (
              <button
                onClick={() => setShowUpdateGroup(!showUpdateGroup)}
                className="mt-1 px-4 py-1 rounded-full bg-violet-500/20 text-violet-300 text-xs hover:bg-violet-500/30 transition-colors"
              >
                {showUpdateGroup ? "Cancel" : "Edit Group"}
              </button>
            )}
          </div>

          {/* Update Group Form */}
          {showUpdateGroup && isAdmin && (
            <form onSubmit={handleUpdateGroup} className="px-5 mt-4 flex flex-col gap-3">
              <input
                type="text"
                placeholder={`New name (current: ${selectedGroup.name})`}
                value={newGroupName}
                onChange={(e) => setNewGroupName(e.target.value)}
                className="p-2 rounded-lg bg-[#282142] text-white text-xs border border-gray-600 outline-none"
              />

              {/* Avatar upload */}
              <div className="flex items-center gap-2">
                <label
                  htmlFor="groupAvatar"
                  className="px-3 py-1.5 rounded-lg bg-[#282142] text-gray-400 text-xs border border-gray-600 cursor-pointer hover:bg-white/10"
                >
                  {newAvatar ? newAvatar.name : "Change Avatar"}
                </label>
                <input
                  type="file"
                  id="groupAvatar"
                  accept="image/png, image/jpeg"
                  hidden
                  onChange={(e) => setNewAvatar(e.target.files[0])}
                />
                {newAvatar && (
                  <img
                    src={URL.createObjectURL(newAvatar)}
                    alt="preview"
                    className="w-8 h-8 rounded-full object-cover"
                  />
                )}
              </div>

              <button
                type="submit"
                className="w-full py-2 rounded-lg bg-violet-500 text-white text-xs hover:bg-violet-600 transition-colors"
              >
                Save Changes
              </button>
            </form>
          )}

          <hr className="border-[#ffffff50] my-4" />

          {/* Members List */}
          <div className="px-5">
            <p className="text-xs text-gray-400 mb-3">Members</p>
            <div className="flex flex-col gap-2">
              {selectedGroup.members?.map((member, index) => (
                <div key={index} className="flex items-center gap-2 p-2 rounded-lg bg-white/5">
                  <img
                    src={member.avatar || assets.avatar_icon}
                    alt=""
                    className="w-8 h-8 rounded-full"
                  />
                  <div className="flex-1">
                    <p className="text-sm">{member.fullName}</p>
                    {selectedGroup.admin?._id === member._id && (
                      <p className="text-violet-400 text-xs">Admin</p>
                    )}
                  </div>
                  {isAdmin && member._id !== authUser?._id && member._id !== selectedGroup.admin?._id && (
                    <button
                      onClick={() => removeMember(selectedGroup._id, member._id)}
                      className="text-red-400 text-xs hover:text-red-300"
                    >
                      Remove
                    </button>
                  )}
                </div>
              ))}
            </div>

            {isAdmin && (
              <button
                onClick={() => setShowAddMember(!showAddMember)}
                className="mt-3 w-full py-2 rounded-lg bg-violet-500/20 text-violet-300 text-xs hover:bg-violet-500/30 transition-colors"
              >
                + Add Member
              </button>
            )}

            {showAddMember && (
              <div className="mt-2 flex flex-col gap-2 max-h-48 overflow-y-auto">
                {users
                  .filter((u) => !selectedGroup.members?.find((m) => m._id === u._id))
                  .map((user) => (
                    <div
                      key={user._id}
                      onClick={() => {
                        addMember(selectedGroup._id, user._id);
                        setShowAddMember(false);
                      }}
                      className="flex items-center gap-2 p-2 rounded-lg bg-white/5 cursor-pointer hover:bg-white/10"
                    >
                      <img src={user.avatar || assets.avatar_icon} alt="" className="w-7 h-7 rounded-full" />
                      <p className="text-sm">{user.fullName}</p>
                    </div>
                  ))}
              </div>
            )}
          </div>

          <hr className="border-[#ffffff50] my-4" />

          {/* Group Media */}
          <div className="px-5 text-xs">
            <p className="text-gray-400 mb-2">Media</p>
            <div className="mt-2 max-h-48 overflow-y-auto grid grid-cols-2 gap-4 opacity-80 mb-2">
              {groupMessages.filter((msg) => msg.image).map((msg, index) => (
                <div key={index} onClick={() => window.open(msg.image)} className="cursor-pointer rounded">
                  <img src={msg.image} className="h-full rounded-md" />
                </div>
              ))}
            </div>
          </div>

          <hr className="border-[#ffffff50] my-4" />

          {/* Group Actions */}
          <div className="px-5 flex flex-col gap-2">
            {!isAdmin && (
              <button
                onClick={() => leaveGroup(selectedGroup._id)}
                className="w-full py-2 rounded-lg bg-red-500/20 text-red-400 text-sm hover:bg-red-500/30 transition-colors"
              >
                Leave Group
              </button>
            )}
            {isAdmin && (
              <button
                onClick={() => deleteGroup(selectedGroup._id)}
                className="w-full py-2 rounded-lg bg-red-500/20 text-red-400 text-sm hover:bg-red-500/30 transition-colors"
              >
                Delete Group
              </button>
            )}
          </div>
        </>
      )}

      {/* Logout Button */}
      <div className="px-5 pb-5 mt-4">
        <button
          onClick={logout}
          className="w-full py-2 rounded-full bg-gradient-to-r from-purple-400 to-violet-600 text-white text-sm font-light cursor-pointer hover:opacity-90 transition-opacity"
        >
          Logout
        </button>
      </div>
    </div>
  );
};

export default RightSidebar;