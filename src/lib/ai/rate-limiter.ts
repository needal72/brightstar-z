/**
 * AI Rate Limiter
 * Token bucket rate limiting for AI API calls
 */

export interface RateLimitConfig {
  maxTokens: number;
  refillRate: number; // tokens per second
  refillInterval: number; // ms
}

export interface RateLimitState {
  tokens: number;
  lastRefill: number;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetIn: number; // ms until next token available
  retryAfter?: number; // seconds
}

// Default configuration for AI rate limiting
const DEFAULT_CONFIG: RateLimitConfig = {
  maxTokens: 100, // Maximum tokens in bucket
  refillRate: 1, // 1 token per second
  refillInterval: 1000, // Check every second
};

// Token cost for different operations
export const TOKEN_COSTS = {
  MESSAGE_GENERATION: 5,
  LEAD_ENRICHMENT: 3,
  SUMMARY_GENERATION: 2,
  SIMPLE_QUERY: 1,
};

class AIRateLimiter {
  private state: RateLimitState;
  private config: RateLimitConfig;
  private requestLog: Map<string, number[]>; // userId -> timestamps

  constructor(config: Partial<RateLimitConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
    this.state = {
      tokens: this.config.maxTokens,
      lastRefill: Date.now(),
    };
    this.requestLog = new Map();
  }

  // Refill tokens based on time elapsed
  private refillTokens(): void {
    const now = Date.now();
    const elapsed = now - this.state.lastRefill;
    
    if (elapsed >= this.config.refillInterval) {
      const tokensToAdd = Math.floor(elapsed / 1000) * this.config.refillRate;
      this.state.tokens = Math.min(
        this.config.maxTokens,
        this.state.tokens + tokensToAdd
      );
      this.state.lastRefill = now;
    }
  }

  // Check if request is allowed
  canMakeRequest(cost: number = 1): RateLimitResult {
    this.refillTokens();

    if (this.state.tokens >= cost) {
      this.state.tokens -= cost;
      return {
        allowed: true,
        remaining: this.state.tokens,
        resetIn: 0,
      };
    }

    // Calculate time until next token is available
    const tokensNeeded = cost - this.state.tokens;
    const timeToWait = Math.ceil(tokensNeeded / this.config.refillRate) * 1000;

    return {
      allowed: false,
      remaining: 0,
      resetIn: timeToWait,
      retryAfter: Math.ceil(timeToWait / 1000),
    };
  }

  // Check user-specific rate limit (per minute)
  canUserMakeRequest(userId: string, maxPerMinute: number = 10): boolean {
    const now = Date.now();
    const minuteAgo = now - 60000;

    // Get user's request timestamps
    let timestamps = this.requestLog.get(userId) || [];
    
    // Filter out old timestamps
    timestamps = timestamps.filter(ts => ts > minuteAgo);

    if (timestamps.length >= maxPerMinute) {
      return false;
    }

    // Add current request
    timestamps.push(now);
    this.requestLog.set(userId, timestamps);
    return true;
  }

  // Get current rate limit status
  getStatus(): { tokens: number; maxTokens: number; percentage: number } {
    this.refillTokens();
    return {
      tokens: Math.round(this.state.tokens),
      maxTokens: this.config.maxTokens,
      percentage: Math.round((this.state.tokens / this.config.maxTokens) * 100),
    };
  }

  // Reset rate limiter (admin use)
  reset(): void {
    this.state = {
      tokens: this.config.maxTokens,
      lastRefill: Date.now(),
    };
    this.requestLog.clear();
  }

  // Wait for tokens to be available
  async waitForTokens(cost: number = 1, maxWait: number = 30000): Promise<boolean> {
    const startTime = Date.now();
    
    while (Date.now() - startTime < maxWait) {
      const result = this.canMakeRequest(cost);
      if (result.allowed) {
        return true;
      }
      
      // Wait for the minimum of resetIn or 1 second
      await new Promise(resolve => 
        setTimeout(resolve, Math.min(result.resetIn, 1000))
      );
    }
    
    return false;
  }
}

// Export singleton instance
export const aiRateLimiter = new AIRateLimiter();

// Export class for custom configurations
export { AIRateLimiter };
