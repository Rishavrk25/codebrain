import { createClient } from 'redis';

export const redisClient = createClient({
    username: 'default',
    password: process.env.REDIS_PASS,
    socket: {
        host: 'giants-composed-sheet-55846.db.redis.io',
        port: 12916
    }
});


