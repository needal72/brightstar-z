/**
 * AI Integration Module
 * Handles message generation with rate limiting, timeouts, and fallbacks
 */

import { aiRateLimiter } from '@/lib/monitoring/rate-limiter'
import { logger } from '@/lib/monitoring/logger'
import type { Lead, MessageGenerationInput } from '@/lib/validations/lead'

// Fallback message templates for when AI is unavailable
const FALLBACK_TEMPLATES = {
  'Initial Outreach': `Dear [CONTACT_NAME],

I hope this message finds you well. My name is [SENDER_NAME] from BrightStar Technologies, and I wanted to reach out regarding your marine infrastructure needs in [LOCATION].

Given the challenging environmental conditions of the Gulf region, many waterfront facilities face ongoing maintenance issues with traditional steel-based docking systems. BrightStar specializes in Marine-Grade 6061 Aluminum jetty systems that offer superior corrosion resistance and significantly reduced lifecycle costs.

Our patented Floating Ladder technology has helped clients across Bahrain, KSA, UAE, Oman, and Qatar reduce their maintenance burden by up to 60% while extending infrastructure lifespan to 25+ years.

I would welcome the opportunity to discuss how our solutions might benefit [COMPANY_NAME]'s upcoming projects. Would you be available for a brief call this week?

Best regards,
[SENDER_NAME]
BrightStar Technologies
Askar, Bahrain`,

  'Follow-up': `Dear [CONTACT_NAME],

I wanted to follow up on my previous message regarding BrightStar's marine infrastructure solutions for [COMPANY_NAME].

Since my last outreach, we've completed a project similar to what you might be considering - a [PROJECT_TYPE] installation that has already shown significant maintenance cost reductions for our client.

I understand that infrastructure decisions require careful consideration. If you have any questions about our Marine-Grade 6061 Aluminum systems, our patented Floating Ladder technology, or our turnkey installation process, I'm here to help.

Would it be helpful if I sent over some case studies from similar projects in [COUNTRY]?

Looking forward to hearing from you.

Best regards,
[SENDER_NAME]
BrightStar Technologies`,

  'Proposal': `Dear [CONTACT_NAME],

Thank you for your interest in BrightStar Technologies' marine solutions. Based on our discussions regarding [COMPANY_NAME]'s needs, I'm pleased to present our proposal.

PROJECT OVERVIEW:
- Location: [LOCATION]
- Scope: [PROJECT_TYPE]
- Recommended Solution: [SOLUTION_TYPE]

OUR APPROACH:
1. Site Assessment & Engineering Design
2. In-house Fabrication (100% Bahrain-made)
3. Professional Installation & Commissioning
4. Ongoing Support & Maintenance Guidance

KEY BENEFITS:
- Marine-Grade 6061 Aluminum construction
- 25+ year expected lifespan in Gulf conditions
- Up to 60% reduction in maintenance costs
- Patented Floating Ladder technology included

I'm available to discuss this proposal at your convenience and can adjust specifications based on your feedback.

Best regards,
[SENDER_NAME]
BrightStar Technologies
Askar, Bahrain`,
}

interface MessageGenerationResult {
  message: string
  usedFallback: boolean
  error?: string
}

/**
 * Generate a personalized outreach message
 */
export async function generateOutreachMessage(
  input: MessageGenerationInput,
  lead: Lead,
  senderName: string = 'BrightStar Sales Team'
): Promise<MessageGenerationResult> {
  const identifier = 'ai-generation'

  // Check rate limit
  const rateCheck = aiRateLimiter.check(identifier)
  if (!rateCheck.allowed) {
    logger.warn('AI rate limit exceeded, using fallback', { action: 'ai_rate_limited' })
    return {
      message: generateFallbackMessage(input.messageType, lead, senderName),
      usedFallback: true,
      error: 'Rate limit exceeded',
    }
  }

  try {
    // Dynamic import to avoid issues if SDK is not available
    const ZAI = (await import('z-ai-web-dev-sdk')).default

    const zai = await ZAI.create()

    // Build context for AI
    const context = buildAIContext(lead, input)

    const systemPrompt = buildSystemPrompt()

    // Set timeout for AI call
    const timeoutPromise = new Promise<never>((_, reject) => {
      setTimeout(() => reject(new Error('AI request timeout')), 15000)
    })

    const completionPromise = zai.chat.completions.create({
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: `Generate a ${input.messageType} message:\n\n${context}` },
      ],
      temperature: 0.7,
      max_tokens: 600,
    })

    const completion = await Promise.race([completionPromise, timeoutPromise])

    const message = completion.choices[0]?.message?.content

    if (!message) {
      throw new Error('No message generated')
    }

    logger.info('AI message generated successfully', {
      action: 'ai_generation_success',
      leadId: lead.id,
      messageType: input.messageType,
    })

    return { message, usedFallback: false }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    logger.error('AI generation failed, using fallback', error as Error, {
      action: 'ai_generation_failed',
      leadId: lead.id,
      error: errorMessage,
    })

    return {
      message: generateFallbackMessage(input.messageType, lead, senderName),
      usedFallback: true,
      error: errorMessage,
    }
  }
}

