import Redis from 'ioredis';
import { getEnv } from './config';
const redis = new Redis(getEnv('REDIS_URL', 'redis://localhost:6379'), {
    lazyConnect: true,
});
export default redis;
//# sourceMappingURL=redis.js.map