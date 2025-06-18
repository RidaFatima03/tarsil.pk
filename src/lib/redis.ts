import { Redis } from "ioredis";

declare global {
    // eslint-disable-next-line no-var
    var redis: Redis | undefined;
}

function getRedisClient(): Redis {
    if (!global.redis) {
        global.redis = new Redis({
            host: process.env.REDIS_HOST || "localhost",
            port: parseInt(process.env.REDIS_PORT || "6379"),
            password: process.env.REDIS_PASSWORD,
            maxRetriesPerRequest: 3,
            retryStrategy: (times) => Math.min(times * 50, 2000),
        });

        global.redis.on("error", (err) => {
            console.error("Redis connection error: ", err);
        });

        if (process.env.NODE_ENV !== "production") {
            global.redis.on("connect", () => {
                console.log("Connected to Redis");
            });
        }
    }

    return global.redis;
}

const redis: Redis =
    process.env.NODE_ENV === "production"
        ? new Redis({
              host: process.env.REDIS_HOST || "localhost",
              port: parseInt(process.env.REDIS_PORT || "6379"),
              password: process.env.REDIS_PASSWORD,
              maxRetriesPerRequest: 3,
              retryStrategy: (times) => Math.min(times * 50, 2000),
          })
        : getRedisClient();

export default redis;

export async function deleteSession(sessionId: string) {
    await redis.del(sessionId);
    await redis.del(`${sessionId}:rights`);
}
