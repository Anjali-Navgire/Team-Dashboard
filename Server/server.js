
const express = require('express');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const cors = require('cors');
dotenv.config();
const jwt = require("jsonwebtoken");
const JWT_SECRET = "Anjali14";
const { Server } = require("socket.io");
const http = require("http");
const app = express();
const server = http.createServer(app);
const Chat = require("./models/chatModel.js");
const chatRouter = require("./routers/chatRouter");

app.use(express.json());
app.use(cors({
  origin: ["http://localhost:5173",
    "https://team-dashboard-fduy.onrender.com"],
  methods: ["GET", "POST"],
  credentials: true
}));

app.get('/', (req, res) => {
  res.send("Real-Time Team Dashboard working properly");
});

// Socket.io connections
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"],
    credentials: true,
  },
  transports: ["websocket", "polling"],
});

io.use((socket, next) => {
  const token = socket.handshake.auth.token;
  if (!token) return next(new Error("Authentication error"));

  try {
    const decodedToken = jwt.verify(token, JWT_SECRET);
    socket.userId = decodedToken.id;
    next();
  } catch (err) {
    console.log("Socket auth failed:", err.message);
    next(new Error("Authentication error"));
  }
});

io.on("connection", (socket) => {
  console.log("[server] CONNECTED socket:", socket.id, "userId:", socket.userId);
  const getJoinedProjectRooms = () => {
    return Array.from(socket.rooms).filter((r) => r !== socket.id);
  };

  socket.on("joinRoom", async (payload) => {
    try {
      if (!payload) return;

      if (typeof payload === "string") {
        socket.displayName = payload;
        console.log(`[server] socket ${socket.id} set displayName: ${socket.displayName}`);
        socket.emit("roomNotice", { text: `Welcome ${socket.displayName}` });
        return;
      }
      const { projectId, userName } = payload;
      if (userName) socket.displayName = userName;

      if (projectId) {
        const room = String(projectId);
        socket.join(room);
        console.log(`[server] socket ${socket.id} (user ${socket.userId}) joined room ${room} displayName:${socket.displayName || "N/A"}`);

        io.to(room).emit("roomNotice", { text: `${socket.displayName || "A user"} joined the room`, userId: socket.userId });

        try {
          const sockets = await io.in(room).fetchSockets();
          io.to(room).emit("roomUsers", { count: sockets.length });
        } catch (err) {
          console.warn("[server] joinRoom - fetchSockets failed:", err && err.message);
        }
      } else {

        socket.emit("roomNotice", { text: `Hi ${socket.displayName || "user"}` });
      }
    } catch (err) {
      console.error("[server] joinRoom error:", err);
    }
  });

  socket.on("chatMessage", async (payload) => {
    try {

      if (payload && payload.projectId) {
        const { projectId, message } = payload;
        if (!message || typeof message !== "string") {
          console.warn("[server] chatMessage missing message string");
          return;
        }

        const senderId = socket.userId;
        if (!senderId) {
          console.warn("[server] chatMessage rejected: unauthenticated socket", socket.id);
          return;
        }

        const newMessage = await Chat.create({
          projectId: projectId,
          sender: senderId,
          message,
        });

        const populated = await Chat.findById(newMessage._id).populate("sender", "name firstName email");
        io.to(String(projectId)).emit("chatMessage", populated);
        io.to(String(projectId)).emit("receive_message", populated);
        console.log("[server] saved+broadcasted chatMessage to room", String(projectId), "id:", populated._id);
        return;
      }

      const rooms = getJoinedProjectRooms();
      if (!rooms.length) {
        console.log("[server] chatMessage: socket not in any project room, broadcasting to nothing");
        return;
      }
      for (const room of rooms) {
        io.to(room).emit("chatMessage", payload);
      }
      console.log("[server] broadcasted legacy chatMessage from", socket.id, "to rooms:", rooms);
    } catch (err) {
      console.error("[server] chatMessage handler error:", err);
    }
  });

  socket.on("typing", (payload) => {
    try {
      if (!payload) return;
      if (typeof payload === "string") {
        // broadcast 
        const rooms = getJoinedProjectRooms();
        rooms.forEach((r) => socket.to(r).emit("typing", payload));
        return;
      }
      const { projectId, userName } = payload;
      if (projectId && userName) {
        socket.to(String(projectId)).emit("typing", userName);
      }
    } catch (err) {
      console.error("[server] typing error:", err);
    }
  });

  socket.on("stopTyping", (payload) => {
    try {
      if (!payload) return;
      if (typeof payload === "string") {
        const rooms = getJoinedProjectRooms();
        rooms.forEach((r) => socket.to(r).emit("stopTyping", payload));
        return;
      }
      const { projectId, userName } = payload;
      if (projectId && userName) {
        socket.to(String(projectId)).emit("stopTyping", userName);
      }
    } catch (err) {
      console.error("[server] stopTyping error:", err);
    }
  });

  socket.on("leaveRoom", (projectId) => {
    try {
      if (!projectId) return;
      socket.leave(String(projectId));
      console.log(`[server] socket ${socket.id} left room ${projectId}`);
      (async () => {
        try {
          const sockets = await io.in(String(projectId)).fetchSockets();
          io.to(String(projectId)).emit("roomUsers", { count: sockets.length });
        } catch (err) { }
      })();
    } catch (err) {
      console.error("[server] leaveRoom error:", err);
    }
  });

  socket.on("joinProject", (projectId) => {
    try {
      socket.join(String(projectId));
      console.log(`[server] (alias) socket ${socket.id} (user ${socket.userId}) joined room ${projectId}`);
      io.to(String(projectId)).emit("roomNotice", { text: `User ${socket.userId} joined` });
    } catch (err) {
      console.error("[server] joinProject alias error:", err);
    }
  });

  socket.on("send_message", async ({ projectId, message }, ackCallback) => {

    try {
      const senderId = socket.userId;
      if (!senderId) {
        if (typeof ackCallback === "function") ackCallback({ status: "error", error: "unauthenticated" });
        return;
      }
      const newMessage = await Chat.create({ projectId, sender: senderId, message });
      const populated = await Chat.findById(newMessage._id).populate("sender", "name email");
      io.to(String(projectId)).emit("receive_message", populated);
      if (typeof ackCallback === "function") ackCallback({ status: "ok", messageId: populated._id });

      try {
        const sockets = await io.in(String(projectId)).fetchSockets();
        io.to(String(projectId)).emit("roomUsers", { count: sockets.length });
      } catch (err) { }
    } catch (err) {
      console.error("[server] send_message alias error:", err);
      if (typeof ackCallback === "function") ackCallback({ status: "error", error: err.message });
    }
  });

  socket.on("disconnect", (reason) => {
    console.log("[server] DISCONNECTED socket:", socket.id, "reason:", reason);
    // emit updated room counts for rooms that socket was a member of
    const rooms = getJoinedProjectRooms();
    rooms.forEach(async (room) => {
      try {
        const sockets = await io.in(room).fetchSockets();
        io.to(room).emit("roomUsers", { count: sockets.length });
      } catch (err) { }
    });
  });
});

const PORT = process.env.PORT || 4000;


//Routers
const authRoutes = require('./routers/authRouter.js');
const userRoutes = require('./routers/userRouter.js');
const projectRoutes = require('./routers/projects.js');
const taskRoutes = require('./routers/tasks.js');
const authMiddleware = require('./middlewares/authMiddleware.js');

app.use('/api/auth', authRoutes);
app.use('/api/auth', userRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/tasks', taskRoutes);
app.use("/api/chat", chatRouter);

//MongoDB connection
mongoose.connect(process.env.MONGO_URI, {
})
  .then(() => {
    console.log('MongoDB connected successfully');
    // app.listen(PORT, () => console.log(`Server is running on port ${PORT}`)); ==> for http server
    server.listen(PORT, () => console.log(`Server is running on port ${PORT}`)); //==> for web socket
  })
  .catch((err) => console.error(err));

module.exports = { app, server, io };