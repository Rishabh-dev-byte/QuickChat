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

  const [group, setGroup] = useState([]);
  const [groupMessages, setGroupMessages] = useState([]);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [unseenGroupMessages, setUnseenGroupMessages] = useState({});

  const { axios, socket } = useAuthContext();

  const getUsers = async () => {
    try {
      const { data } = await axios.get("messages/getsidebarusers");
      if (data.success) {
        setUsers(data.data.filteredUsers);
        setUnseenMessage(data.data.unseenMessages);
      }
    } catch (error) {
      console.log(error);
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

  // GROUP FUNCTION

  const getMyGroup = async () => {
    console.log("GET MY GROUP CALLED");
    try {
      const { data } = await axios.get("groups/mygroups");
      console.log("RESPONSE", data);
      if (data.success) {
        setGroup(data.data || []);
      }
    } catch (error) {
      console.log("CANNOT FETCH GROUP", error.response?.data);
      toast.error(error.message);
    }
  };

  const createGroup = async (formData) => {
    console.log("CREATE GROUP CALLED");
    try {
      const { data } = await axios.post("groups/create", formData);
      console.log("RESPONSE", data);
      if (data.success) {
        setGroup((prev) => [...prev, data.data]);
        toast.success("GROUP CREATED SUCCESSFULLY");
      }
    } catch (error) {
      console.log("CANNOT FETCH GROUP", error.response?.data);
      toast.error(error.message);
    }
  };

  const getGroupMsg = async (groupId) => {
    console.log("GET GROUPMSG CALLED");
    try {
      const { data } = await axios.get(`groups/messages/${groupId}`);
      if (data.success) {
        setGroupMessages(data.data || []);
      }
    } catch (error) {
      console.log("CANNOT GET GRP MSG", error);
      toast.error(error.message);
    }
  };

  const sendGrpMsg = async (groupId, formData) => {
    try {
      const { data } = await axios.post(
        `groups/sendmessage/${groupId}`,
        formData,
      );
      if (data.success) {
        setGroupMessages((prev) => [...prev, data.data]);
        toast.success("MSG SENT SUCCESSFULLY");
      } else {
        toast.error(error.message);
      }
    } catch (error) {
      console.log("CANNOT SENT GRP MSG", error);
      toast.error(error.message);
    }
  };

  const addMember = async (groupId, formData) => {
    try {
      const { data } = await axios.post(
        `groups/addmember/${groupId}`,
        formData,
      );
      if (data.success) {
        setGroup((prev) =>
          prev.map((g) => (g._id === groupId ? data.data : g)),
        );
        if (selectedGroup?._id === groupId) {
          setSelectedGroup(data.data);
        }
        toast.success("member added");
      } else {
        toast.error(error.message);
      }
    } catch (error) {
      console.log("CANNOT ADD MEMBER", error);
      toast.error(error.message);
    }
  };

  const removeMember = async (groupId, formData) => {
    try {
      const { data } = await axios.post(
        `groups/removemember/${groupId}`,
        formData,
      );
      if (data.success) {
        setGroup((prev) =>
          prev.map((g) => (g._id === groupId ? data.data : g)),
        );
        if (selectedGroup?._id === groupId) {
          setSelectedGroup(data.data);
        }
        toast.success("member removed");
      } else {
        toast.error(error.message);
      }
    } catch (error) {
      console.log("CANNOT ADD MEMBER", error);
      toast.error(error.message);
    }
  };

  const updateGroup = async (groupId, formData) => {
    try {
      const { data } = await axios.patch(`groups/update/${groupId}`, formData);
      if (data.success) {
        setGroup((prev) =>
          prev.map((g) => (g._id === groupId ? data.data : g)),
        );
        if (selectedGroup?._id === groupId) setSelectedGroup(data.data);
        toast.success("Group updated");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
    }
  };

  const deleteGroup = async (groupId) => {
    try {
      const { data } = await axios.delete(`groups/delete/${groupId}`);
      if (data.success) {
        setGroup((prev) => prev.filter((g) => g._id !== groupId));
        if (selectedGroup?._id === groupId) setSelectedGroup(null);
        toast.success("group deleted");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
    }
  };

  const leaveGroup = async (groupId) => {
    try {
      const { data } = await axios.post(`groups/leave/${groupId}`);
      if (data.success) {
        setGroup((prev) => prev.filter((g) => g._id !== groupId));
        if (selectedGroup?._id === groupId) setSelectedGroup(null);
        toast.success("Left group");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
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

    socket.on("groupMessage", async (newMessage) => {
      if (selectedGroup && newMessage.groupId === selectedGroup._id) {
        setGroupMessages((previousMessage) => [...previousMessage, newMessage]);
      } else {
        setUnseenGroupMessages((previousUnseenGroupMessage) => ({
          ...previousUnseenGroupMessage,
          [newMessage.groupId]: previousUnseenGroupMessage[newMessage.groupId]
            ? previousUnseenGroupMessage[newMessage.groupId] + 1
            : 1,
        }));
      }
    });
  };

  const unsubscribeToMessage = () => {
    if (socket) socket.off("message");
    if (socket) socket.off("groupMessage");
  };

  useEffect(() => {
    subscribeToMessage();
    return () => unsubscribeToMessage();
  }, [socket, selectedUsers, selectedGroup]);

  // ChatContext.jsx
  useEffect(() => {
    console.log("SELECTED USER CHANGED:", selectedUsers);
    if (selectedUsers) {
      getMessages(selectedUsers._id);
       setUnseenMessage((prev) => {
        const updated = { ...prev };
        delete updated[selectedUsers._id];
        return updated;
      });
    } else {
      setMessage([]);
    }
  }, [selectedUsers]);

  useEffect(() => {
    console.log("SELECTED GROUP CHANGED:", selectedUsers);
    if (selectedGroup) {
      getGroupMsg(selectedGroup._id);
      setSelectedUser(null);

      setUnseenGroupMessages((prev) => {
        const updated = { ...prev };
        delete updated[selectedGroup._id];
        return updated;
      });
    } else {
      setGroupMessages([]);
    }
  }, [selectedGroup]);

  const value = {
    group,
    groupMessages,
    selectedGroup,
    setSelectedGroup,
    getMyGroup,
    createGroup,
    getGroupMsg,
    sendGrpMsg,
    addMember,
    removeMember,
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
    updateGroup,
    deleteGroup,
    leaveGroup,
  };
  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
};

export const useChatContext = () => {
  return useContext(ChatContext);
};
