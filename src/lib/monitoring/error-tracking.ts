/**
 * Error Tracking Module
 * Comprehensive error tracking with context for monitoring and debugging
 */

import { db } from '@/lib/db';

export interface ErrorContext {
  userId?: string;
  requestId?: string;
  path?: string;
  method?: string;
  body?: unknown;
  query?: Record<string, string>;
  headers?: Record<string, string>;
  ip?: string;
  userAgent?: string;
  timestamp?: string;
  environment?: string;
  additionalData?: Record<string, unknown>;
}

export interface TrackedError {
  id: string;
  message: string;
  stack?: string;
  code?: string;
  statusCode?: number;
  context: ErrorContext;
  fingerprint: string;
  occurrences: number;
  firstSeen: string;
  lastSeen: string;
}

// In-memory error store (in production, use a proper error tracking service)
const errorStore = new Map<string, TrackedError>();

// Generate a fingerprint for similar errors
function generateFingerprint(error: Error, context: ErrorContext): string {
  const parts = [
    error.message,
    context.path,
    context.method,
  ];
  
  // Include first line of stack trace for better grouping
  const firstStackLine = error.stack?.split('\n')[1]?.trim();
  if (firstStackLine) {
    parts.push(firstStackLine);
  }
  
  return parts.filter(Boolean).join('|');
}

// Generate unique ID
function generateId(): string {
  return `err_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
}

// Track an error with context
export async function trackError(
  error: Error,
  context: ErrorContext = {}
): Promise<TrackedError> {
  const now = new Date().toISOString();
  const fingerprint = generateFingerprint(error, context);
  
  // Check if we've seen this error before
  const existing = errorStore.get(fingerprint);
  
  if (existing) {
    existing.occurrences++;
    existing.lastSeen = now;
    existing.context = {
      ...existing.context,
      ...context,
      additionalData: {
        ...existing.context.additionalData,
        ...context.additionalData,
      },
    };
    return existing;
  }
  
  // Create new tracked error
  const trackedError: TrackedError = {
    id: generateId(),
    message: error.message,
    stack: error.stack,
    code: (error as any).code,
    statusCode: (error as any).statusCode || (error as any).status,
    context: {
      ...context,
      timestamp: now,
      environment: process.env.NODE_ENV,
    },
    fingerprint,
    occurrences: 1,
    firstSeen: now,
    lastSeen: now,
  };
  
  errorStore.set(fingerprint, trackedError);
  
  // Log to database if we have user context
  try {
    await db.auditLog.create({
      data: {
        userId: context.userId || undefined,
        action: 'ERROR_OCCURRED',
        entityType: 'Error',
        entityId: trackedError.id,
        details: JSON.stringify({
          message: error.message,
          code: trackedError.code,
          statusCode: trackedError.statusCode,
          path: context.path,
          method: context.method,
          fingerprint,
        }),
        ipAddress: context.ip,
        userAgent: context.userAgent,
      },
    });
  } catch (dbError) {
    console.error('[ErrorTracking] Failed to log error to database:', dbError);
  }
  
  // In production, send to error tracking service (Sentry, Bugsnag, etc.)
  if (process.env.NODE_ENV === 'production') {
    console.error('[ErrorTracking] Production error:', trackedError);
  }
  
  return trackedError;
}

// Create a custom error class
export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly isOperational: boolean;
  
  constructor(message: string, statusCode: number = 500, code: string = 'INTERNAL_ERROR') {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.isOperational = true;
    
    Error.captureStackTrace(this, this.constructor);
  }
}

// Predefined error types
export class ValidationError extends AppError {
  constructor(message: string) {
    super(message, 400, 'VALIDATION_ERROR');
  }
}

export class UnauthorizedError extends AppError {
  constructor(message: string = 'Unauthorized') {
    super(message, 401, 'UNAUTHORIZED');
  }
}

export class ForbiddenError extends AppError {
  constructor(message: string = 'Forbidden') {
    super(message, 403, 'FORBIDDEN');
  }
}

export class NotFoundError extends AppError {
  constructor(message: string = 'Resource not found') {
    super(message, 404, 'NOT_FOUND');
  }
}

export class ConflictError extends AppError {
  constructor(message: string) {
    super(message, 409, 'CONFLICT');
  }
}

export class RateLimitError extends AppError {
  constructor(retryAfter: number) {
    super(`Rate limit exceeded. Retry after ${retryAfter} seconds`, 429, 'RATE_LIMIT_EXCEEDED');
  }
}

export class AIServiceError extends AppError {
  constructor(message: string = 'AI service unavailable') {
    super(message, 503, 'AI_SERVICE_ERROR');
  }
}

// Get error statistics
export function getErrorStats(): {
  totalErrors: number;
  uniqueErrors: number;
  recentErrors: TrackedError[];
  errorsByCode: Record<string, number>;
  errorsByPath: Record<string, number>;
} {
  const errors = Array.from(errorStore.values());
  const recentErrors = errors
    .sort((a, b) => new Date(b.lastSeen).getTime() - new Date(a.lastSeen).getTime())
    .slice(0, 10);
  
  const errorsByCode: Record<string, number> = {};
  const errorsByPath: Record<string, number> = {};
  
  for (const error of errors) {
    const code = error.code || 'UNKNOWN';
    errorsByCode[code] = (errorsByCode[code] || 0) + error.occurrences;
    
    const path = error.context.path || 'unknown';
    errorsByPath[path] = (errorsByPath[path] || 0) + error.occurrences;
  }
  
  return {
    totalErrors: errors.reduce((sum, e) => sum + e.occurrences, 0),
    uniqueErrors: errors.length,
    recentErrors,
    errorsByCode,
    errorsByPath,
  };
}

// Clear old errors (cleanup)
export function cleanupOldErrors(maxAge: number = 7 * 24 * 60 * 60 * 1000): void {
  const cutoff = Date.now() - maxAge;
  
  for (const [fingerprint, error] of errorStore.entries()) {
    if (new Date(error.lastSeen).getTime() < cutoff) {
      errorStore.delete(fingerprint);
    }
  }
}

// Export error store for testing
export { errorStore };
