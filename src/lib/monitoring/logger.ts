/**
 * Structured Logging System
 * Provides consistent logging with levels, context, and formatting
 */

type LogLevel = 'debug' | 'info' | 'warn' | 'error'

interface LogContext {
  userId?: string
  leadId?: string
  action?: string
  duration?: number
  [key: string]: unknown
}

interface LogEntry {
  timestamp: string
  level: LogLevel
  message: string
  context?: LogContext
  error?: {
    name: string
    message: string
    stack?: string
  }
}

class Logger {
  private minLevel: LogLevel
  private levels: Record<LogLevel, number> = {
    debug: 0,
    info: 1,
    warn: 2,
    error: 3,
  }

  constructor() {
    this.minLevel = (process.env.LOG_LEVEL as LogLevel) || 'info'
  }

  private shouldLog(level: LogLevel): boolean {
    return this.levels[level] >= this.levels[this.minLevel]
  }

  private formatEntry(level: LogLevel, message: string, context?: LogContext, error?: Error): LogEntry {
    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      message,
    }

    if (context && Object.keys(context).length > 0) {
      entry.context = context
    }

    if (error) {
      entry.error = {
        name: error.name,
        message: error.message,
        stack: error.stack,
      }
    }

    return entry
  }

  private log(level: LogLevel, message: string, context?: LogContext, error?: Error): void {
    if (!this.shouldLog(level)) return

    const entry = this.formatEntry(level, message, context, error)
    const logString = JSON.stringify(entry)

    switch (level) {
      case 'debug':
      case 'info':
        console.log(logString)
        break
      case 'warn':
        console.warn(logString)
        break
      case 'error':
        console.error(logString)
        break
    }
  }

  debug(message: string, context?: LogContext): void {
    this.log('debug', message, context)
  }

  info(message: string, context?: LogContext): void {
    this.log('info', message, context)
  }

  warn(message: string, context?: LogContext): void {
    this.log('warn', message, context)
  }

  error(message: string, error?: Error, context?: LogContext): void {
    this.log('error', message, context, error)
  }

  // Convenience method for API logging (alias for request)
  request(method: string, path: string, statusCode: number, duration: number, userId?: string): void {
    this.info(`API ${method} ${path}`, {
      action: 'api_request',
      duration,
      userId,
      method,
      path,
      statusCode,
    } as LogContext)
  }

  // Convenience method for lead activity logging
  leadActivity(action: string, leadId: string, userId: string, details?: Record<string, unknown>): void {
    this.info(`Lead activity: ${action}`, {
      action,
      leadId,
      userId,
      ...details,
    })
  }

  // Audit log method
  audit(action: string, entityType: string, entityId: string | undefined, userId: string | undefined, details?: Record<string, unknown>): void {
    this.info(`Audit: ${action}`, {
      action,
      entityType,
      entityId,
      userId,
      ...details,
    })
  }
}

// Export singleton instance
export const logger = new Logger()

// Log API error helper
export function logApiError(method: string, path: string, error: unknown, userId?: string): void {
  const err = error instanceof Error ? error : new Error(String(error))
  logger.error(`API Error: ${method} ${path}`, err, {
    action: 'api_error',
    method,
    path,
    userId,
  })
}

// Export type for external use
export type { LogLevel, LogContext, LogEntry }
