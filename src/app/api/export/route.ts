import { NextRequest, NextResponse } from 'next/server'
import { getAuthUser, isAuthenticated } from '@/lib/auth'
import { db } from '@/lib/db'
import {
  exportLeadsToCSV,
  exportAnalyticsToCSV,
  exportMessagesToCSV,
  generateExportFilename,
} from '@/lib/export/data-export'
import { getPipelineMetrics } from '@/lib/analytics/forecasting'

/**
 * @swagger
 * /api/export:
 *   get:
 *     summary: Export data to CSV
 *     description: Export leads, analytics, or messages to CSV format
 *     tags: [Export]
 *     parameters:
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *           enum: [leads, analytics, messages]
 *         required: true
 *         description: Type of data to export
 *     responses:
 *       200:
 *         description: CSV file
 *         content:
 *           text/csv:
 *             schema:
 *               type: string
 *       401:
 *         description: Unauthorized
 */
export async function GET(request: NextRequest) {
  try {
    const authenticated = await isAuthenticated()
    if (!authenticated) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const user = await getAuthUser()
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const { searchParams } = new URL(request.url)
    const type = searchParams.get('type') || 'leads'

    let csvContent: string
    let filename: string

    switch (type) {
      case 'leads': {
        const leads = await db.lead.findMany({
          where: { userId: user.id },
          orderBy: { createdAt: 'desc' },
        })
        csvContent = exportLeadsToCSV(leads)
        filename = generateExportFilename('brightstar_leads')
        break
      }

      case 'analytics': {
        const leads = await db.lead.findMany({
          where: { userId: user.id },
          include: {
            messages: {
              orderBy: { createdAt: 'desc' },
              take: 5,
            },
          },
        })
        const analytics = getPipelineMetrics(leads)
        csvContent = exportAnalyticsToCSV(analytics)
        filename = generateExportFilename('brightstar_analytics')
        break
      }

      case 'messages': {
        const messages = await db.message.findMany({
          where: { userId: user.id },
          include: { lead: { select: { companyName: true } } },
          orderBy: { createdAt: 'desc' },
        })
        csvContent = exportMessagesToCSV(messages)
        filename = generateExportFilename('brightstar_messages')
        break
      }

      default:
        return NextResponse.json({ error: 'Invalid export type' }, { status: 400 })
    }

    return new NextResponse(csvContent, {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="${filename}"`,
      },
    })
  } catch (error) {
    console.error('Export failed:', error)
    return NextResponse.json(
      { error: 'Export failed', message: (error as Error).message },
      { status: 500 }
    )
  }
}
