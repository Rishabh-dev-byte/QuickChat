import { createContext, useContext, useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import io from "socket.io-client";

const backendUrl = import.meta.env.VITE_BACKEND_URL;   // axios base
const socketUrl = import.meta.env.VITE_SOCKET_URL;     // socket.io

if (!backendUrl) console.error("VITE_BACKEND_URL is not set!");

axios.defaults.baseURL = backendUrl;

export const AuthContext = createContext();

export const AuthContextProvider = ({ children }) => {
  const [authUser, setAuthUser] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [socket, setSocket] = useState(null);

  //CHECK AUTH (runs on app load)
  const checkAuth = async () => {
    try {
      const { data } = await axios.get("/users/getuser");

      if (data.success) {
        setAuthUser(data.data);
      }
    } catch (error) {
      console.log("Auth check failed:", error.message);
    }
  };

  // LOGIN
  const login = async (state, credentials) => {
    try {
      const { data } = await axios.post(`/users/${state}`, credentials);

      if (data.success) {
        const accessToken = data.data.accessToken;

        // store token
        localStorage.setItem("token", accessToken);

        // attach token globally
        axios.defaults.headers.common["Authorization"] =
          `Bearer ${accessToken}`;

        setAuthUser(data.data.loggedInUser);

        toast.success(data.data.message);
      } else {
        toast.error(data.data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  //  LOGOUT
  const logout = async () => {
    try {
      await axios.post("/users/logout");

      localStorage.removeItem("token");
      delete axios.defaults.headers.common["Authorization"];

      setAuthUser(null);
      setOnlineUsers([]);

      if (socket) socket.disconnect();

      toast.success("Logged out successfully");
    } catch (error) {
      toast.error(error.message);
    }
  };

  //  UPDATE PROFILE
  const updateprofile = async (formData) => {
    try {
      const { data } = await axios.patch("/users/updateprofile", formData);

      if (data.success) {
        setAuthUser(data.data);
        toast.success("Profile updated");
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  //  SET TOKEN + CHECK AUTH ON LOAD
  useEffect(() => {
    const storedToken = localStorage.getItem("token");

    if (storedToken) {
      axios.defaults.headers.common["Authorization"] = `Bearer ${storedToken}`;
    }

    checkAuth()
  }, []);

  //  SOCKET CONNECTION (ONLY AFTER AUTH)
 useEffect(() => {
  if (!authUser || !authUser._id) return; // VERY IMPORTANT

 const newSocket = io(socketUrl, {
  auth: { userId: authUser._id },
  transports: ["polling", "websocket"],
});
  setSocket(newSocket);

 newSocket.on("getOnlineUsers", (users) => {
    setOnlineUsers(users);
    console.log("ONLINE USERS:", users);
});
  return () => newSocket.disconnect();
}, [authUser]);

  const value = {
    axios,
    authUser,
    onlineUsers,
    socket,
    login,
    logout,
    updateprofile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuthContext = () => {
  return useContext(AuthContext);
};
