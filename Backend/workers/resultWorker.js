const { Worker } = require("bullmq");
const { createIORedisConnection } = require("../config/redis");

const connection = createIORedisConnection("resultWorker");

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