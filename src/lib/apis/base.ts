/**
 * Base API Configuration
 * Centralized configuration for external API services
 */

import { logger } from '@/lib/monitoring/logger'

export interface ApiConfig {
  apiKey?: string
  baseUrl?: string
  timeout?: number
  enabled: boolean
}

export interface ApiResult<T> {
  success: boolean
  data?: T
  error?: string
  usedFallback: boolean
}

/**
 * Get API configuration from environment
 */
export function getApiConfig(service: string): ApiConfig {
  const keyMap: Record<string, string> = {
    linkedin: 'LINKEDIN_CLIENT_SECRET',
    google_places: 'GOOGLE_PLACES_API_KEY',
    apollo: 'APOLLO_API_KEY',
    meed: 'MEED_API_KEY',
  }

  const apiKey = process.env[keyMap[service]]
  return {
    apiKey,
    enabled: !!apiKey,
    timeout: 15000, // 15 second default timeout
  }
}

/**
 * Make API request with error handling and fallback
 */
export async function apiRequest<T>(
  url: string,
  options: RequestInit = {},
  fallback: () => T,
  timeout: number = 15000
): Promise<ApiResult<T>> {
  try {
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), timeout)

    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    })

    clearTimeout(timeoutId)

    if (!response.ok) {
      throw new Error(`API request failed with status ${response.status}`)
    }

    const data = await response.json()

    logger.info('API request successful', {
      action: 'api_request',
      url,
    })

    return {
      success: true,
      data,
      usedFallback: false,
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    logger.warn('API request failed, using fallback', {
      action: 'api_fallback',
      url,
      error: errorMessage,
    })

    return {
      success: true,
      data: fallback(),
      usedFallback: true,
      error: errorMessage,
    }
  }
}

/**
 * Check if external APIs are configured
 */
export function getApiStatus(): Record<string, boolean> {
  return {
    linkedin: !!process.env.LINKEDIN_CLIENT_SECRET,
    google_places: !!process.env.GOOGLE_PLACES_API_KEY,
    apollo: !!process.env.APOLLO_API_KEY,
    meed: !!process.env.MEED_API_KEY,
    resend: !!process.env.RESEND_API_KEY,
  }
}
