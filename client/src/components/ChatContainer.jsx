import React, { useState } from "react";
import assets, { messagesDummyData } from "../assets/assets";
import { formatMessageTime } from "../lib/utils";
import { useAuthContext } from "../context/AuthContext";
import { useChatContext } from "../context/ChatContext";
import { useEffect } from "react";

const ChatContainer = ({ onOpenInfo }) => {
  const { authUser, onlineUsers } = useAuthContext();
  const {
    message,
    getMessages,
    sendMessage,
    selectedUsers,
    setSelectedUser,
    selectedGroup,
    setSelectedGroup,
    groupMessages,
    sendGrpMsg,
    leaveGroup,
    deleteGroup,
  } = useChatContext();

  const [msgs, setMsg] = useState("");
  const [img, setImg] = useState("");

  const handleMessage = async () => {
    if (!msgs && !img) return;
    if (selectedUsers) {
      if (!img) {
        await sendMessage(selectedUsers._id, { text: msgs });
      } else {
        const formData = new FormData();
        formData.append("text", msgs);
        formData.append("image", img);
        await sendMessage(selectedUsers._id, formData);
      }
    } else if (selectedGroup) {
      if (!img) {
        await sendGrpMsg(selectedGroup._id, { text: msgs });
      } else {
        const formData = new FormData();
        formData.append("text", msgs);
        formData.append("image", img);
        await sendGrpMsg(selectedGroup._id, formData);
      }
    }

    setMsg("");
    setImg("");
  };
  if (!selectedUsers && !selectedGroup) {
    return (
      <div
        className="flex flex-col justify-center items-center text-gray-500 relative
      bg-white/10 max-md:hidden"
      >
        <img src={assets.logo_icon} alt="" className="max-w-15" />
        <p className="text-lg text-white font-medium">Chat Anytime,Anywhere</p>
      </div>
    );
  }
  const activeMessages = selectedGroup ? groupMessages : message;

  return (
    <div className="h-full overflow-scroll relative backdrop-blur-lg">
      {/* header */}
      <div className="flex gap-3 py-4 mx-3 items-center">
        {selectedUsers ? (
          <>
            <img
              src={selectedUsers?.avatar || assets.profile_martin}
              alt=""
              className="w-8 rounded-full"
            />
            <p className="text-amber-50 text-lg flex-1 flex items-center gap-2">
              {selectedUsers?.fullName}
              {onlineUsers?.includes(String(selectedUsers._id)) ? (
                <span className="w-2 h-2 rounded-full inline-block bg-green-500" />
              ) : (
                <span className="w-2 h-2 rounded-full inline-block bg-gray-500" />
              )}
            </p>
          </>
        ) : (
          <>
            <div className="w-8 h-8 rounded-full bg-violet-500/30 flex items-center justify-center text-sm font-bold flex-shrink-0">
              {selectedGroup?.avatar ? (
                <img
                  src={selectedGroup.avatar}
                  alt=""
                  className="w-full h-full rounded-full object-cover"
                />
              ) : (
                selectedGroup?.name.charAt(0).toUpperCase()
              )}
            </div>
            <div className="flex-1">
              <p className="text-amber-50 text-lg">{selectedGroup?.name}</p>
              <p className="text-gray-400 text-lg">
                {selectedGroup?.members?.length} members
              </p>
            </div>
          </>
        )}
        {/* back button */}
        <img
          src={assets.arrow_icon}
          onClick={() => {
            if (selectedUsers) setSelectedUser(null);
            if (selectedGroup) setSelectedGroup(null);
          }}
          alt=""
          className="md:hidden max-w-7 cursor-pointer"
        />

        <img
          src={assets.help_icon}
          alt=""
          className="max-md:hidden max-w-5 cursor-pointer"
        />

        <button
          type="button"
          onClick={onOpenInfo}
          aria-label="Chat info"
          className="md:hidden p-2 -mr-2 cursor-pointer"
        >
          <img src={assets.help_icon} alt="" className="w-5" />
        </button>
      </div>
      {/* chat area */}
      <div className="flex flex-col h-[calc(100%-120px)] overflow-y-scroll p-3 pb-6">
        {(activeMessages || []).map((msg, index) => {
          const isMe = msg.senderId?._id
            ? msg.senderId._id === authUser?._id
            : msg.senderId === authUser?._id;

          const senderName = msg.senderId?.fullName || selectedUsers?.fullName;
          const senderAvatar = msg.senderId?.avatar || selectedUsers?.avatar;

          return (
            <div
              key={index}
              className={`flex items-end gap-2 justify-end ${!isMe && "flex-row-reverse"}`}
            >
              {msg.image ? (
                <img
                  src={msg.image}
                  alt=""
                  className="max-w-[230px] border border-gray-500 rounded-lg overflow-hidden mb-8"
                />
              ) : (
                <div className="mb-8">
                  {selectedGroup && !isMe && (
                    <p className="text-violet-400 text-xs mb-1">{senderName}</p>
                  )}
                  <p
                    className={`p-2 max-w-[200px] md:text-sm font-light rounded-lg break-all bg-violet-500/30 text-white ${isMe ? "rounded-br-none" : "rounded-bl-none"}`}
                  >
                    {msg.text}
                  </p>
                </div>
              )}
              <div className="text-centre text-xs">
                <img
                  src={isMe ? authUser?.avatar : senderAvatar}
                  className="w-7 rounded-full"
                  alt=""
                />
                <p className="text-gray-500">
                  {formatMessageTime(msg.createdAt)}
                </p>
              </div>
            </div>
          );
        })}
      </div>
      <div className="absolute bottom-0 left-0 right-0 flex items-center gap-3 p-3">
        <div className="flex-1 flex bg-gray-100/12 px-2 items-center rounded-full gap-2">
          <input
            type="text"
            value={msgs}
            onChange={(e) => setMsg(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleMessage();
            }}
            placeholder="message"
            className="flex-1 text-sm p-3 border-none rounded-lg outline-none text-white placeholder-gray-400"
          />
          <input
            onChange={(e) => setImg(e.target.files[0])}
            type="file"
            id="image"
            accept="image/png, image/jpeg"
            hidden
          />

          <label htmlFor="image">
            <img
              src={assets.gallery_icon}
              className="w-5 mr-2 cursor-pointer"
              alt="upload"
            />
          </label>
        </div>
        <img
          onClick={handleMessage}
          src={assets.send_button}
          className="w-7 cursor-pointer"
          alt="send"
        />
      </div>
    </div>
  );
};

export default ChatContainer;
