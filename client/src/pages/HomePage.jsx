import React from "react";
import Sidebar from "../components/Sidebar";
import ChatContainer from "../components/ChatContainer";
import RightSidebar from "../components/RightSidebar";
import { useChatContext } from "../context/ChatContext";

const HomePage = () => {
  const { selectedUsers, selectedGroup } = useChatContext();
  
  const isSelected = selectedUsers || selectedGroup

  return (
    <div className="border w-full h-screen sm:px-[15%] sm:py-[5%]">
      <div
        className={`backdrop-blur-xl border-2 border-gray-600 rounded-2xl overflow-hidden h-full grid grid-cols-1 ${isSelected ? "md:grid-cols-[1fr_1.5fr_1fr]" : "md:grid-cols-2"}`}
      >
        <Sidebar />
        <ChatContainer />
        <RightSidebar />
      </div>
    </div>
  );
};

export default HomePage;