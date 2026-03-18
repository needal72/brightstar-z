/**
 * Deal Forecasting & Analytics Module
 * Provides pipeline analytics, win probability calculations, and forecasting
 */

import type { Lead } from '@/lib/validations/lead'

// Win probability by stage (based on historical data)
const STAGE_WIN_PROBABILITY: Record<string, number> = {
  'New Lead': 0.10,
  'Qualified': 0.25,
  'Proposal Sent': 0.40,
  'Negotiation': 0.60,
  'Won': 1.00,
  'Lost': 0.00,
}

// Average deal duration by stage (in days)
const STAGE_DURATION_DAYS: Record<string, number> = {
  'New Lead': 7,
  'Qualified': 14,
  'Proposal Sent': 21,
  'Negotiation': 30,
}

export interface PipelineMetrics {
  totalLeads: number
  totalValue: number
  weightedValue: number
  avgDealSize: number
  winRate: number
  byStage: Record<string, { count: number; value: number; weightedValue: number }>
  byCountry: Record<string, { count: number; value: number }>
  byCategory: Record<string, { count: number; value: number }>
}

export interface ForecastData {
  month: string
  expectedRevenue: number
  confidence: 'low' | 'medium' | 'high'
  dealsProjected: number
}

/**
 * Calculate weighted pipeline value
 */
export function calculateWeightedValue(leads: Lead[]): number {
  return leads.reduce((sum, lead) => {
    const probability = lead.winProbability ?? STAGE_WIN_PROBABILITY[lead.stage] ?? 0
    return sum + (lead.estimatedValue ?? 0) * probability
  }, 0)
}

/**
 * Calculate win rate from closed deals
 */
export function calculateWinRate(leads: Lead[]): number {
  const closedDeals = leads.filter((l) => l.stage === 'Won' || l.stage === 'Lost')
  if (closedDeals.length === 0) return 0

  const wonDeals = closedDeals.filter((l) => l.stage === 'Won')
  return wonDeals.length / closedDeals.length
}

/**
 * Calculate average deal size
 */
export function calculateAverageDealSize(leads: Lead[]): number {
  const dealsWithValue = leads.filter((l) => l.estimatedValue && l.estimatedValue > 0)
  if (dealsWithValue.length === 0) return 0

  const totalValue = dealsWithValue.reduce((sum, l) => sum + (l.estimatedValue ?? 0), 0)
  return totalValue / dealsWithValue.length
}

/**
 * Get comprehensive pipeline metrics
 */
export function getPipelineMetrics(leads: Lead[]): PipelineMetrics {
  const activeLeads = leads.filter((l) => l.stage !== 'Lost')

  // By stage
  const byStage: Record<string, { count: number; value: number; weightedValue: number }> = {}
  for (const stage of ['New Lead', 'Qualified', 'Proposal Sent', 'Negotiation', 'Won']) {
    const stageLeads = leads.filter((l) => l.stage === stage)
    const value = stageLeads.reduce((sum, l) => sum + (l.estimatedValue ?? 0), 0)
    const probability = STAGE_WIN_PROBABILITY[stage]
    byStage[stage] = {
      count: stageLeads.length,
      value,
      weightedValue: value * probability,
    }
  }

  // By country
  const byCountry: Record<string, { count: number; value: number }> = {}
  for (const lead of activeLeads) {
    if (!byCountry[lead.country]) {
      byCountry[lead.country] = { count: 0, value: 0 }
    }
    byCountry[lead.country].count++
    byCountry[lead.country].value += lead.estimatedValue ?? 0
  }

  // By category
  const byCategory: Record<string, { count: number; value: number }> = {}
  for (const lead of activeLeads) {
    if (!byCategory[lead.category]) {
      byCategory[lead.category] = { count: 0, value: 0 }
    }
    byCategory[lead.category].count++
    byCategory[lead.category].value += lead.estimatedValue ?? 0
  }

  return {
    totalLeads: activeLeads.length,
    totalValue: activeLeads.reduce((sum, l) => sum + (l.estimatedValue ?? 0), 0),
    weightedValue: calculateWeightedValue(activeLeads),
    avgDealSize: calculateAverageDealSize(activeLeads),
    winRate: calculateWinRate(leads),
    byStage,
    byCountry,
    byCategory,
  }
}

