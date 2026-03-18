export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

interface LogEntry {
  level: LogLevel;
  message: string;
  timestamp: string;
  context?: Record<string, unknown>;
  error?: Error;
}

class Logger {
  private formatMessage(entry: LogEntry): string {
    const baseMessage = `[${entry.timestamp}] [${entry.level.toUpperCase()}] ${entry.message}`;
    
    if (entry.context) {
      return `${baseMessage} ${JSON.stringify(entry.context)}`;
    }
    
    if (entry.error) {
      return `${baseMessage}\nError: ${entry.error.message}\nStack: ${entry.error.stack}`;
    }
    
    return baseMessage;
  }

  private shouldLog(level: LogLevel): boolean {
    const levels: LogLevel[] = ['debug', 'info', 'warn', 'error'];
    const currentLevel = (process.env.LOG_LEVEL || 'info') as LogLevel;
    return levels.indexOf(level) >= levels.indexOf(currentLevel);
  }

  debug(message: string, context?: Record<string, unknown>): void {
    if (!this.shouldLog('debug')) return;
    console.debug(this.formatMessage({
      level: 'debug',
      message,
      timestamp: new Date().toISOString(),
      context,
    }));
  }

  info(message: string, context?: Record<string, unknown>): void {
    if (!this.shouldLog('info')) return;
    console.log(this.formatMessage({
      level: 'info',
      message,
      timestamp: new Date().toISOString(),
      context,
    }));
  }

  warn(message: string, context?: Record<string, unknown>): void {
    if (!this.shouldLog('warn')) return;
    console.warn(this.formatMessage({
      level: 'warn',
      message,
      timestamp: new Date().toISOString(),
      context,
    }));
  }

  error(message: string, error?: Error, context?: Record<string, unknown>): void {
    if (!this.shouldLog('error')) return;
    console.error(this.formatMessage({
      level: 'error',
      message,
      timestamp: new Date().toISOString(),
      error,
      context,
    }));
  }

  // Audit logging for important actions
  audit(action: string, entityType: string, entityId: string | undefined, userId: string | undefined, details?: Record<string, unknown>): void {
    this.info(`AUDIT: ${action}`, {
      action,
      entityType,
      entityId,
      userId,
      ...details,
    });
  }

  // API request logging
  request(method: string, path: string, statusCode: number, duration: number, userId?: string): void {
    this.info(`API Request: ${method} ${path}`, {
      method,
      path,
      statusCode,
      duration: `${duration}ms`,
      userId,
    });
  }
}

export const logger = new Logger();

// Export for use in API routes
export function logApiError(method: string, path: string, error: unknown, userId?: string): void {
  logger.error(`API Error: ${method} ${path}`, error instanceof Error ? error : new Error(String(error)), {
    userId,
  });
}
