require("dotenv").config();
require("./workers/resultWorker");
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const path = require("path");
const cors = require("cors");
const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);
const { conn } = require("./config/db");
const { createClient } = require("redis");
const { createAdapter } = require("@socket.io/redis-adapter");
const corsOptions = {
  origin: (origin, callback) => {
    const allowedOrigins = [
      process.env.FRONTEND_URL,
      "http://localhost:5173",
      "http://127.0.0.1:5173",
    ].filter(Boolean);
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(null, true);
    }
  },
  credentials: true,
};

const app = express();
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

const pubClient = createClient({ url: process.env.REDIS_URL });
const subClient = pubClient.duplicate();
(async () => {
  await Promise.all([pubClient.connect(), subClient.connect()])
})();

io.adapter(createAdapter(pubClient, subClient));

io.on("connection", (socket) => {
  console.log(`📡 Client connected: ${socket.id}`);
  socket.on("fullScreenChange", async ({ contestId, token } = {}) => {
    await handleFullScreenChange(contestId, token, socket.handshake.headers.cookie);
  });
  socket.on("tabSwitch", async ({ contestId, token } = {}) => {
    await handleTabSwitch(contestId, token, socket.handshake.headers.cookie);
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

const { Submission } = require("./models/index")

const { executionQueue } = require("./queues/executionQueue");

app.post("/test-execution", async (req, res) => {
  const submission = await Submission.create({
    // your required fields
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

server.listen(process.env.PORT, () => {
  console.log(`Server running at http://localhost:${process.env.PORT}`);
  try {
    conn();
  } catch (e) {
    console.log("Error: " + e);
  }
});
