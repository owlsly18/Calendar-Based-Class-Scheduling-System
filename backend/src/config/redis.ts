import Redis from "ioredis";
import { logger } from "./logger";

let redisClient: Redis | null = null;

export const connectRedis = (): Redis => {
  if (redisClient) return redisClient;

  const redisUrl = process.env.REDIS_URL || "redis://localhost:6379";

  redisClient = new Redis(redisUrl, {
    maxRetriesPerRequest: 3,
    lazyConnect: true,
    retryStrategy: (times: number) => {
      if (times > 5) {
        logger.error("Redis: Max retry attempts reached");
        return null;
      }
      return Math.min(times * 100, 3000);
    },
  });

  redisClient.on("connect", () => {
    logger.info("Redis connected successfully");
  });

  redisClient.on("error", (err) => {
    logger.error(`Redis error: ${err.message}`);
  });

  redisClient.on("close", () => {
    logger.warn("Redis connection closed");
  });

  return redisClient;
};

export const getRedis = (): Redis | null => redisClient;

export const CACHE_TTL = {
  SCHEDULES: 300, // 5 minutes
  INSTRUCTORS: 600, // 10 minutes
  ROOMS: 600, // 10 minutes
} as const;

export const CACHE_KEYS = {
  SCHEDULES: "schedules",
  INSTRUCTORS: "instructors",
  ROOMS: "rooms",
  SCHEDULE_BY_ID: (id: string) => `schedule:${id}`,
  INSTRUCTOR_BY_ID: (id: string) => `instructor:${id}`,
  ROOM_BY_ID: (id: string) => `room:${id}`,
  OCCURRENCES: (params: string) => `occurrences:${params}`,
} as const;
