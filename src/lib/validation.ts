import { z } from 'zod';

// Lead validation schemas
export const leadCreateSchema = z.object({
  companyName: z.string().min(2, 'Company name must be at least 2 characters').max(200),
  contactName: z.string().min(2, 'Contact name must be at least 2 characters').max(200),
  email: z.string().email('Invalid email format').max(200).nullable().optional(),
  phone: z.string().max(50).nullable().optional(),
  location: z.string().min(2, 'Location is required').max(200),
  country: z.enum(['Bahrain', 'KSA', 'UAE', 'Oman', 'Qatar'], {
    errorMap: () => ({ message: 'Please select a valid country' }),
  }),
  industryType: z.enum(['Developer', 'Port Authority', 'Marine Contractor', 'Private Owner'], {
    errorMap: () => ({ message: 'Please select a valid industry type' }),
  }),
  category: z.enum(['Private/Residential', 'Commercial Marina', 'Barge Service'], {
    errorMap: () => ({ message: 'Please select a valid category' }),
  }).default('Private/Residential'),
  projectScale: z.enum(['Small', 'Medium', 'Large'], {
    errorMap: () => ({ message: 'Please select a valid project scale' }),
  }).default('Small'),
  painPoints: z.array(z.string()).optional(),
  discoverySource: z.enum(['LinkedIn', 'Google Maps', 'Construction News', 'Manual', 'Web Search'], {
    errorMap: () => ({ message: 'Please select a valid discovery source' }),
  }).default('Manual'),
  notes: z.string().max(2000).nullable().optional(),
  estimatedValue: z.number().positive('Estimated value must be positive').nullable().optional(),
});

export const leadUpdateSchema = leadCreateSchema.partial();

export const leadFilterSchema = z.object({
  country: z.string().optional(),
  industryType: z.string().optional(),
  stage: z.string().optional(),
  category: z.string().optional(),
});

// Scoring validation schema
export const scoringSchema = z.object({
  budget: z.enum(['Low', 'Medium', 'High', 'Very High'], {
    errorMap: () => ({ message: 'Please select a valid budget level' }),
  }).default('Medium'),
  timeline: z.enum(['Short-term', 'Medium-term', 'Long-term'], {
    errorMap: () => ({ message: 'Please select a valid timeline' }),
  }).default('Short-term'),
  projectSize: z.enum(['Small', 'Medium', 'Large'], {
    errorMap: () => ({ message: 'Please select a valid project size' }),
  }).default('Medium'),
  painPoints: z.array(z.string()).optional(),
});

// Message generation validation schema
export const messageGenerationSchema = z.object({
  leadId: z.string().min(1, 'Lead ID is required'),
  messageType: z.enum(['Initial Outreach', 'Follow-up', 'Proposal'], {
    errorMap: () => ({ message: 'Please select a valid message type' }),
  }).default('Initial Outreach'),
  customizations: z.object({
    projectType: z.string().optional(),
    specificPainPoint: z.string().optional(),
  }).optional(),
});

// Discovery validation schema
export const discoverySchema = z.object({
  country: z.enum(['All', 'Bahrain', 'KSA', 'UAE', 'Oman', 'Qatar']).default('All'),
  industryType: z.enum(['All', 'Developer', 'Port Authority', 'Marine Contractor', 'Private Owner']).default('All'),
  discoverySource: z.enum(['All', 'LinkedIn', 'Google Maps', 'Construction News', 'Web Search']).default('All'),
});

// Email validation schema
export const emailSendSchema = z.object({
  to: z.string().email('Invalid recipient email'),
  subject: z.string().min(1, 'Subject is required').max(200),
  body: z.string().min(1, 'Email body is required'),
  leadId: z.string().optional(),
});

// Stage update validation
export const stageUpdateSchema = z.object({
  stage: z.enum(['New Lead', 'Qualified', 'Proposal Sent', 'Negotiation', 'Won', 'Lost'], {
    errorMap: () => ({ message: 'Please select a valid stage' }),
  }),
});

// Sanitize string input
export function sanitizeString(input: string): string {
  return input
    .replace(/[<>]/g, '') // Remove potential HTML tags
    .trim();
}

// Sanitize object recursively
export function sanitizeObject<T extends Record<string, unknown>>(obj: T): T {
  const sanitized: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (typeof value === 'string') {
      sanitized[key] = sanitizeString(value);
    } else if (Array.isArray(value)) {
      sanitized[key] = value.map((v) => (typeof v === 'string' ? sanitizeString(v) : v));
    } else if (value && typeof value === 'object' && !Array.isArray(value)) {
      sanitized[key] = sanitizeObject(value as Record<string, unknown>);
    } else {
      sanitized[key] = value;
    }
  }
  return sanitized as T;
}

// Type exports
export type LeadCreateInput = z.infer<typeof leadCreateSchema>;
export type LeadUpdateInput = z.infer<typeof leadUpdateSchema>;
export type ScoringInput = z.infer<typeof scoringSchema>;
export type MessageGenerationInput = z.infer<typeof messageGenerationSchema>;
export type DiscoveryInput = z.infer<typeof discoverySchema>;
export type EmailSendInput = z.infer<typeof emailSendSchema>;
