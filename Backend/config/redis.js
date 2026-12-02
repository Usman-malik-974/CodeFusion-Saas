const IORedis = require("ioredis");

function getRedisUrl() {
  if (process.env.REDIS_URL && process.env.REDIS_URL.trim()) {
    return process.env.REDIS_URL.trim();
  }

  const host = process.env.REDIS_HOST || "127.0.0.1";
  const port = process.env.REDIS_PORT || "6379";
  const password = process.env.REDIS_PASSWORD;

  if (password) {
    return `redis://:${encodeURIComponent(password)}@${host}:${port}`;
  }
  return `redis://${host}:${port}`;
}

function getBullRedisConfig() {
  const url = new URL(getRedisUrl());
  const isTls = url.protocol === "rediss:";

  return {
    redis: {
      host: url.hostname,
      port: Number(url.port || 6379),
      ...(url.username ? { username: decodeURIComponent(url.username) } : {}),
      ...(url.password ? { password: decodeURIComponent(url.password) } : {}),
      ...(isTls ? { tls: {} } : {}),
    },
  };
}

function createIORedisConnection(label = "ioredis") {
  const url = getRedisUrl();
  const isTls = url.startsWith("rediss://");

  const client = new IORedis(url, {
    maxRetriesPerRequest: null,
    enableReadyCheck: false,
    ...(isTls ? { tls: {} } : {}),
  });

  client.on("error", (err) => {
    console.error(`[Redis:${label}] connection error:`, err.message);
  });

  return client;
}

module.exports = {
  getRedisUrl,
  getBullRedisConfig,
  createIORedisConnection,
};
