import express from "express"
import cors from "cors"
import cookieParser from "cookie-parser"
import http from "http"
import {Server} from "socket.io"

const app = express()
// express cannot handle special HTTP request
// WebSockets need access to the HTTP server because they rely on a special “upgrade” request that only the HTTP server can handle.
 export const server = http.createServer(app) //It creates an HTTP server using Node.js and attaches your app to it

//initialize socket.io server
export const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173", // ✅ SAME as express
    credentials: true
  }
});

// store online users 
export const userSocketMap = {}

io.on("connection", (socket) => {
   
    const userId = socket.handshake.auth.userId;

    if (!userId) {
    console.log("No userId, disconnecting");
    socket.disconnect(); // ✅ properly close connection
    return;
}

    console.log("New socket connected:", socket.id);

    userSocketMap[userId] = socket.id;

    io.emit("getOnlineUsers", Object.keys(userSocketMap));

    socket.on("disconnect", () => {
        console.log("user disconnected", userId);
        delete userSocketMap[userId];
        io.emit("getOnlineUsers", Object.keys(userSocketMap));
    });
});

app.use(cors({
  origin: "http://localhost:5173",
  credentials: true,
}));

app.use(express.json({limit:"4mb"})) //Parses incoming JSON request bodies Attaches the result to req.body
app.use(cookieParser()) //It tells Express Before any route runs, parse cookies and attach them to req.cookies

import userRouter from "./routes/user.route.js"
import messageRouter from "./routes/message.route.js"
app.use("/api/v1/users",userRouter) //It tells your Express app For any request that starts with api/v1/users pass control to userRouter.
app.use("/api/v1/messages",messageRouter)

export default app