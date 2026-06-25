import { createContext, useContext, useEffect, useState, useRef } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import io from "socket.io-client";
axios.defaults.withCredentials = true // frontend must say: "I want to send cookies"

const backendUrl = import.meta.env.VITE_BACKEND_URL;   // axios base
const socketUrl = import.meta.env.VITE_SOCKET_URL;     // socket.io

if (!backendUrl) console.error("VITE_BACKEND_URL is not set!");

axios.defaults.baseURL = backendUrl;

export const AuthContext = createContext();

export const AuthContextProvider = ({ children }) => {
  const [authUser, setAuthUser] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [socket, setSocket] = useState(null);
  const socketRef = useRef(null) 
  


    useEffect(() => {
    const interceptor = axios.interceptors.response.use(
      (response) => response,

      async (error) => {
        const originalRequest = error.config;

        if (
          error.response?.status === 401 &&
          error.response?.data?.message === "ACCESS_TOKEN_EXPIRED" &&
          !originalRequest._retry
        ) {
          originalRequest._retry = true;

          try {
            // refresh token cookie is sent automatically
            await axios.post("/users/refresh");

            // retry original request — new access token cookie is set
            return axios(originalRequest);
          } catch (refreshError) {
            // refresh token expired — force logout
            setAuthUser(null);
            setOnlineUsers([]);
            if (socket) socket.disconnect();
            toast.error("Session expired, please log in again");
            return Promise.reject(refreshError);
          }
        }

        return Promise.reject(error);
      }
    );

    return () => axios.interceptors.response.eject(interceptor);
  }, []);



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

  //CHECK AUTH ON LOAD
  useEffect(() => {
    checkAuth()
  }, []);

  //  SOCKET CONNECTION (ONLY AFTER AUTH)
 useEffect(() => {
  if (!authUser?._id) {
    // if user logs out, disconnect socket
    if (socketRef.current) {
      socketRef.current.disconnect()
      socketRef.current = null
      setSocket(null)
    }
    return
  }

  // if socket already exists and connected, don't create new one
  if (socketRef.current?.connected) return

  // disconnect old socket if exists but not connected
  if (socketRef.current) {
    socketRef.current.disconnect()
    socketRef.current = null
  }

  const newSocket = io(socketUrl, {
    withCredentials: true
  })

  socketRef.current = newSocket
  setSocket(newSocket)

  newSocket.on("getOnlineUsers", (users) => {
    setOnlineUsers(users)
    console.log("ONLINE USERS:", users)
  })

  newSocket.on("connect", () => {
    console.log("Socket connected:", newSocket.id)
  })

  newSocket.on("connect_error", (err) => {
    console.log("Socket error:", err.message)
  })

  return () => {
    newSocket.disconnect()
    socketRef.current = null
  }
}, [authUser?._id]) // ← change dependency to authUser?._id not authUser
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
