/**
 * Rate Limiting System
 * Token bucket implementation for API rate limiting
 */

interface RateLimitConfig {
  maxRequests: number
  windowMs: number
}

interface RateLimitEntry {
  count: number
  resetAt: Date
}

class RateLimiter {
  private limits: Map<string, RateLimitEntry> = new Map()
  private config: RateLimitConfig

  constructor(config?: Partial<RateLimitConfig>) {
    this.config = {
      maxRequests: config?.maxRequests || parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10),
      windowMs: config?.windowMs || parseInt(process.env.RATE_LIMIT_WINDOW_MS || '60000', 10),
    }
  }

  /**
   * Check if a request is allowed under rate limits
   * @param identifier - User ID or IP address
   * @returns Object with allowed status and remaining requests
   */
  check(identifier: string): { allowed: boolean; remaining: number; resetAt: Date } {
    const now = new Date()
    const entry = this.limits.get(identifier)

    // If no entry or window expired, create new entry
    if (!entry || entry.resetAt < now) {
      const resetAt = new Date(now.getTime() + this.config.windowMs)
      this.limits.set(identifier, { count: 1, resetAt })
      return { allowed: true, remaining: this.config.maxRequests - 1, resetAt }
    }

    // Check if limit exceeded
    if (entry.count >= this.config.maxRequests) {
      return { allowed: false, remaining: 0, resetAt: entry.resetAt }
    }

    // Increment count
    entry.count++
    return { allowed: true, remaining: this.config.maxRequests - entry.count, resetAt: entry.resetAt }
  }

  /**
   * Reset rate limit for an identifier
   */
  reset(identifier: string): void {
    this.limits.delete(identifier)
  }

  /**
   * Clean up expired entries (call periodically)
   */
  cleanup(): void {
    const now = new Date()
    for (const [key, entry] of this.limits.entries()) {
      if (entry.resetAt < now) {
        this.limits.delete(key)
      }
    }
  }

  /**
   * Get current usage for an identifier
   */
  getUsage(identifier: string): { count: number; limit: number; resetAt: Date | null } {
    const entry = this.limits.get(identifier)
    if (!entry) {
      return { count: 0, limit: this.config.maxRequests, resetAt: null }
    }
    return { count: entry.count, limit: this.config.maxRequests, resetAt: entry.resetAt }
  }
}

// Export singleton instances with different limits
export const apiRateLimiter = new RateLimiter({ maxRequests: 100, windowMs: 60000 }) // 100 req/min
export const aiRateLimiter = new RateLimiter({ maxRequests: 20, windowMs: 60000 }) // 20 AI req/min
export const emailRateLimiter = new RateLimiter({ maxRequests: 50, windowMs: 3600000 }) // 50 emails/hour

// Export class for custom instances
export { RateLimiter }
