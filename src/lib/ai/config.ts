/**
 * AI Configuration and Model Selection
 * Supports multiple AI providers with transparent configuration
 */

// Supported AI providers
export type AIProvider = 'openai' | 'anthropic' | 'local' | 'z-ai-sdk'

// AI configuration interface
export interface AIConfig {
  provider: AIProvider
  model: string
  maxTokens: number
  temperature: number
  timeout: number
  fallbackEnabled: boolean
}

// Default configurations per provider
const PROVIDER_CONFIGS: Record<AIProvider, AIConfig> = {
  'z-ai-sdk': {
    provider: 'z-ai-sdk',
    model: 'default', // z-ai-web-dev-sdk uses its own model selection
    maxTokens: 600,
    temperature: 0.7,
    timeout: 15000,
    fallbackEnabled: true,
  },
  openai: {
    provider: 'openai',
    model: 'gpt-4o-mini',
    maxTokens: 600,
    temperature: 0.7,
    timeout: 15000,
    fallbackEnabled: true,
  },
  anthropic: {
    provider: 'anthropic',
    model: 'claude-3-haiku-20240307',
    maxTokens: 600,
    temperature: 0.7,
    timeout: 15000,
    fallbackEnabled: true,
  },
  local: {
    provider: 'local',
    model: 'llama3',
    maxTokens: 600,
    temperature: 0.7,
    timeout: 30000, // Longer timeout for local models
    fallbackEnabled: true,
  },
}

/**
 * Get AI configuration from environment variables
 */
export function getAIConfig(): AIConfig {
  const provider = (process.env.AI_PROVIDER as AIProvider) || 'z-ai-sdk'

  // Validate provider
  if (!PROVIDER_CONFIGS[provider]) {
    console.warn(`Invalid AI_PROVIDER: ${provider}. Falling back to z-ai-sdk.`)
    return PROVIDER_CONFIGS['z-ai-sdk']
  }

  const baseConfig = PROVIDER_CONFIGS[provider]

  // Override with environment variables if set
  return {
    ...baseConfig,
    model: process.env.AI_MODEL || baseConfig.model,
    maxTokens: parseInt(process.env.AI_MAX_TOKENS || String(baseConfig.maxTokens), 10),
    temperature: parseFloat(process.env.AI_TEMPERATURE || String(baseConfig.temperature)),
    timeout: parseInt(process.env.AI_TIMEOUT || String(baseConfig.timeout), 10),
    fallbackEnabled: process.env.AI_FALLBACK_ENABLED !== 'false',
  }
}

/**
 * Check if AI provider is configured
 */
export function isAIConfigured(): boolean {
  const provider = process.env.AI_PROVIDER || 'z-ai-sdk'

  switch (provider) {
    case 'openai':
      return !!process.env.OPENAI_API_KEY
    case 'anthropic':
      return !!process.env.ANTHROPIC_API_KEY
    case 'local':
      return !!process.env.LOCAL_AI_URL
    case 'z-ai-sdk':
    default:
      return true // z-ai-web-dev-sdk is always available
  }
}

/**
 * Get AI provider status
 */
export function getAIStatus(): {
  provider: AIProvider
  configured: boolean
  model: string
  fallbackEnabled: boolean
} {
  const config = getAIConfig()
  return {
    provider: config.provider,
    configured: isAIConfigured(),
    model: config.model,
    fallbackEnabled: config.fallbackEnabled,
  }
}

/**
 * System prompt for sales engineer AI
 */
export const SALES_ENGINEER_PROMPT = `You are a Senior Sales Engineer for BrightStar Technologies, a leader in jetty systems and marine solutions based in Askar, Bahrain.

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

TECHNICAL EXPERTISE:
- Arabian Gulf salinity: 40-45 PSU (higher than global average of 35 PSU)
- Temperature range: 10°C to 50°C with extreme UV exposure
- 6061 Aluminum: Tensile strength 310 MPa, corrosion rate <0.025mm/year in Gulf conditions
- Floating Ladder patent: Eliminates tidal bio-fouling accumulation

COMMUNICATION STYLE:
- Speak as a technical consultant, not a salesperson
- Lead with engineering insights and problem-solving
- Use specific technical terminology appropriately
- Reference real Gulf environmental data when relevant
- Focus on Total Cost of Ownership (TCO) and lifecycle value

OUTREACH PRINCIPLES:
1. Technical Integrity First: Address engineering challenges before commercial aspects
2. Longevity Focus: Emphasize durability and reduced maintenance over initial price
3. Local Expertise: Highlight Bahrain manufacturing and GCC-specific engineering
4. Consultative Approach: Position as a solution partner, not a vendor`

export { PROVIDER_CONFIGS }
