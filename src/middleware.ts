import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'

// Public routes that don't require authentication
const isPublicRoute = createRouteMatcher([
  '/sign-in(.*)',
  '/sign-up(.*)',
  '/api/health',
  '/api/webhooks(.*)',
])

// Static assets
const isStaticAsset = createRouteMatcher([
  '/_next/static(.*)',
  '/_next/image(.*)',
  '/favicon.ico',
  '/public(.*)',
])

export default clerkMiddleware(async (auth, request) => {
  // Handle static assets
  if (isStaticAsset(request)) {
    return NextResponse.next()
  }

  // Allow public routes
  if (isPublicRoute(request)) {
    return
  }

  // Protect all other routes
  const { userId } = await auth()

  if (!userId) {
    // Redirect to sign-in for protected routes
    const signInUrl = new URL('/sign-in', request.url)
    signInUrl.searchParams.set('redirect_url', request.url)
    return Response.redirect(signInUrl)
  }
})

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|public/).*)',
  ],
}
