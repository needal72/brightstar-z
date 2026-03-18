/**
 * Data Export Service
 * Export leads and analytics to CSV and Excel formats
 */

import type { Lead, Message, Activity } from '@prisma/client'

// CSV Escape helper
function escapeCSV(value: unknown): string {
  if (value === null || value === undefined) return ''
  const str = String(value)
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`
  }
  return str
}

// Convert array to CSV
function arrayToCSV(data: Record<string, unknown>[], headers: string[]): string {
  const rows = [
    headers.join(','), // Header row
    ...data.map((row) =>
      headers.map((header) => escapeCSV(row[header])).join(',')
    ),
  ]
  return rows.join('\n')
}

/**
 * Lead export configuration
 */
const LEAD_EXPORT_HEADERS = [
  'id',
  'companyName',
  'contactName',
  'email',
  'phone',
  'location',
  'country',
  'industryType',
  'category',
  'projectScale',
  'score',
  'stage',
  'estimatedValue',
  'winProbability',
  'discoverySource',
  'painPoints',
  'notes',
  'lastContactAt',
  'nextFollowUpAt',
  'createdAt',
  'updatedAt',
]

/**
 * Export leads to CSV format
 */
export function exportLeadsToCSV(leads: Lead[]): string {
  const data = leads.map((lead) => ({
    ...lead,
    estimatedValue: lead.estimatedValue || '',
    winProbability: lead.winProbability || '',
    painPoints: lead.painPoints || '',
    notes: lead.notes || '',
    lastContactAt: lead.lastContactAt?.toISOString() || '',
    nextFollowUpAt: lead.nextFollowUpAt?.toISOString() || '',
    createdAt: lead.createdAt.toISOString(),
    updatedAt: lead.updatedAt.toISOString(),
  }))

  return arrayToCSV(data, LEAD_EXPORT_HEADERS)
}

/**
 * Export leads to Excel-compatible CSV (with BOM)
 */
export function exportLeadsToExcel(leads: Lead[]): string {
  // Add UTF-8 BOM for Excel compatibility
  const BOM = '\uFEFF'
  return BOM + exportLeadsToCSV(leads)
}

/**
 * Analytics export configuration
 */
const ANALYTICS_EXPORT_HEADERS = [
  'metric',
  'value',
  'period',
  'calculatedAt',
]

/**
 * Export pipeline analytics to CSV
 */
export function exportAnalyticsToCSV(analytics: {
  totalLeads: number
  totalValue: number
  weightedValue: number
  avgDealSize: number
  winRate: number
  byStage: Record<string, { count: number; value: number; weightedValue: number }>
  byCountry: Record<string, { count: number; value: number }>
  byCategory: Record<string, { count: number; value: number }>
}): string {
  const rows: Record<string, unknown>[] = []

  // Overall metrics
  rows.push(
    { metric: 'Total Leads', value: analytics.totalLeads, period: 'current', calculatedAt: new Date().toISOString() },
    { metric: 'Total Pipeline Value', value: analytics.totalValue, period: 'current', calculatedAt: new Date().toISOString() },
    { metric: 'Weighted Pipeline Value', value: analytics.weightedValue, period: 'current', calculatedAt: new Date().toISOString() },
    { metric: 'Average Deal Size', value: analytics.avgDealSize, period: 'current', calculatedAt: new Date().toISOString() },
    { metric: 'Win Rate', value: `${(analytics.winRate * 100).toFixed(1)}%`, period: 'current', calculatedAt: new Date().toISOString() }
  )

  // By stage
  for (const [stage, data] of Object.entries(analytics.byStage)) {
    rows.push({
      metric: `Stage: ${stage}`,
      value: data.count,
      period: 'current',
      calculatedAt: new Date().toISOString(),
    })
  }

  // By country
  for (const [country, data] of Object.entries(analytics.byCountry)) {
    rows.push({
      metric: `Country: ${country}`,
      value: data.count,
      period: 'current',
      calculatedAt: new Date().toISOString(),
    })
  }

  return arrayToCSV(rows, ANALYTICS_EXPORT_HEADERS)
}

/**
 * Message history export
 */
const MESSAGE_EXPORT_HEADERS = [
  'id',
  'leadId',
  'leadCompany',
  'messageType',
  'channel',
  'status',
  'sentAt',
  'deliveredAt',
  'openedAt',
  'createdAt',
]

/**
 * Export message history to CSV
 */
export function exportMessagesToCSV(
  messages: (Message & { lead?: { companyName: string } })[]
): string {
  const data = messages.map((msg) => ({
    id: msg.id,
    leadId: msg.leadId,
    leadCompany: msg.lead?.companyName || '',
    messageType: msg.messageType,
    channel: msg.channel,
    status: msg.status,
    sentAt: msg.sentAt?.toISOString() || '',
    deliveredAt: msg.deliveredAt?.toISOString() || '',
    openedAt: msg.openedAt?.toISOString() || '',
    createdAt: msg.createdAt.toISOString(),
  }))

  return arrayToCSV(data, MESSAGE_EXPORT_HEADERS)
}

/**
 * Activity log export
 */
const ACTIVITY_EXPORT_HEADERS = [
  'id',
  'type',
  'description',
  'leadId',
  'userId',
  'createdAt',
]

/**
 * Export activity log to CSV
 */
export function exportActivitiesToCSV(activities: Activity[]): string {
  const data = activities.map((activity) => ({
    ...activity,
    leadId: activity.leadId || '',
    createdAt: activity.createdAt.toISOString(),
  }))

  return arrayToCSV(data, ACTIVITY_EXPORT_HEADERS)
}

/**
 * Generate filename with timestamp
 */
export function generateExportFilename(prefix: string): string {
  const timestamp = new Date().toISOString().split('T')[0]
  return `${prefix}_${timestamp}.csv`
}