/**
 * Generate fallback message from template
 */
function generateFallbackMessage(messageType: string, lead: Lead, senderName: string): string {
  const template = FALLBACK_TEMPLATES[messageType as keyof typeof FALLBACK_TEMPLATES] ||
    FALLBACK_TEMPLATES['Initial Outreach']

  return template
    .replace(/\[CONTACT_NAME\]/g, lead.contactName)
    .replace(/\[COMPANY_NAME\]/g, lead.companyName)
    .replace(/\[LOCATION\]/g, `${lead.location}, ${lead.country}`)
    .replace(/\[COUNTRY\]/g, lead.country)
    .replace(/\[SENDER_NAME\]/g, senderName)
    .replace(/\[PROJECT_TYPE\]/g, lead.category)
    .replace(/\[SOLUTION_TYPE\]/g, `${lead.projectScale} ${lead.category} System`)
}

/**
 * Build context string for AI
 */
function buildAIContext(lead: Lead, input: MessageGenerationInput): string {
  const painPoints = lead.painPoints ? JSON.parse(lead.painPoints) : []

  return `
Company: ${lead.companyName}
Contact: ${lead.contactName}
Location: ${lead.location}, ${lead.country}
Industry: ${lead.industryType}
Project Category: ${lead.category}
Project Scale: ${lead.projectScale}
${lead.estimatedValue ? `Estimated Value: $${lead.estimatedValue.toLocaleString()}` : ''}
${painPoints.length > 0 ? `Pain Points: ${painPoints.join(', ')}` : ''}
${lead.notes ? `Notes: ${lead.notes}` : ''}
Message Type: ${input.messageType}
${input.customizations?.projectType ? `Specific Project Type: ${input.customizations.projectType}` : ''}
${input.customizations?.specificPainPoint ? `Focus on: ${input.customizations.specificPainPoint}` : ''}
  `.trim()
}

/**
 * Build system prompt for AI
 */
function buildSystemPrompt(): string {
  return `You are a Senior Sales Engineer for BrightStar Technologies, a leader in jetty systems and marine solutions based in Askar, Bahrain.

COMPANY OVERVIEW:
- 100% In-house fabrication in Bahrain
- Marine-Grade 6061 Aluminum systems (superior corrosion resistance for harsh GCC environment)
- Patented Floating Ladders (reduces bio-fouling)
- R&D-backed design
- Core offerings: Turnkey Marina Docking Solutions, Floating/Fixed Jetties, "Barge As A Service" (B-A-A-S)

UNIQUE SELLING POINTS:
- Extreme corrosion resistance for harsh GCC environment
- Patented Floating Ladder technology
- Complete turnkey solutions
- Local Bahrain fabrication (fast delivery, local support)
- Superior quality vs traditional steel systems

TARGET MARKETS: Bahrain, KSA, UAE, Oman, Qatar

Write personalized, professional outreach messages that:
1. Focus on Technical Integrity and Longevity
2. Address specific pain points with technical solutions
3. Highlight relevant BrightStar USPs
4. Are concise but impactful (150-250 words)
5. End with a clear call-to-action
6. Sound professional but warm, not overly salesy

For follow-up messages, reference previous conversations and add new value.
For proposals, focus on specific solutions and benefits.`
}

// Export templates for direct access
export { FALLBACK_TEMPLATES }
