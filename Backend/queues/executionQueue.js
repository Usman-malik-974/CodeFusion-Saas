const { Queue } = require("bullmq");
const { createIORedisConnection } = require("../config/redis");

const connection = createIORedisConnection("executionQueue");

const executionQueue = new Queue(
  "code-execution-queue",
  { connection }
);

module.exports = { executionQueue };