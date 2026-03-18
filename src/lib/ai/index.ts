/**
 * AI Service Module Index
 * Central export for AI-related functionality
 */

export { aiRateLimiter, AIRateLimiter, TOKEN_COSTS } from './rate-limiter';
export type { RateLimitConfig, RateLimitResult } from './rate-limiter';

export {
  getFallbackMessage,
  generateFallbackMessage,
  fillTemplate,
  fallbackTemplates,
} from './fallback';
export type { FallbackTemplate } from './fallback';

// AI configuration
export interface AIConfig {
  timeout: number;
  maxRetries: number;
  temperature: number;
  maxTokens: number;
}

export const defaultAIConfig: AIConfig = {
  timeout: 30000, // 30 seconds
  maxRetries: 2,
  temperature: 0.7,
  maxTokens: 500,
};

// AI message generation with fallback
import ZAI from 'z-ai-web-dev-sdk';
import { aiRateLimiter, TOKEN_COSTS } from './rate-limiter';
import { generateFallbackMessage } from './fallback';

export interface GenerateMessageParams {
  leadId: string;
  leadData: {
    companyName: string;
    contactName: string;
    location: string;
    country: string;
    industry: string;
    category: string;
    projectScale: string;
    stage: string;
    painPoints: string[];
  };
  messageType: 'initial' | 'follow-up' | 'proposal';
  customizations?: {
    projectType?: string;
    specificPainPoint?: string;
  };
  userId: string;
}

export interface GenerateMessageResult {
  message: string;
  source: 'ai' | 'fallback';
  error?: string;
}

export async function generateAIMessage(params: GenerateMessageParams): Promise<GenerateMessageResult> {
  const { leadData, messageType, customizations, userId } = params;

  // Check rate limit for user
  if (!aiRateLimiter.canUserMakeRequest(userId, 10)) {
    // Use fallback if rate limited
    return {
      message: generateFallbackMessage(messageType, leadData, {
        painPoint: customizations?.specificPainPoint,
      }),
      source: 'fallback',
      error: 'Rate limit exceeded',
    };
  }

  // Check global rate limit
  const rateLimitResult = aiRateLimiter.canMakeRequest(TOKEN_COSTS.MESSAGE_GENERATION);
  if (!rateLimitResult.allowed) {
    return {
      message: generateFallbackMessage(messageType, leadData, {
        painPoint: customizations?.specificPainPoint,
      }),
      source: 'fallback',
      error: `Rate limit exceeded. Retry after ${rateLimitResult.retryAfter}s`,
    };
  }

  try {
    // Build context
    const context = `
Company: ${leadData.companyName}
Contact: ${leadData.contactName}
Location: ${leadData.location}, ${leadData.country}
Industry: ${leadData.industry}
Project Category: ${leadData.category}
Project Scale: ${leadData.projectScale}
Current Stage: ${leadData.stage}
Pain Points: ${leadData.painPoints.length > 0 ? leadData.painPoints.join(', ') : 'Not specified'}
Message Type: ${messageType === 'initial' ? 'Initial Outreach' : messageType === 'follow-up' ? 'Follow-up' : 'Proposal'}
${customizations?.projectType ? `Specific Project Type: ${customizations.projectType}` : ''}
${customizations?.specificPainPoint ? `Specific Pain Point to Address: ${customizations.specificPainPoint}` : ''}
    `.trim();

    const zai = await ZAI.create();

    const systemPrompt = `You are a professional sales engineer for BrightStar Technologies, a leader in jetty systems and marine solutions based in Askar, Bahrain.

COMPANY OVERVIEW:
- 100% In-house fabrication in Bahrain
- Marine-Grade 6061 Aluminum systems (superior corrosion resistance for harsh GCC environment)
- Patented Floating Ladders (reduces bio-fouling and maintenance)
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
For proposals, focus on specific solutions and benefits.`;

    // Set timeout for AI call
    const timeoutPromise = new Promise<never>((_, reject) => {
      setTimeout(() => reject(new Error('AI request timeout')), defaultAIConfig.timeout);
    });

    const completionPromise = zai.chat.completions.create({
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: `Generate a ${messageType === 'initial' ? 'Initial Outreach' : messageType === 'follow-up' ? 'Follow-up' : 'Proposal'} message for this lead:\n\n${context}` },
      ],
      temperature: defaultAIConfig.temperature,
      max_tokens: defaultAIConfig.maxTokens,
    });

    const completion = await Promise.race([completionPromise, timeoutPromise]);
    const generatedMessage = completion.choices[0]?.message?.content || '';

    if (!generatedMessage) {
      throw new Error('Empty AI response');
    }

    return {
      message: generatedMessage,
      source: 'ai',
    };
  } catch (error) {
    console.error('[AI] Error generating message:', error);
    
    // Return fallback message on error
    return {
      message: generateFallbackMessage(messageType, leadData, {
        painPoint: customizations?.specificPainPoint,
      }),
      source: 'fallback',
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}
