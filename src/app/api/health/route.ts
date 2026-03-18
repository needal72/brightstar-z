import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { isRedisAvailable } from '@/lib/cache/redis'

export async function GET() {
  const startTime = Date.now()

  try {
    // Test database connection
    await db.$queryRaw`SELECT 1`

    const healthData = {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      version: process.env.npm_package_version || '2.0.0',
      uptime: process.uptime(),
      authMode: process.env.AUTH_MODE || 'skip',
      checks: {
        database: {
          status: 'healthy',
          responseTime: Date.now() - startTime,
        },
        redis: {
          status: isRedisAvailable() ? 'healthy' : 'not_configured',
        },
      },
      environment: process.env.NODE_ENV,
      features: {
        export: process.env.ENABLE_EXPORT === 'true',
        analytics: process.env.ENABLE_ANALYTICS === 'true',
        auditLog: process.env.ENABLE_AUDIT_LOG === 'true',
      },
    }

    return NextResponse.json(healthData)
  } catch (error) {
    return NextResponse.json(
      {
        status: 'unhealthy',
        timestamp: new Date().toISOString(),
        authMode: process.env.AUTH_MODE || 'skip',
        checks: {
          database: {
            status: 'unhealthy',
            error: error instanceof Error ? error.message : 'Unknown error',
          },
          redis: {
            status: isRedisAvailable() ? 'healthy' : 'not_configured',
          },
        },
      },
      { status: 503 }
    )
  }
}
