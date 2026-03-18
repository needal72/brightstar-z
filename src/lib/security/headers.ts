/**
 * Security Headers Configuration
 * Implements CSP, CORS, CSRF protection for enterprise security
 */

import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// Content Security Policy configuration
const CSP_DIRECTIVES = {
  'default-src': ["'self'"],
  'script-src': [
    "'self'",
    "'unsafe-inline'", // Required for Next.js
    "'unsafe-eval'", // Required for some libraries
    'https://clerk.brightstar-z.com',
    'https://*.clerk.accounts.dev',
  ],
  'style-src': [
    "'self'",
    "'unsafe-inline'", // Required for Tailwind
  ],
  'img-src': [
    "'self'",
    'data:',
    'blob:',
    'https:',
  ],
  'font-src': ["'self'", 'data:'],
  'connect-src': [
    "'self'",
    'https://api.clerk.dev',
    'https://clerk.brightstar-z.com',
    'https://*.clerk.accounts.dev',
    'https://api.resend.com',
    'https://api.openai.com',
    'https://api.anthropic.com',
  ],
  'frame-ancestors': ["'none'"],
  'base-uri': ["'self'"],
  'form-action': ["'self'"],
  'object-src': ["'none'"],
}

// Generate CSP header value
function generateCSP(): string {
  return Object.entries(CSP_DIRECTIVES)
    .map(([directive, sources]) => `${directive} ${sources.join(' ')}`)
    .join('; ')
}

// CORS configuration
const CORS_CONFIG = {
  allowedOrigins: [
    'http://localhost:3000',
    'https://brightstar-z.vercel.app',
    'https://brightstar-z.com',
    process.env.NEXT_PUBLIC_APP_URL,
  ].filter(Boolean),
  allowedMethods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'X-Requested-With',
    'X-CSRF-Token',
    'X-Request-ID',
  ],
  exposedHeaders: ['X-Request-ID', 'X-RateLimit-Limit', 'X-RateLimit-Remaining'],
  maxAge: 86400, // 24 hours
  credentials: true,
}

// Check if origin is allowed
function isAllowedOrigin(origin: string | null): boolean {
  if (!origin) return true // Allow same-origin requests
  return CORS_CONFIG.allowedOrigins.includes(origin)
}

// Generate CSRF token
function generateCSRFToken(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 15)}`
}

// Validate CSRF token
function validateCSRFToken(request: NextRequest): boolean {
  const method = request.method.toUpperCase()

  // Skip CSRF for safe methods
  if (['GET', 'HEAD', 'OPTIONS'].includes(method)) {
    return true
  }

  const csrfToken = request.headers.get('X-CSRF-Token')
  const cookieToken = request.cookies.get('csrf_token')?.value

  if (!csrfToken || !cookieToken) {
    return false
  }

  return csrfToken === cookieToken
}

/**
 * Security middleware for applying headers and protections
 */
export function securityMiddleware(request: NextRequest): NextResponse | null {
  const response = NextResponse.next()
  const origin = request.headers.get('origin')

  // Apply Content Security Policy
  response.headers.set('Content-Security-Policy', generateCSP())

  // Apply CORS headers for API routes
  if (request.nextUrl.pathname.startsWith('/api/')) {
    if (isAllowedOrigin(origin)) {
      response.headers.set('Access-Control-Allow-Origin', origin || '*')
      response.headers.set('Access-Control-Allow-Methods', CORS_CONFIG.allowedMethods.join(', '))
      response.headers.set('Access-Control-Allow-Headers', CORS_CONFIG.allowedHeaders.join(', '))
      response.headers.set('Access-Control-Expose-Headers', CORS_CONFIG.exposedHeaders.join(', '))
      response.headers.set('Access-Control-Max-Age', CORS_CONFIG.maxAge.toString())

      if (CORS_CONFIG.credentials) {
        response.headers.set('Access-Control-Allow-Credentials', 'true')
      }
    }
  }

  // Apply security headers
  response.headers.set('X-Content-Type-Options', 'nosniff')
  response.headers.set('X-Frame-Options', 'DENY')
  response.headers.set('X-XSS-Protection', '1; mode=block')
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')

  // Add request ID for tracing
  const requestId = `${Date.now()}-${Math.random().toString(36).substring(2, 10)}`
  response.headers.set('X-Request-ID', requestId)

  // Handle CSRF for non-GET requests (skip for auth routes)
  const method = request.method.toUpperCase()
  if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
    // Skip CSRF validation for Clerk webhooks
    if (!request.nextUrl.pathname.includes('/webhooks/')) {
      if (!validateCSRFToken(request)) {
        return NextResponse.json(
          { error: 'Invalid CSRF token', code: 'CSRF_ERROR' },
          { status: 403 }
        )
      }
    }
  }

  // Set CSRF cookie for GET requests if not present
  if (['GET', 'HEAD'].includes(method) && !request.cookies.get('csrf_token')) {
    const csrfToken = generateCSRFToken()
    response.cookies.set('csrf_token', csrfToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/',
      maxAge: 60 * 60 * 24, // 24 hours
    })
  }

  return response
}

/**
 * Handle OPTIONS preflight requests
 */
export function handleCorsPreflightRequest(request: NextRequest): NextResponse {
  const origin = request.headers.get('origin')

  if (!isAllowedOrigin(origin)) {
    return new NextResponse(null, { status: 403 })
  }

  const response = new NextResponse(null, { status: 204 })

  response.headers.set('Access-Control-Allow-Origin', origin || '*')
  response.headers.set('Access-Control-Allow-Methods', CORS_CONFIG.allowedMethods.join(', '))
  response.headers.set('Access-Control-Allow-Headers', CORS_CONFIG.allowedHeaders.join(', '))
  response.headers.set('Access-Control-Max-Age', CORS_CONFIG.maxAge.toString())

  return response
}

// Export CSP for documentation
export { CSP_DIRECTIVES, CORS_CONFIG }
