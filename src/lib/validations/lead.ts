import { z } from 'zod'

// GCC Countries
export const COUNTRIES = ['Bahrain', 'KSA', 'UAE', 'Oman', 'Qatar'] as const

// Industry Types
export const INDUSTRY_TYPES = ['Developer', 'Port Authority', 'Marine Contractor', 'Private Owner'] as const

// Lead Categories
export const CATEGORIES = ['Private/Residential', 'Commercial Marina', 'Barge Service'] as const

// Project Scales
export const PROJECT_SCALES = ['Small', 'Medium', 'Large'] as const

// Discovery Sources
export const DISCOVERY_SOURCES = ['LinkedIn', 'Google Maps', 'Construction News', 'Manual', 'Apollo'] as const

// Pipeline Stages
export const STAGES = ['New Lead', 'Qualified', 'Proposal Sent', 'Negotiation', 'Won', 'Lost'] as const

// Message Types
export const MESSAGE_TYPES = ['Initial Outreach', 'Follow-up', 'Proposal'] as const

// Pain Points
export const PAIN_POINTS = [
  'Rusting Docks',
  'Barnacle Issues',
  'Frequent Repairs',
  'Corrosion Problems',
  'High Maintenance Costs',
  'Safety Concerns',
  'Outdated Infrastructure',
  'Environmental Regulations',
] as const

// Lead validation schema
export const leadSchema = z.object({
  companyName: z.string().min(1, 'Company name is required').max(200),
  contactName: z.string().min(1, 'Contact name is required').max(200),
  email: z.string().email('Invalid email address').optional().or(z.literal('')),
  phone: z.string().max(50).optional().or(z.literal('')),
  location: z.string().min(1, 'Location is required').max(200),
  country: z.enum(COUNTRIES, { errorMap: () => ({ message: 'Invalid country' }) }),
  industryType: z.enum(INDUSTRY_TYPES, { errorMap: () => ({ message: 'Invalid industry type' }) }),
  category: z.enum(CATEGORIES, { errorMap: () => ({ message: 'Invalid category' }) }),
  projectScale: z.enum(PROJECT_SCALES, { errorMap: () => ({ message: 'Invalid project scale' }) }),
  discoverySource: z.enum(DISCOVERY_SOURCES, { errorMap: () => ({ message: 'Invalid discovery source' }) }),
  notes: z.string().max(2000).optional().or(z.literal('')),
  estimatedValue: z.number().min(0).optional(),
})

export const leadUpdateSchema = leadSchema.partial()

// Lead scoring validation schema
export const scoringSchema = z.object({
  budget: z.enum(['Low', 'Medium', 'High']),
  timeline: z.enum(['Immediate', 'Short-term', 'Long-term']),
  projectSize: z.enum(['Small', 'Medium', 'Large']),
  painPoints: z.array(z.enum(PAIN_POINTS)).optional(),
})

// Message generation validation schema
export const messageGenerationSchema = z.object({
  leadId: z.string().min(1, 'Lead ID is required'),
  messageType: z.enum(MESSAGE_TYPES),
  customizations: z.object({
    projectType: z.string().optional(),
    specificPainPoint: z.string().optional(),
  }).optional(),
})

// Email sending validation schema
export const emailSchema = z.object({
  to: z.string().email('Invalid recipient email'),
  subject: z.string().min(1, 'Subject is required').max(200),
  content: z.string().min(1, 'Content is required'),
  leadId: z.string().optional(),
})

// Discovery search validation schema
export const discoverySchema = z.object({
  country: z.enum(['All', ...COUNTRIES]).optional(),
  industryType: z.enum(['All', ...INDUSTRY_TYPES]).optional(),
  discoverySource: z.enum(['All', ...DISCOVERY_SOURCES]).optional(),
  searchQuery: z.string().max(200).optional(),
})

// Type exports
export type LeadInput = z.infer<typeof leadSchema>
export type LeadUpdate = z.infer<typeof leadUpdateSchema>
export type ScoringInput = z.infer<typeof scoringSchema>
export type MessageGenerationInput = z.infer<typeof messageGenerationSchema>
export type EmailInput = z.infer<typeof emailSchema>
export type DiscoveryInput = z.infer<typeof discoverySchema>
