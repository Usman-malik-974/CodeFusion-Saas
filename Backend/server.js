require("dotenv").config();
if (process.env.ENABLE_EXECUTION_SERVICE === "true") {
  require("./workers/resultWorker");
}
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const path = require("path");
const cors = require("cors");
const dns = require('dns');
if (process.env.USE_CUSTOM_DNS === "true") {
  dns.setServers(['8.8.8.8', '8.8.4.4']);
}
const { conn } = require("./config/db");
const { createClient } = require("redis");
const { createAdapter } = require("@socket.io/redis-adapter");

const isProd = process.env.NODE_ENV === "production";
const configuredOrigins = (process.env.FRONTEND_URL || "")
  .split(",")
  .map((url) => url.trim().replace(/\/+$/, ""))
  .filter(Boolean);
const allowedOrigins = [
  ...configuredOrigins,
  ...(!isProd ? ["http://localhost:5173", "http://127.0.0.1:5173"] : []),
];

const corsOptions = {
  origin: (origin, callback) => {
    // Allow non-browser / server-to-server requests (no Origin header)
    if (!origin) return callback(null, true);
    const normalizedOrigin = origin.replace(/\/+$/, "");
    if (allowedOrigins.includes(normalizedOrigin)) {
      return callback(null, true);
    }
    return callback(new Error(`CORS blocked for origin: ${origin}`));
  },
  credentials: true,
};

const app = express();
app.set("trust proxy", 1);
app.use(express.json());
app.use(cors(corsOptions));
require("./workers/contestWorker");
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    ...corsOptions,
    methods: ["GET", "POST"],
  },
});
const codeRouter = require("./routes/codeRoutes")(io);
const authRouter = require("./routes/authRoutes");
const userRouter = require("./routes/userRoutes");
const questionRouter = require("./routes/questionRoutes");
const batchRouter = require("./routes/batchRoutes");
const contestRouter = require("./routes/contestRoutes")(io);
const { handleFullScreenChange, handleTabSwitch } = require("./utils/handleViolation")

const { getRedisUrl } = require("./config/redis");

const pubClient = createClient({ url: getRedisUrl() });
const subClient = pubClient.duplicate();
pubClient.on("error", (err) => {
  console.error("[Redis:SocketIO-Pub] error:", err.message);
});
subClient.on("error", (err) => {
  console.error("[Redis:SocketIO-Sub] error:", err.message);
});
(async () => {
  try {
    await Promise.all([pubClient.connect(), subClient.connect()]);
    io.adapter(createAdapter(pubClient, subClient));
    console.log("Socket.IO Redis adapter connected");
  } catch (err) {
    console.error("[Redis:SocketIO] Failed to connect adapter:", err.message);
  }
})();

io.on("connection", (socket) => {
  console.log(`📡 Client connected: ${socket.id}`);
  socket.on("fullScreenChange", async ({ contestId, token } = {}) => {
    try {
      await handleFullScreenChange(contestId, token, socket.handshake.headers.cookie);
    } catch (err) {
      console.error("fullScreenChange handler error:", err.message);
    }
  });
  socket.on("tabSwitch", async ({ contestId, token } = {}) => {
    try {
      await handleTabSwitch(contestId, token, socket.handshake.headers.cookie);
    } catch (err) {
      console.error("tabSwitch handler error:", err.message);
    }
  });
  socket.on("joinContestRoom", ({ id }) => {
    socket.join(`Contest_${id}`);
    console.log(`User ${socket.id} joined contest_${id}`);
  });
  socket.on("leaveContestRoom", ({ id }) => {
    socket.leave(`Contest_${id}`);
    console.log(`User ${socket.id} left contest_${id}`);
  });
  socket.on("disconnect", () => {
    console.log(`❌ Client disconnected: ${socket.id}`);
  });
});
app.use("/api/code", codeRouter);
app.use("/api/auth", authRouter);
app.use("/api/users", userRouter);
app.use("/api/questions", questionRouter);
app.use("/api/batches", batchRouter);
app.use("/api/contests", contestRouter);

app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

if (!isProd) {
  const { Submission } = require("./models/index");
  const { executionQueue } = require("./queues/executionQueue");

  app.post("/test-execution", async (req, res) => {
    const submission = await Submission.create({
      status: "queued",
    });

    const job = await executionQueue.add("execute-code", {
      submissionId: submission._id.toString(),
      number: 10,
    });

    return res.status(202).json({
      message: "Submission queued for execution",
      submissionId: submission._id,
      jobId: job.id,
    });
  });
}

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  try {
    conn();
  } catch (e) {
    console.log("Error: " + e);
  }
});
