const { Worker } = require("bullmq");
const { connection } = require("./redis");
const { resultQueue } = require("./queues");

const worker = new Worker(
  "code-execution-queue",

  async (job) => {
    console.log("Received job!");
    console.log("Job ID:", job.id);
    console.log("Job Data:", job.data);

    // Dummy processing
    const result = {
      success: true,
      message: "Execution service processed the job",
      originalJobId: job.id,
      number: job.data.number,
      result: job.data.number * job.data.number,
    };

    // Send result back to Main Service
    await resultQueue.add(
      "execution-completed",
      result
    );

    console.log("Result sent to result queue");

    return result;
  },

  {
    connection,
    concurrency: 1,
  }
);

worker.on("completed", (job, result) => {
  console.log(`Job ${job.id} completed`);
});

worker.on("failed", (job, error) => {
  console.log(`Job ${job?.id} failed:`, error.message);
});

console.log("Execution Service Worker started...");