export interface RateLimitConfig {
  windowMs: number
  maxRequests: number
  keyGenerator?: (req: Request) => string
}

export class RateLimiter {
  private requests: Map<string, { count: number; resetTime: number }> = new Map()
  private config: RateLimitConfig

  constructor(config: RateLimitConfig) {
    this.config = config
  }

  async checkLimit(req: Request, userId?: string): Promise<{ allowed: boolean; resetTime: number; remaining: number }> {
    const key = userId || this.config.keyGenerator?.(req) || req.headers.get('x-forwarded-for') || 'anonymous'
    const now = Date.now()
    const windowStart = now - this.config.windowMs

    let record = this.requests.get(key)
    
    if (!record || record.resetTime < now) {
      record = { count: 0, resetTime: now + this.config.windowMs }
      this.requests.set(key, record)
    }

    if (record.count >= this.config.maxRequests) {
      return {
        allowed: false,
        resetTime: record.resetTime,
        remaining: 0
      }
    }

    record.count++
    
    return {
      allowed: true,
      resetTime: record.resetTime,
      remaining: this.config.maxRequests - record.count
    }
  }

  cleanup(): void {
    const now = Date.now()
    for (const [key, record] of this.requests.entries()) {
      if (record.resetTime < now) {
        this.requests.delete(key)
      }
    }
  }
}

export const rateLimitConfigs = {
  removeBg: {
    windowMs: 60 * 1000, // 1 minute
    maxRequests: 5
  },
  previewRender: {
    windowMs: 60 * 1000, // 1 minute
    maxRequests: 10
  },
  uploadPresign: {
    windowMs: 60 * 1000, // 1 minute
    maxRequests: 20
  },
  optimize: {
    windowMs: 60 * 1000, // 1 minute
    maxRequests: 15
  }
}