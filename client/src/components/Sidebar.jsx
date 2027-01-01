import React, { useEffect, useState } from "react";
import assets from "../assets/assets";
import { useNavigate } from "react-router-dom";
import { useAuthContext } from "../context/AuthContext";
import { useChatContext } from "../context/ChatContext";

const Sidebar = () => {
  const navigate = useNavigate();
  const { logout, onlineUsers } = useAuthContext();

  const {
    users,
    unseenmessage = {},
    selectedUsers,
    setSelectedUser,
    getUsers,
    group,
    selectedGroup,
    setSelectedGroup,
    unseenGroupMessages = {},
    getMyGroup,
    createGroup,
  } = useChatContext();

  const [input, setInput] = useState("");
  const [activeTab, setActiveTab] = useState("users");
  const [showCreateGroup, setShowCreateGroup] = useState(false);

  const [groupName, setGroupName] = useState("");
  const [selectedMembers, setSelectedMembers] = useState([]);

  const filteredUsers = input
    ? users.filter((user) =>
        user.fullName.toLowerCase().includes(input.toLowerCase()),
      )
    : users;

  const filteredGroups = input
    ? group.filter((g) => g.name.toLowerCase().includes(input.toLowerCase()))
    : group;

  useEffect(() => {
    getUsers();
    getMyGroup();
  }, []);

  const closeModal = () => {
    setShowCreateGroup(false);
    setGroupName("");
    setSelectedMembers([]);
  };

  const handleCreateGroup = async (e) => {
    e.preventDefault();
    if (!groupName || selectedMembers.length === 0) return;

    const formData = new FormData();
    formData.append("name", groupName);
    selectedMembers.forEach((id) => formData.append("members[]", id));

    await createGroup(formData);
    closeModal();
  };

  const toggleMember = (userId) => {
    setSelectedMembers((prev) =>
      prev.includes(userId)
        ? prev.filter((id) => id !== userId)
        : [...prev, userId],
    );
  };

  return (
    <div
      className={`bg-[#8185B2]/10 h-full min-w-0 p-4 lg:p-5 rounded-r-xl overflow-y-auto overflow-x-hidden text-white ${
        selectedUsers || selectedGroup ? "max-md:hidden" : ""
      }`}
    >
      {/* Header */}
      <div className="pb-5">
        <div className="flex items-center justify-between gap-2">
          <img
            src={assets.logo}
            alt="logo"
            className="min-w-0 h-auto max-w-[45%] md:max-w-[110px] xl:max-w-40 object-contain"
          />

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              onClick={() => navigate("/profile")}
              className="px-2.5 py-1.5 text-xs rounded-full bg-[#282142] text-gray-200 cursor-pointer"
            >
              Profile
            </button>
            <button
              onClick={logout}
              className="px-2.5 py-1.5 text-xs rounded-full bg-red-500/20 text-red-400 cursor-pointer"
            >
              Logout
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="flex gap-2 items-center rounded-full bg-[#282142] py-3 px-4 mt-5">
          <img src={assets.search_icon} alt="search" className="w-3" />
          <input
            onChange={(e) => setInput(e.target.value)}
            type="text"
            placeholder="Search..."
            className="bg-transparent text-white text-xs border-none outline-none flex-1 min-w-0"
          />
        </div>

        {/* Tabs */}
        <div className="flex mt-4 gap-2">
          <button
            onClick={() => setActiveTab("users")}
            className={`flex-1 py-1.5 text-xs rounded-full transition-colors cursor-pointer ${
              activeTab === "users"
                ? "bg-violet-500 text-white"
                : "bg-[#282142] text-gray-400"
            }`}
          >
            Chats
          </button>
          <button
            onClick={() => setActiveTab("groups")}
            className={`flex-1 py-1.5 text-xs rounded-full transition-colors cursor-pointer ${
              activeTab === "groups"
                ? "bg-violet-500 text-white"
                : "bg-[#282142] text-gray-400"
            }`}
          >
            Groups
          </button>
        </div>
      </div>

      {/* USERS TAB */}
      {activeTab === "users" && (
        <div className="flex flex-col">
          {filteredUsers.map((user) => (
            <div
              onClick={() => {
                setSelectedUser(user);
                setSelectedGroup(null);
              }}
              key={user._id}
              className={`flex items-center gap-2 p-2 pl-3 pr-10 relative rounded cursor-pointer max-sm:text-sm ${
                selectedUsers?._id === user?._id ? "bg-[#282142]/50" : ""
              }`}
            >
              <img
                src={user?.avatar || assets?.avatar_icon}
                alt=""
                className="w-[35px] shrink-0 aspect-square rounded-full object-cover"
              />
              <div className="flex flex-col leading-5 min-w-0">
                <p className="truncate">{user?.fullName}</p>
                {onlineUsers.includes(String(user._id)) ? (
                  <span className="text-green-400 text-xs">Online</span>
                ) : (
                  <span className="text-gray-400 text-xs">Offline</span>
                )}
              </div>
              {unseenmessage[user._id] > 0 && (
                <p className="absolute top-4 right-3 text-xs h-5 w-5 flex justify-center items-center rounded-full bg-violet-500/50">
                  {unseenmessage[user._id]}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* GROUPS TAB */}
      {activeTab === "groups" && (
        <div className="flex flex-col">
          <button
            onClick={() => setShowCreateGroup(true)}
            className="flex items-center gap-2 p-2 pl-3 mb-2 rounded cursor-pointer bg-violet-500/20 hover:bg-violet-500/30 transition-colors text-sm text-violet-300"
          >
            <span className="text-lg">+</span> New Group
          </button>

          {filteredGroups.map((g) => (
            <div
              onClick={() => {
                setSelectedGroup(g);
                setSelectedUser(null);
              }}
              key={g._id}
              className={`flex items-center gap-2 p-2 pl-3 pr-10 relative rounded cursor-pointer max-sm:text-sm ${
                selectedGroup?._id === g?._id ? "bg-[#282142]/50" : ""
              }`}
            >
              <div className="w-[35px] h-[35px] rounded-full bg-violet-500/30 flex items-center justify-center text-sm font-bold shrink-0">
                {g.avatar ? (
                  <img
                    src={g.avatar}
                    alt=""
                    className="w-full h-full rounded-full object-cover"
                  />
                ) : (
                  g.name.charAt(0).toUpperCase()
                )}
              </div>
              <div className="flex flex-col leading-5 min-w-0">
                <p className="truncate">{g.name}</p>
                <span className="text-gray-400 text-xs">
                  {g.members.length} members
                </span>
              </div>
              {unseenGroupMessages[g._id] > 0 && (
                <p className="absolute top-4 right-3 text-xs h-5 w-5 flex justify-center items-center rounded-full bg-violet-500/50">
                  {unseenGroupMessages[g._id]}
                </p>
              )}
            </div>
          ))}

          {filteredGroups.length === 0 && (
            <p className="text-gray-500 text-xs text-center mt-4">
              No groups yet
            </p>
          )}
        </div>
      )}

      {/* CREATE GROUP MODAL */}
      {showCreateGroup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
          <div className="bg-[#1a1a2e] border border-gray-600 rounded-xl p-5 w-full max-w-sm max-h-[80vh] overflow-y-auto">
            <h2 className="text-white font-semibold mb-4">Create Group</h2>

            <form onSubmit={handleCreateGroup} className="flex flex-col gap-4">
              <input
                type="text"
                placeholder="Group name"
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                className="p-2 rounded-lg bg-[#282142] text-white text-base sm:text-sm border border-gray-600 outline-none"
                required
              />

              <p className="text-gray-400 text-xs">Select members:</p>
              <div className="flex flex-col gap-2 max-h-48 overflow-y-auto">
                {users.map((user) => (
                  <div
                    key={user._id}
                    onClick={() => toggleMember(user._id)}
                    className={`flex items-center gap-2 p-2 rounded-lg cursor-pointer transition-colors ${
                      selectedMembers.includes(user._id)
                        ? "bg-violet-500/30 border border-violet-500/50"
                        : "bg-[#282142]"
                    }`}
                  >
                    <img
                      src={user.avatar || assets.avatar_icon}
                      alt=""
                      className="w-8 h-8 rounded-full shrink-0 object-cover"
                    />
                    <p className="text-sm text-white truncate min-w-0">
                      {user.fullName}
                    </p>
                    {selectedMembers.includes(user._id) && (
                      <span className="ml-auto text-violet-400 text-xs">✓</span>
                    )}
                  </div>
                ))}
              </div>

              <div className="flex gap-2 mt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="flex-1 py-2 rounded-lg bg-gray-700 text-white text-sm cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 rounded-lg bg-violet-500 text-white text-sm cursor-pointer"
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Sidebar;