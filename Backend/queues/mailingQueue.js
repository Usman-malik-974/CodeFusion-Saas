const Queue = require("bull");
const { getBullRedisConfig } = require("../config/redis");

const mailingQueue = new Queue("mailingQueue", getBullRedisConfig());

mailingQueue.on("error", (err) => {
  console.error("[Bull:mailingQueue] error:", err.message);
});

module.exports = mailingQueue;
