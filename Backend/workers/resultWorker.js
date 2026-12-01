const { Worker } = require("bullmq");
const IORedis = require("ioredis");

const connection = new IORedis({
  host: process.env.REDIS_HOST || "localhost",
  port: Number(process.env.REDIS_PORT || 6379),
  maxRetriesPerRequest: null,
});

const resultWorker = new Worker(
  "execution-result-queue",

  async (job) => {
    console.log("\n🔥 RESULT RECEIVED FROM EXECUTION SERVICE");
    console.log("Job ID:", job.id);
    console.log("Result:", job.data);

    // Later:
    // Update Submission in MongoDB
    // Emit Socket.IO event

    return { received: true };
  },

  {
    connection,
  }
);

resultWorker.on("completed", (job) => {
  console.log(`Result job ${job.id} processed successfully`);
});

resultWorker.on("failed", (job, error) => {
  console.log(`Result job ${job?.id} failed:`, error.message);
});

console.log("Result Worker started...");