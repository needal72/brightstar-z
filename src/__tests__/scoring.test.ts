import { describe, it, expect } from 'vitest'
import {
  calculateWeightedValue,
  calculateWinRate,
  calculateAverageDealSize,
  getPipelineMetrics,
  scoreLeadQuality,
} from '@/lib/analytics/forecasting'
import type { Lead } from '@/lib/validations/lead'

// Mock lead data
const mockLeads: Lead[] = [
  {
    id: '1',
    companyName: 'Test Company 1',
    contactName: 'John Doe',
    email: 'john@test.com',
    phone: '+1234567890',
    location: 'Manama',
    country: 'Bahrain',
    industryType: 'Developer',
    category: 'Commercial Marina',
    projectScale: 'Large',
    score: 85,
    painPoints: '["Rusting Docks","High Maintenance Costs"]',
    discoverySource: 'LinkedIn',
    stage: 'Negotiation',
    notes: '',
    estimatedValue: 1000000,
    winProbability: 0.6,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    messages: [],
  },
  {
    id: '2',
    companyName: 'Test Company 2',
    contactName: 'Jane Smith',
    email: 'jane@test.com',
    phone: '+0987654321',
    location: 'Dubai',
    country: 'UAE',
    industryType: 'Port Authority',
    category: 'Barge Service',
    projectScale: 'Large',
    score: 90,
    painPoints: '["Corrosion Problems"]',
    discoverySource: 'Google Maps',
    stage: 'Won',
    notes: '',
    estimatedValue: 2000000,
    winProbability: 1,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    messages: [],
  },
  {
    id: '3',
    companyName: 'Test Company 3',
    contactName: 'Bob Wilson',
    email: 'bob@test.com',
    phone: '+1122334455',
    location: 'Jeddah',
    country: 'KSA',
    industryType: 'Marine Contractor',
    category: 'Private/Residential',
    projectScale: 'Medium',
    score: 60,
    painPoints: null,
    discoverySource: 'Manual',
    stage: 'Lost',
    notes: '',
    estimatedValue: 500000,
    winProbability: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    messages: [],
  },
]

describe('Lead Scoring Analytics', () => {
  describe('calculateWeightedValue', () => {
    it('should calculate weighted pipeline value correctly', () => {
      const activeLeads = mockLeads.filter((l) => l.stage !== 'Lost')
      const weightedValue = calculateWeightedValue(activeLeads)

      // Lead 1: 1000000 * 0.6 = 600000
      // Lead 2: 2000000 * 1.0 = 2000000
      // Total: 2600000
      expect(weightedValue).toBe(2600000)
    })

    it('should return 0 for empty leads array', () => {
      expect(calculateWeightedValue([])).toBe(0)
    })
  })

  describe('calculateWinRate', () => {
    it('should calculate win rate from closed deals', () => {
      const winRate = calculateWinRate(mockLeads)

      // 1 Won out of 2 closed deals (Won + Lost)
      expect(winRate).toBe(0.5)
    })

    it('should return 0 when no closed deals', () => {
      const activeLeads = mockLeads.filter((l) => l.stage !== 'Won' && l.stage !== 'Lost')
      expect(calculateWinRate(activeLeads)).toBe(0)
    })
  })

  describe('calculateAverageDealSize', () => {
    it('should calculate average deal size correctly', () => {
      const avgSize = calculateAverageDealSize(mockLeads)

      // (1000000 + 2000000 + 500000) / 3 = 1166666.67
      expect(avgSize).toBeCloseTo(1166666.67, 2)
    })

    it('should return 0 for leads without value', () => {
      const leadsWithoutValue = mockLeads.map((l) => ({ ...l, estimatedValue: null }))
      expect(calculateAverageDealSize(leadsWithoutValue)).toBe(0)
    })
  })

  describe('getPipelineMetrics', () => {
    it('should return comprehensive pipeline metrics', () => {
      const metrics = getPipelineMetrics(mockLeads)

      expect(metrics.totalLeads).toBe(2) // Excludes Lost
      expect(metrics.totalValue).toBe(3000000)
      expect(metrics.winRate).toBe(0.5)
      expect(metrics.byStage).toHaveProperty('Won')
      expect(metrics.byStage).toHaveProperty('Negotiation')
      expect(metrics.byCountry).toHaveProperty('Bahrain')
      expect(metrics.byCategory).toHaveProperty('Commercial Marina')
    })
  })

  describe('scoreLeadQuality', () => {
    it('should score high-value leads correctly', () => {
      const result = scoreLeadQuality(mockLeads[0])

      expect(result.score).toBeGreaterThan(0)
      expect(result.factors.length).toBeGreaterThan(0)
      expect(result.factors).toContain('Large-scale project')
    })

    it('should identify port authority leads as high-value', () => {
      const result = scoreLeadQuality(mockLeads[1])

      expect(result.factors).toContain('Port Authority (high-value segment)')
    })
  })
})
