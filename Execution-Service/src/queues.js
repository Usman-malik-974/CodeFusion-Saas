const { Queue } = require("bullmq");
const { connection } = require("./redis");

const resultQueue = new Queue("execution-result-queue", {
  connection,
});

module.exports = {
  resultQueue,
};