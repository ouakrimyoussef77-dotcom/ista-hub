import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { logger } from "./logger";

let redisInstance: Redis | null = null;
let useUpstash = false;

function getRedis(): Redis {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (url && token && !redisInstance) {
    redisInstance = new Redis({ url, token });
    useUpstash = true;
  }
  return redisInstance!;
}

interface SlidingWindowEntry {
  timestamps: number[];
}

const fallbackStore = new Map<string, SlidingWindowEntry>();

const ADMIN_BYPASS_ROLES = new Set(["admin"]);

export interface RateLimitConfig {
  windowMs: number;
  maxRequests: number;
}

export const RATE_LIMITS = {
  strict: { windowMs: 60_000, maxRequests: 5 },
  moderate: { windowMs: 60_000, maxRequests: 20 },
  generous: { windowMs: 60_000, maxRequests: 60 },
  ai: { windowMs: 60_000, maxRequests: 10 },
} as const;

const ratelimitCache = new Map<string, Ratelimit>();

function getRatelimit(prefix: string, config: RateLimitConfig): Ratelimit {
  const key = `${prefix}:${config.maxRequests}:${config.windowMs}`;
  if (!ratelimitCache.has(key)) {
    ratelimitCache.set(
      key,
      new Ratelimit({
        redis: getRedis(),
        limiter: Ratelimit.slidingWindow(config.maxRequests, `${config.windowMs} ms`),
        prefix,
        analytics: true,
      })
    );
  }
  return ratelimitCache.get(key)!;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfter: number;
  resetAt: number;
}

function fallbackCheckRateLimit(
  identifier: string,
  config: RateLimitConfig = RATE_LIMITS.moderate
): RateLimitResult {
  const now = Date.now();
  let entry = fallbackStore.get(identifier);

  if (!entry) {
    entry = { timestamps: [] };
    fallbackStore.set(identifier, entry);
  }

  entry.timestamps = entry.timestamps.filter((t) => now - t < config.windowMs);

  const count = entry.timestamps.length;
  const remaining = Math.max(0, config.maxRequests - count);
  const resetAt = entry.timestamps[0]
    ? entry.timestamps[0] + config.windowMs
    : now + config.windowMs;
  const retryAfter = Math.max(0, Math.ceil((resetAt - now) / 1000));

  if (count >= config.maxRequests) {
    return { allowed: false, remaining: 0, retryAfter, resetAt };
  }

  entry.timestamps.push(now);
  return { allowed: true, remaining: remaining - 1, retryAfter: 0, resetAt };
}

export async function checkRateLimit(
  identifier: string,
  config: RateLimitConfig = RATE_LIMITS.moderate
): Promise<RateLimitResult> {
  if (!useUpstash) {
    return fallbackCheckRateLimit(identifier, config);
  }

  try {
    const ratelimit = getRatelimit("rl", config);
    const { success, remaining, reset } = await ratelimit.limit(identifier);

    return {
      allowed: success,
      remaining,
      retryAfter: Math.max(0, Math.ceil((reset - Date.now()) / 1000)),
      resetAt: reset,
    };
  } catch (err) {
    logger.error("[RateLimit] Upstash error, falling back to in-memory:", err);
    return fallbackCheckRateLimit(identifier, config);
  }
}

export function getRateLimitKey(ip: string, endpoint: string): string {
  return `${ip}:${endpoint}`;
}

export function getClientIp(request: Request): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "127.0.0.1"
  );
}

export async function rateLimit(
  identifier: string,
  config: RateLimitConfig = RATE_LIMITS.moderate
): Promise<{ allowed: boolean; remaining: number; resetAt: number }> {
  const result = await checkRateLimit(identifier, config);
  return { allowed: result.allowed, remaining: result.remaining, resetAt: result.resetAt };
}

