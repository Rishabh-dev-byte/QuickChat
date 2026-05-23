import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import http from "http";
import { Server } from "socket.io";
import connectDB from "./db/index.js";


import dotenv from "dotenv"

dotenv.config({ path:'./.env'})// It loads environment variables from your .env file into process.env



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

// SOCKET CONNECTION
io.on("connection", (socket) => {
  console.log(" HANDSHAKE:", socket.handshake.auth);

  const userId = socket.handshake.auth?.userId;

  
  if (!userId) {
    console.log("❌ No userId, ignoring connection");
    return;
  }

  console.log("New socket connected:", socket.id, "User:", userId);

  // store user
  userSocketMap[userId] = socket.id;

  // send online users to all
  io.emit("getOnlineUsers", Object.keys(userSocketMap));

  // disconnect
  socket.on("disconnect", () => {
    console.log("User disconnected:", userId);

    delete userSocketMap[userId];

    io.emit("getOnlineUsers", Object.keys(userSocketMap));
  });
});

//middlewares
app.use(
  cors({
    origin:process.env.FRONTEND_URL,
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

connectDB().then(()=>{
    server.listen(process.env.PORT,()=>{
        console.log(`server is running on port ${process.env.PORT}`)
    })
})

.catch((error)=>{
    console.log("mongoDB connection failed",error)
})
