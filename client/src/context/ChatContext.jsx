import React, { useContext } from "react";
import { useState } from "react";
import { createContext } from "react";
import { useAuthContext } from "./AuthContext";
import { useEffect } from "react";
import toast from "react-hot-toast";

export const ChatContext = createContext();

export const ChatContextProvider = ({ children }) => {
  const [message, setMessage] = useState([]);
  const [users, setUsers] = useState([]);
  const [unseenmessage, setUnseenMessage] = useState({});
  const [selectedUsers, setSelectedUser] = useState(null);

  const { axios, socket } = useAuthContext();

  const getUsers = async () => {
    try {
      const { data } = await axios.get("messages/getsidebarusers");
      if (data.success) {
        setUsers(data.data.filteredUsers);
        setUnseenMessage(data.data.unseenMessages);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  // function to get messages by a particular user
  const getMessages = async (userId) => {
    console.log("GET MESSAGES CALLED:", userId);
    try {
      const { data } = await axios.get(`messages/getmessage/${userId}`);
      console.log("MESSAGES RESPONSE:", data);
      if (data.success) {
        setMessage(data.data || []);
        console.log("MESSAGES SET TO:", data.data);
      }
    } catch (error) {
      console.log("GET MESSAGES ERROR:", error.response?.data);
      toast.error(error.message);
    }
  };

  //function to send messages to a particular user
  const sendMessage = async (userId, formData) => {
    try {
      const { data } = await axios.post(`messages/sendmsg/${userId}`, formData);
      console.log("SEND RESPONSE:", data);
      if (data.success) {
        setMessage((previousMessage) => [...previousMessage, data.data]);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  const subscribeToMessage = () => {
    if (!socket) return;

    socket.on("message", async (newMessage) => {
      if (selectedUsers && newMessage.senderId == selectedUsers._id) {
        newMessage.seen = true;
        setMessage((previousMessage) => [...previousMessage, newMessage]);
        await axios.patch(`messages/toggle/${newMessage._id}`);
      } else {
        setUnseenMessage((previousUnseenMessage) => ({
          ...previousUnseenMessage,
          [newMessage.senderId]: previousUnseenMessage[newMessage.senderId]
            ? previousUnseenMessage[newMessage.senderId] + 1
            : 1,
        }));
      }
    });
  };
  const unsubscribeToMessage = () => {
    if (socket) socket.off("message");
  };

  useEffect(() => {
    subscribeToMessage();
    return () => unsubscribeToMessage();
  }, [socket, selectedUsers]);

  // ChatContext.jsx
  useEffect(() => {
    console.log("SELECTED USER CHANGED:", selectedUsers);
    if (selectedUsers) {
      getMessages(selectedUsers._id);
    } else {
      setMessage([]);
    }
  }, [selectedUsers]);

  const value = {
    message,
    users,
    unseenmessage,
    selectedUsers,
    setUnseenMessage,
    getUsers,
    getMessages,
    sendMessage,
    subscribeToMessage,
    unsubscribeToMessage,
    setSelectedUser,
    setMessage,
  };
  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
};
export const useChatContext = () => {
  return useContext(ChatContext);
};
