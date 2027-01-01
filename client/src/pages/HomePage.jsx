import React, { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import ChatContainer from "../components/ChatContainer";
import RightSidebar from "../components/RightSidebar";
import { useChatContext } from "../context/ChatContext";

const HomePage = () => {
  const { selectedUsers, selectedGroup } = useChatContext();
  const [showInfo, setShowInfo] = useState(false);

  const isSelected = selectedUsers || selectedGroup;

  useEffect(() => {
    setShowInfo(false);
  }, [selectedUsers?._id, selectedGroup?._id]);

  return (
    <div className="border w-full h-screen sm:px-[4%] lg:px-[8%] xl:px-[12%] sm:py-[3%]">
      <div
        className={`backdrop-blur-xl border-2 border-gray-600 rounded-2xl overflow-hidden h-full grid grid-cols-1 ${
          isSelected ? "md:grid-cols-[1fr_1.5fr_1fr]" : "md:grid-cols-2"
        }`}
      >
        <Sidebar />
        <ChatContainer onOpenInfo={() => setShowInfo(true)} />
        <RightSidebar mobileOpen={showInfo} onClose={() => setShowInfo(false)} />
      </div>
    </div>
  );
};

export default HomePage;