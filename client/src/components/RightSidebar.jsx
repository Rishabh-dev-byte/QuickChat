import React from "react";
import assets, { imagesDummyData } from "../assets/assets";
import { useAuthContext } from "../context/AuthContext";
import { useChatContext } from "../context/ChatContext";

const RightSidebar = () => {
  const { selectedUsers, setSelectedUser, message } = useChatContext();
  const { logout, onlineUsers } = useAuthContext();
  return (
    selectedUsers && (
      <div
        className={`bg-[#8185B2]/10 text-white w-full h-full relative overflow-y-scroll ${selectedUsers ? "max-md:hidden" : ""}`}
      >
        <div className="flex flex-col pt-16 items-center font-light mx-auto gap-2 text-xs">
          <img
            src={selectedUsers?.avatar || assets.avatar_icon}
            className="w-20 aspect-[1/1] rounded-full"
          />
          <h1 className="px-10 text-xl font-medium mx-auto flex items-center gap-2">
            onlineUsers.includes(String(selectedUsers._id)) ? (
            <p className="w-2 h-2 rounded-full bg-green-500"></p>) : (
            <p className="w-2 h-2 rounded-full bg-grey-500"></p>)
            <p className="w-2 h-2 rounded-full bg-green-500"></p>
            {selectedUsers?.fullName}
          </h1>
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
        <hr className="border-[#ffffff50] my-4"></hr>
        <div className="px-5 text-xs ">
          <p>Media</p>
          <div className="mt-2 max-h-200 overflow-y-auto grid grid-cols-2 gap-4 opacity-80 mb-2">
            {message
              .filter((msg) => msg.image)
              .map((msg, index) => (
                <div
                  key={index}
                  onClick={() => window.open(msg.image)}
                  className="cursor-pointer rounded"
                >
                  <img src={msg.image} className="h-full rounded-md" />
                </div>
              ))}
          </div>
        </div>
        <div
          className="flex absolute fixed bottom-5 left-190 transform -translate-x-1/2 bg-gradient-to-r from-purple-400 to-violet-600 
      text-white border-none text-sm  font-light py-2 px-20 rounded-full cursor-pointer"
        >
          <button onClick={logout} className="cursor-pointer">
            Logout
          </button>
        </div>
      </div>
    )
  );
};

export default RightSidebar;
