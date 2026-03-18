/**
 * Redis Cache and Rate Limiting
 * Distributed rate limiting and caching using Upstash Redis
 */

import { Redis } from '@upstash/redis'

// Redis client configuration
let redis: Redis | null = null

/**
 * Initialize Redis client
 */
function getRedisClient(): Redis | null {
  if (redis) return redis

  // Check if Redis is configured
  if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
    redis = new Redis({
      url: process.env.UPSTASH_REDIS_REST_URL,
      token: process.env.UPSTASH_REDIS_REST_TOKEN,
    })
    return redis
  }

  // Fallback to local Redis
  if (process.env.REDIS_URL) {
    // For local Redis, we use a simple in-memory fallback
    console.warn('Local Redis detected. Using in-memory fallback for development.')
    return null
  }

  return null
}

// In-memory fallback for development
const memoryStore = new Map<string, { count: number; resetAt: number }>()

/**
 * Distributed rate limiter using Redis
 */
export class DistributedRateLimiter {
  private prefix: string
  private maxRequests: number
  private windowMs: number

  constructor(prefix: string, maxRequests: number, windowMs: number) {
    this.prefix = prefix
    this.maxRequests = maxRequests
    this.windowMs = windowMs
  }

  async check(identifier: string): Promise<{
    allowed: boolean
    remaining: number
    resetAt: number
    retryAfter?: number
  }> {
    const key = `${this.prefix}:${identifier}`
    const now = Date.now()
    const resetAt = now + this.windowMs

    const client = getRedisClient()

    if (client) {
      // Use Redis for distributed rate limiting
      try {
        const multi = client.multi()

        // Get current count
        const current = await client.get<number>(key)

        if (current === null) {
          // First request
          await client.setex(key, Math.ceil(this.windowMs / 1000), 1)
          return { allowed: true, remaining: this.maxRequests - 1, resetAt }
        }

        if (current >= this.maxRequests) {
          const ttl = await client.ttl(key)
          return {
            allowed: false,
            remaining: 0,
            resetAt: now + ttl * 1000,
            retryAfter: ttl,
          }
        }

        // Increment counter
        await client.incr(key)
        return { allowed: true, remaining: this.maxRequests - current - 1, resetAt }
      } catch (error) {
        console.error('Redis rate limit error:', error)
        // Fallback to memory on Redis error
      }
    }

    // In-memory fallback
    const entry = memoryStore.get(key)

    if (!entry || entry.resetAt < now) {
      memoryStore.set(key, { count: 1, resetAt })
      return { allowed: true, remaining: this.maxRequests - 1, resetAt }
    }

    if (entry.count >= this.maxRequests) {
      return { allowed: false, remaining: 0, resetAt: entry.resetAt, retryAfter: Math.ceil((entry.resetAt - now) / 1000) }
    }

    entry.count++
    return { allowed: true, remaining: this.maxRequests - entry.count, resetAt: entry.resetAt }
  }

  async reset(identifier: string): Promise<void> {
    const key = `${this.prefix}:${identifier}`
    const client = getRedisClient()

    if (client) {
      await client.del(key)
    } else {
      memoryStore.delete(key)
    }
  }
}

/**
 * Cache utilities
 */
export class Cache {
  private prefix: string
  private defaultTTL: number

  constructor(prefix: string, defaultTTL: number = 3600) {
    this.prefix = prefix
    this.defaultTTL = defaultTTL
  }

  async get<T>(key: string): Promise<T | null> {
    const fullKey = `${this.prefix}:${key}`
    const client = getRedisClient()

    if (client) {
      try {
        const value = await client.get<T>(fullKey)
        return value
      } catch (error) {
        console.error('Redis cache get error:', error)
        return null
      }
    }

    return null
  }

  async set<T>(key: string, value: T, ttl?: number): Promise<void> {
    const fullKey = `${this.prefix}:${key}`
    const client = getRedisClient()

    if (client) {
      try {
        await client.setex(fullKey, ttl || this.defaultTTL, JSON.stringify(value))
      } catch (error) {
        console.error('Redis cache set error:', error)
      }
    }
  }

  async delete(key: string): Promise<void> {
    const fullKey = `${this.prefix}:${key}`
    const client = getRedisClient()

    if (client) {
      await client.del(fullKey)
    }
  }

  async deletePattern(pattern: string): Promise<void> {
    const client = getRedisClient()

    if (client) {
      const keys = await client.keys(`${this.prefix}:${pattern}`)
      if (keys.length > 0) {
        await client.del(...keys)
      }
    }
  }
}

// Pre-configured rate limiters
export const apiRateLimiter = new DistributedRateLimiter('ratelimit:api', 100, 60000)
export const aiRateLimiter = new DistributedRateLimiter('ratelimit:ai', 20, 60000)
export const emailRateLimiter = new DistributedRateLimiter('ratelimit:email', 50, 3600000)
export const searchRateLimiter = new DistributedRateLimiter('ratelimit:search', 30, 60000)

// Pre-configured caches
export const leadCache = new Cache('cache:leads', 300) // 5 minutes
export const analyticsCache = new Cache('cache:analytics', 900) // 15 minutes
export const apiStatusCache = new Cache('cache:api_status', 60) // 1 minute

// Export function to check Redis status
export function isRedisAvailable(): boolean {
  return getRedisClient() !== null
}