/**
 * Generate 6-month revenue forecast
 */
export function generateForecast(leads: Lead[]): ForecastData[] {
  const forecast: ForecastData[] = []
  const now = new Date()

  // Get leads in pipeline with expected close timeline
  const pipelineLeads = leads.filter(
    (l) => !['Won', 'Lost', 'New Lead'].includes(l.stage) && l.estimatedValue
  )

  for (let i = 0; i < 6; i++) {
    const targetMonth = new Date(now.getFullYear(), now.getMonth() + i + 1, 1)
    const monthStr = targetMonth.toISOString().slice(0, 7)

    // Calculate expected revenue for this month
    let expectedRevenue = 0
    let dealCount = 0

    for (const lead of pipelineLeads) {
      const stageDuration = STAGE_DURATION_DAYS[lead.stage] ?? 30
      const leadAge = lead.createdAt ? Math.floor((Date.now() - new Date(lead.createdAt).getTime()) / (1000 * 60 * 60 * 24)) : 0
      const remainingDays = stageDuration - leadAge

      // If this lead is expected to close in this month
      if (remainingDays <= (i + 1) * 30 && remainingDays > i * 30) {
        const probability = STAGE_WIN_PROBABILITY[lead.stage] ?? 0
        expectedRevenue += (lead.estimatedValue ?? 0) * probability
        dealCount++
      }
    }

    // Determine confidence level
    let confidence: 'low' | 'medium' | 'high'
    if (i < 2) confidence = 'high'
    else if (i < 4) confidence = 'medium'
    else confidence = 'low'

    forecast.push({
      month: monthStr,
      expectedRevenue: Math.round(expectedRevenue),
      confidence,
      dealsProjected: dealCount,
    })
  }

  return forecast
}

/**
 * Calculate lead velocity (leads added per week)
 */
export function calculateLeadVelocity(leads: Lead[], weeks: number = 4): number {
  const cutoffDate = new Date()
  cutoffDate.setDate(cutoffDate.getDate() - weeks * 7)

  const recentLeads = leads.filter((l) => new Date(l.createdAt) >= cutoffDate)
  return recentLeads.length / weeks
}

/**
 * Get conversion funnel data
 */
export function getConversionFunnel(leads: Lead[]): { stage: string; count: number; conversionRate: number }[] {
  const stages = ['New Lead', 'Qualified', 'Proposal Sent', 'Negotiation', 'Won']
  const funnel: { stage: string; count: number; conversionRate: number }[] = []

  let previousCount = leads.length

  for (const stage of stages) {
    const count = leads.filter((l) => l.stage === stage).length
    const conversionRate = previousCount > 0 ? (count / previousCount) * 100 : 0

    funnel.push({ stage, count, conversionRate: Math.round(conversionRate * 10) / 10 })
    previousCount = count
  }

  return funnel
}

/**
 * Score lead quality for prioritization
 */
export function scoreLeadQuality(lead: Lead): { score: number; factors: string[] } {
  let score = 0
  const factors: string[] = []

  // Budget indicators
  if (lead.estimatedValue && lead.estimatedValue >= 1000000) {
    score += 25
    factors.push('High-value opportunity ($1M+)')
  } else if (lead.estimatedValue && lead.estimatedValue >= 500000) {
    score += 15
    factors.push('Medium-value opportunity ($500K+)')
  }

  // Project scale
  if (lead.projectScale === 'Large') {
    score += 20
    factors.push('Large-scale project')
  } else if (lead.projectScale === 'Medium') {
    score += 10
    factors.push('Medium-scale project')
  }

  // Pain points (more pain = higher value)
  if (lead.painPoints) {
    try {
      const painPoints = JSON.parse(lead.painPoints)
      if (painPoints.length >= 3) {
        score += 20
        factors.push('Multiple pain points identified')
      } else if (painPoints.length >= 1) {
        score += 10
        factors.push('Pain points identified')
      }
    } catch {
      // Ignore parsing errors
    }
  }

  // Industry type
  if (lead.industryType === 'Port Authority') {
    score += 15
    factors.push('Port Authority (high-value segment)')
  } else if (lead.industryType === 'Developer') {
    score += 10
    factors.push('Developer (growth segment)')
  }

  return { score, factors }
}
