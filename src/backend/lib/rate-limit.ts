import 'server-only';
import { RateLimiterMemory } from "rate-limiter-flexible";

const rateLimiter = new RateLimiterMemory({
    points: 5, // 5 attempts
    duration: 60 * 15, // per 15 minutes
});

export async function rateLimit(key: string) {
    try {
        await rateLimiter.consume(key);
    } catch (_rejRes) {
        throw new Error("Too many requests. Please try again later.");
    }
}
