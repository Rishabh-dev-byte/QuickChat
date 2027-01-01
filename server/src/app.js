import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import http from "http";
import { Server } from "socket.io";
import connectDB from "./db/index.js";
import jwt from "jsonwebtoken";

import dotenv from "dotenv";

dotenv.config({ path: "./.env" }); // It loads environment variables from your .env file into process.env

const app = express(); // creates an express application

//create HTTP server
export const server = http.createServer(app); //Creates a Node.js HTTP server and attaches your Express application to it.

//socket.io server is created here
export const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL,
    credentials: true,
  },
});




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

// online users map
const onlineCount = {}
const getOnlineUsers = () => Object.keys(onlineCount) // for online users tracking

io.on("connection", (socket) => {
  const userId = socket.userId
  socket.join(userId) 

  onlineCount[userId] = (onlineCount[userId] || 0) + 1
  io.emit("getOnlineUsers", getOnlineUsers())

  socket.on("disconnect", () => {
    onlineCount[userId] -= 1
    if (onlineCount[userId] <= 0) delete onlineCount[userId]
    io.emit("getOnlineUsers", getOnlineUsers())
  })
})

//middlewares
app.use(
  cors({
    origin: process.env.FRONTEND_URL,
    credentials: true, //allows browser requests to include credentials, such as cookies.
  }),
);

app.use(express.json({ limit: "4mb" })); //reads incoming JSON request bodies and makes the parsed data available through req.body.
app.use(cookieParser()); //This middleware parses cookies sent with incoming requests and makes them available through req.cookies.
// health check (UptimeRobot isko ping karega)
app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok", uptime: process.uptime() });
});
//routes
import userRouter from "./routes/user.route.js";
import messageRouter from "./routes/message.route.js";
import resetRouter from "./routes/reset.route.js";
import groupRouter from "./routes/group.route.js";
app.use("/api/v1/groups", groupRouter);

app.use("/api/v1/auth", resetRouter);

app.use("/api/v1/users", userRouter);
app.use("/api/v1/messages", messageRouter);

app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    message: err.message || "Internal Server Error",
  });
});

connectDB()
  .then(() => {
    server.listen(process.env.PORT, () => {
      console.log(`server is running on port ${process.env.PORT}`);
    });
  })

  .catch((error) => {
    console.log("mongoDB connection failed", error);
  });
