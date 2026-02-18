import "dotenv/config";
import app from "./app";
import connectDB from "./config/database";
import { connectRedis } from "./config/redis";
import { logger } from "./config/logger";

const PORT = process.env.PORT || 5000;

const startServer = async (): Promise<void> => {
  try {
    await connectDB();

    const redis = connectRedis();
    await redis.connect().catch(() => {
      logger.warn("Redis connection failed. Continuing without cache.");
    });

    const server = app.listen(PORT, () => {
      logger.info(
        `Server running on port ${PORT} in ${process.env.NODE_ENV || "development"} mode`,
      );
      logger.info(`API available at http://localhost:${PORT}/api/v1`);
    });

    const shutdown = async (signal: string) => {
      logger.info(`${signal} received. Shutting down gracefully...`);
      server.close(async () => {
        await redis.quit().catch(() => {});
        process.exit(0);
      });
    };

    process.on("SIGTERM", () => shutdown("SIGTERM"));
    process.on("SIGINT", () => shutdown("SIGINT"));
  } catch (error) {
    logger.error(`Failed to start server: ${error}`);
    process.exit(1);
  }
};

startServer();
