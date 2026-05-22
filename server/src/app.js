import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import http from "http";
import { Server } from "socket.io";

const app = express();

// ✅ create HTTP server (IMPORTANT)
export const server = http.createServer(app);

// ✅ socket.io setup
export const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    credentials: true,
  },
});

// ✅ online users map
export const userSocketMap = {};

// ✅ SOCKET CONNECTION
io.on("connection", (socket) => {
  console.log("🔥 HANDSHAKE:", socket.handshake.auth);

  const userId = socket.handshake.auth?.userId;

  // ❌ don't kill immediately, just ignore
  if (!userId) {
    console.log("❌ No userId, ignoring connection");
    return;
  }

  console.log("✅ New socket connected:", socket.id, "User:", userId);

  // store user
  userSocketMap[userId] = socket.id;

  // send online users to all
  io.emit("getOnlineUsers", Object.keys(userSocketMap));

  // disconnect
  socket.on("disconnect", () => {
    console.log("❌ User disconnected:", userId);

    delete userSocketMap[userId];

    io.emit("getOnlineUsers", Object.keys(userSocketMap));
  });
});

// ✅ middlewares
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

app.use(express.json({ limit: "4mb" }));
app.use(cookieParser());

// ✅ routes
import userRouter from "./routes/user.route.js";
import messageRouter from "./routes/message.route.js";

app.use("/api/v1/users", userRouter);
app.use("/api/v1/messages", messageRouter);

// ✅ START SERVER (MOST IMPORTANT)
