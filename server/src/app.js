import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import http from "http";
import { Server } from "socket.io";
import connectDB from "./db/index.js";
import jwt from "jsonwebtoken";

import dotenv from "dotenv";

dotenv.config({ path: "./.env" }); // It loads environment variables from your .env file into process.env

const app = express();

//create HTTP server
export const server = http.createServer(app);

//socket.io setup
export const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL,
    credentials: true,
  },
});

// online users map
export const userSocketMap = {};

// middleware that runs before every socket connection
io.use((socket, next) => {
  // token can come from cookie or handshake auth
  const token = socket.handshake.headers?.cookie
    ?.split("; ")
    ?.find((c) => c.startsWith("accessToken="))
    ?.split("=")[1];

  if (!token) {
    return next(new Error("Authentication error: no token"));
  }

  try {
    const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
    socket.userId = decoded._id; // attach userId to socket
    next();
  } catch (err) {
    return next(new Error("Authentication error: invalid token"));
  }
});

io.on("connection", (socket) => {
  const userId = socket.userId;
  console.log("New socket connected:", socket.id, "User:", userId);

  userSocketMap[userId] = socket.id;
  io.emit("getOnlineUsers", Object.keys(userSocketMap));

  socket.emit("getOnlineUsers", Object.keys(userSocketMap));

  socket.on("disconnect", () => {
    console.log("User disconnected:", userId);
    delete userSocketMap[userId];
    io.emit("getOnlineUsers", Object.keys(userSocketMap));
  });
});

//middlewares
app.use(
  cors({
    origin: process.env.FRONTEND_URL,
    credentials: true,
  }),
);

app.use(express.json({ limit: "4mb" }));
app.use(cookieParser());

//routes
import userRouter from "./routes/user.route.js";
import messageRouter from "./routes/message.route.js";
import resetRouter from "./routes/reset.route.js";
import groupRouter from "./routes/group.route.js";
app.use("/api/v1/groups", groupRouter);

app.use("/api/v1/auth", resetRouter);

app.use("/api/v1/users", userRouter);
app.use("/api/v1/messages", messageRouter);

connectDB()
  .then(() => {
    server.listen(process.env.PORT, () => {
      console.log(`server is running on port ${process.env.PORT}`);
    });
  })

  .catch((error) => {
    console.log("mongoDB connection failed", error);
  });
