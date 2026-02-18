import { getRedis } from "../config/redis";
import { logger } from "../config/logger";

export const getCached = async <T>(key: string): Promise<T | null> => {
  const redis = getRedis();
  if (!redis) return null;

  try {
    const cached = await redis.get(key);
    if (cached) {
      return JSON.parse(cached) as T;
    }
  } catch (error) {
    logger.error(`Redis GET error for key ${key}: ${error}`);
  }
  return null;
};

export const setCached = async (
  key: string,
  data: unknown,
  ttl: number,
): Promise<void> => {
  const redis = getRedis();
  if (!redis) return;

  try {
    await redis.setex(key, ttl, JSON.stringify(data));
  } catch (error) {
    logger.error(`Redis SET error for key ${key}: ${error}`);
  }
};

export const deleteCached = async (...keys: string[]): Promise<void> => {
  const redis = getRedis();
  if (!redis) return;

  try {
    if (keys.length > 0) {
      await redis.del(...keys);
    }
  } catch (error) {
    logger.error(`Redis DEL error: ${error}`);
  }
};

export const deletePatternCached = async (pattern: string): Promise<void> => {
  const redis = getRedis();
  if (!redis) return;

  try {
    const keys = await redis.keys(pattern);
    if (keys.length > 0) {
      await redis.del(...keys);
    }
  } catch (error) {
    logger.error(`Redis pattern DEL error for ${pattern}: ${error}`);
  }
};
