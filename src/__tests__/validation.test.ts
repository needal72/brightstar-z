import { describe, it, expect } from 'vitest'
import {
  leadCreateSchema,
  scoringSchema,
  messageGenerationSchema,
  emailSendSchema,
  sanitizeString,
  sanitizeObject,
} from '@/lib/validation'

describe('Validation Schemas', () => {
  describe('leadCreateSchema', () => {
    it('should validate a valid lead', () => {
      const validLead = {
        companyName: 'Test Company',
        contactName: 'John Doe',
        email: 'john@test.com',
        phone: '+1234567890',
        location: 'Manama',
        country: 'Bahrain',
        industryType: 'Developer',
        category: 'Commercial Marina',
        projectScale: 'Large',
        discoverySource: 'LinkedIn',
        estimatedValue: 1000000,
      }

      const result = leadCreateSchema.safeParse(validLead)
      expect(result.success).toBe(true)
    })

    it('should reject invalid email', () => {
      const invalidLead = {
        companyName: 'Test Company',
        contactName: 'John Doe',
        email: 'invalid-email',
        location: 'Manama',
        country: 'Bahrain',
        industryType: 'Developer',
        category: 'Commercial Marina',
        projectScale: 'Large',
        discoverySource: 'LinkedIn',
      }

      const result = leadCreateSchema.safeParse(invalidLead)
      expect(result.success).toBe(false)
    })

    it('should reject invalid country', () => {
      const invalidLead = {
        companyName: 'Test Company',
        contactName: 'John Doe',
        location: 'Manama',
        country: 'InvalidCountry',
        industryType: 'Developer',
        category: 'Commercial Marina',
        projectScale: 'Large',
        discoverySource: 'LinkedIn',
      }

      const result = leadCreateSchema.safeParse(invalidLead)
      expect(result.success).toBe(false)
    })

    it('should reject short company name', () => {
      const invalidLead = {
        companyName: 'A',
        contactName: 'John Doe',
        location: 'Manama',
        country: 'Bahrain',
        industryType: 'Developer',
        category: 'Commercial Marina',
        projectScale: 'Large',
        discoverySource: 'LinkedIn',
      }

      const result = leadCreateSchema.safeParse(invalidLead)
      expect(result.success).toBe(false)
    })
  })

  describe('scoringSchema', () => {
    it('should validate valid scoring input', () => {
      const validInput = {
        budget: 'High',
        timeline: 'Short-term',
        projectSize: 'Large',
        painPoints: ['Rusting Docks', 'Corrosion Problems'],
      }

      const result = scoringSchema.safeParse(validInput)
      expect(result.success).toBe(true)
    })

    it('should apply defaults for missing fields', () => {
      const minimalInput = {}

      const result = scoringSchema.safeParse(minimalInput)
      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data.budget).toBe('Medium')
        expect(result.data.timeline).toBe('Short-term')
        expect(result.data.projectSize).toBe('Medium')
      }
    })
  })

  describe('messageGenerationSchema', () => {
    it('should validate valid message generation input', () => {
      const validInput = {
        leadId: 'lead-123',
        messageType: 'Initial Outreach',
        customizations: {
          projectType: 'Marina',
          specificPainPoint: 'Rusting Docks',
        },
      }

      const result = messageGenerationSchema.safeParse(validInput)
      expect(result.success).toBe(true)
    })

    it('should reject missing leadId', () => {
      const invalidInput = {
        messageType: 'Initial Outreach',
      }

      const result = messageGenerationSchema.safeParse(invalidInput)
      expect(result.success).toBe(false)
    })

    it('should reject invalid message type', () => {
      const invalidInput = {
        leadId: 'lead-123',
        messageType: 'Invalid Type',
      }

      const result = messageGenerationSchema.safeParse(invalidInput)
      expect(result.success).toBe(false)
    })
  })

  describe('emailSendSchema', () => {
    it('should validate valid email input', () => {
      const validInput = {
        to: 'recipient@example.com',
        subject: 'Test Subject',
        body: 'Test email body content.',
      }

      const result = emailSendSchema.safeParse(validInput)
      expect(result.success).toBe(true)
    })

    it('should reject invalid email address', () => {
      const invalidInput = {
        to: 'invalid-email',
        subject: 'Test Subject',
        body: 'Test email body content.',
      }

      const result = emailSendSchema.safeParse(invalidInput)
      expect(result.success).toBe(false)
    })

    it('should reject empty subject', () => {
      const invalidInput = {
        to: 'recipient@example.com',
        subject: '',
        body: 'Test email body content.',
      }

      const result = emailSendSchema.safeParse(invalidInput)
      expect(result.success).toBe(false)
    })
  })
})

describe('Sanitization Functions', () => {
  describe('sanitizeString', () => {
    it('should remove HTML tags', () => {
      expect(sanitizeString('<script>alert("xss")</script>')).toBe('scriptalert("xss")/script')
    })

    it('should trim whitespace', () => {
      expect(sanitizeString('  hello world  ')).toBe('hello world')
    })

    it('should preserve normal text', () => {
      expect(sanitizeString('Normal Company Name')).toBe('Normal Company Name')
    })
  })

  describe('sanitizeObject', () => {
    it('should sanitize all string values in an object', () => {
      const input = {
        name: '  <script>test</script>  ',
        email: 'test@example.com',
        count: 5,
      }

      const result = sanitizeObject(input)

      expect(result.name).toBe('scripttest/script')
      expect(result.email).toBe('test@example.com')
      expect(result.count).toBe(5)
    })

    it('should sanitize nested objects', () => {
      const input = {
        company: {
          name: '  <b>Test</b>  ',
          location: 'Manama',
        },
      }

      const result = sanitizeObject(input)

      expect(result.company.name).toBe('bTest/b')
      expect(result.company.location).toBe('Manama')
    })

    it('should sanitize arrays', () => {
      const input = {
        tags: ['  <tag>one</tag>  ', 'two', 'three'],
      }

      const result = sanitizeObject(input)

      expect(result.tags[0]).toBe('tagone/tag')
      expect(result.tags[1]).toBe('two')
    })
  })
})
