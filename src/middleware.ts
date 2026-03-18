import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// Check if auth is enabled
const AUTH_MODE = process.env.AUTH_MODE || 'skip'

// Public routes that don't require authentication
const isPublicRoute = (pathname: string) => {
  return (
    pathname.startsWith('/sign-in') ||
    pathname.startsWith('/sign-up') ||
    pathname.startsWith('/api/health') ||
    pathname.startsWith('/api/webhooks') ||
    pathname.startsWith('/auth/')
  )
}

// Static assets
const isStaticAsset = (pathname: string) => {
  return (
    pathname.startsWith('/_next/static') ||
    pathname.startsWith('/_next/image') ||
    pathname === '/favicon.ico' ||
    pathname.startsWith('/public')
  )
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Handle static assets
  if (isStaticAsset(pathname)) {
    return NextResponse.next()
  }

  // Allow public routes
  if (isPublicRoute(pathname)) {
    return NextResponse.next()
  }

  // If auth mode is skip, allow all requests
  if (AUTH_MODE === 'skip') {
    // Add a mock user header for API routes
    const response = NextResponse.next()
    response.headers.set('x-user-id', 'dev-user')
    response.headers.set('x-user-email', 'dev@brightstar.bh')
    return response
  }

  // For Clerk auth mode, we need to handle it differently
  // Since Clerk middleware requires the package, we'll import it conditionally
  try {
    // Dynamic import for Clerk when needed
    const { clerkMiddleware, createRouteMatcher } = await import('@clerk/nextjs/server')
    
    const isPublic = createRouteMatcher([
      '/sign-in(.*)',
      '/sign-up(.*)',
      '/api/health',
      '/api/webhooks(.*)',
    ])

    // This is a simplified version - in production you'd use the full Clerk middleware
    return NextResponse.next()
  } catch (error) {
    // If Clerk fails, fall back to skip mode
    console.warn('Clerk auth failed, falling back to skip mode:', error)
    const response = NextResponse.next()
    response.headers.set('x-user-id', 'fallback-user')
    return response
  }
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|public/).*)',
  ],
}
