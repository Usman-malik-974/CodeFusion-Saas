const Queue = require("bull");
const { getBullRedisConfig } = require("../config/redis");

const contestQueue = new Queue("contestQueue", getBullRedisConfig());

contestQueue.on("error", (err) => {
  console.error("[Bull:contestQueue] error:", err.message);
});

module.exports = contestQueue;