async function isAbuse(identifier: string): Promise<boolean> {
  if (!useUpstash) {
    const entry = fallbackStore.get(identifier);
    if (!entry || entry.timestamps.length < 30) return false;
    const now = Date.now();
    const recent = entry.timestamps.filter((t) => now - t < 10_000);
    return recent.length >= 15;
  }

  try {
    const ratelimit = new Ratelimit({
      redis: getRedis(),
      limiter: Ratelimit.slidingWindow(15, "10 s"),
      prefix: "abuse",
    });
    const { success } = await ratelimit.limit(identifier);
    return !success;
  } catch {
    return false;
  }
}

export async function applyRateLimit(
  request: Request,
  userId: string | undefined,
  userRole: string | undefined,
  config: RateLimitConfig = RATE_LIMITS.moderate
): Promise<{ passed: boolean; response: Response | null; identifier: string }> {
  const ip = getClientIp(request);

  if (userId && userRole && ADMIN_BYPASS_ROLES.has(userRole)) {
    return { passed: true, response: null, identifier: ip };
  }

  const userKey = userId ? `${userId}:${request.url}` : ip;
  const ipKey = getRateLimitKey(ip, request.url);

  if (await isAbuse(ipKey)) {
    logger.warn(`[RateLimit] Abuse detected from IP: ${ip}`);
    return {
      passed: false,
      response: new Response(
        JSON.stringify({
          error: "Trop de requêtes. Veuillez réessayer plus tard.",
          retry_after: 120,
        }),
        {
          status: 429,
          headers: {
            "Content-Type": "application/json",
            "Retry-After": "120",
            "X-RateLimit-Limit": String(config.maxRequests),
            "X-RateLimit-Remaining": "0",
            "X-RateLimit-Reset": String(Date.now() + 120_000),
          },
        }
      ),
      identifier: ipKey,
    };
  }

  const userResult = await checkRateLimit(userKey, config);
  if (!userResult.allowed) {
    return {
      passed: false,
      response: new Response(
        JSON.stringify({
          error: "Trop de requêtes. Veuillez réessayer plus tard.",
          retry_after: userResult.retryAfter,
        }),
        {
          status: 429,
          headers: {
            "Content-Type": "application/json",
            "Retry-After": String(userResult.retryAfter),
            "X-RateLimit-Limit": String(config.maxRequests),
            "X-RateLimit-Remaining": "0",
            "X-RateLimit-Reset": String(userResult.resetAt),
          },
        }
      ),
      identifier: userKey,
    };
  }

  const ipResult = await checkRateLimit(ipKey, {
    windowMs: config.windowMs,
    maxRequests: config.maxRequests * 3,
  });
  if (!ipResult.allowed) {
    return {
      passed: false,
      response: new Response(
        JSON.stringify({
          error: "Trop de requêtes depuis cette adresse IP. Veuillez réessayer plus tard.",
          retry_after: ipResult.retryAfter,
        }),
        {
          status: 429,
          headers: {
            "Content-Type": "application/json",
            "Retry-After": String(ipResult.retryAfter),
            "X-RateLimit-Limit": String(config.maxRequests * 3),
            "X-RateLimit-Remaining": "0",
            "X-RateLimit-Reset": String(ipResult.resetAt),
          },
        }
      ),
      identifier: ipKey,
    };
  }

  return {
    passed: true,
    response: null,
    identifier: userKey,
  };
}

export async function logRateLimitEvent(
  identifier: string,
  endpoint: string,
  action: "blocked" | "abuse_detected",
  userId?: string
) {
  try {
    const { createClient } = await import("@/lib/supabase/server");
    const supabase = await createClient();
    await supabase.from("activity_logs").insert({
      user_id: userId || null,
      action: "rate_limit.blocked",
      entity_type: "rate_limit",
      entity_id: endpoint,
      details: { identifier, action },
      ip_address: identifier.includes(":") ? identifier.split(":")[0] : identifier,
    } as any);
  } catch {
    logger.error("[RateLimit] Failed to log rate limit event");
  }
}
