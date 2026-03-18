/**
 * Email Service Integration
 * Uses Resend for reliable email delivery
 */

import { logger } from '@/lib/monitoring/logger'
import { emailRateLimiter } from '@/lib/monitoring/rate-limiter'
import type { EmailInput } from '@/lib/validations/lead'

interface EmailResult {
  success: boolean
  messageId?: string
  error?: string
}

interface EmailOptions extends EmailInput {
  from?: string
  replyTo?: string
  html?: string
}

// Default sender configuration
const DEFAULT_FROM = process.env.EMAIL_FROM || 'sales@brightstar.bh'

/**
 * Send an email using Resend
 */
export async function sendEmail(options: EmailOptions): Promise<EmailResult> {
  const identifier = options.leadId || 'anonymous'

  // Check rate limit
  const rateCheck = emailRateLimiter.check(identifier)
  if (!rateCheck.allowed) {
    logger.warn('Email rate limit exceeded', { action: 'email_rate_limited', identifier })
    return {
      success: false,
      error: 'Email rate limit exceeded. Please try again later.',
    }
  }

  // Check if Resend API key is configured
  if (!process.env.RESEND_API_KEY) {
    logger.warn('Resend API key not configured', { action: 'email_not_configured' })
    return {
      success: false,
      error: 'Email service not configured. Please add RESEND_API_KEY to environment variables.',
    }
  }

  try {
    // Dynamic import to avoid issues if Resend is not available
    const { Resend } = await import('resend')
    const resend = new Resend(process.env.RESEND_API_KEY)

    const { data, error } = await resend.emails.send({
      from: options.from || DEFAULT_FROM,
      to: options.to,
      subject: options.subject,
      text: options.content,
      html: options.html || formatAsHtml(options.content),
      replyTo: options.replyTo,
    })

    if (error) {
      logger.error('Resend API error', new Error(error.message), {
        action: 'email_send_failed',
        to: options.to,
        error: error.message,
      })
      return {
        success: false,
        error: error.message,
      }
    }

    logger.info('Email sent successfully', {
      action: 'email_sent',
      messageId: data?.id,
      to: options.to,
      leadId: options.leadId,
    })

    return {
      success: true,
      messageId: data?.id,
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    logger.error('Email send failed', error as Error, {
      action: 'email_send_error',
      to: options.to,
      error: errorMessage,
    })
    return {
      success: false,
      error: errorMessage,
    }
  }
}

/**
 * Format plain text as simple HTML
 */
function formatAsHtml(text: string): string {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background-color: #1F4E79; padding: 20px; text-align: center;">
    <h1 style="color: white; margin: 0;">BrightStar Technologies</h1>
    <p style="color: #F59E0B; margin: 5px 0 0 0;">Marine Engineering Excellence</p>
  </div>
  <div style="padding: 20px; background-color: #f9f9f9;">
    ${text.split('\n').map(line => `<p style="margin: 10px 0;">${line}</p>`).join('')}
  </div>
  <div style="background-color: #333; color: #999; padding: 15px; text-align: center; font-size: 12px;">
    <p style="margin: 0;">BrightStar Technologies | Askar, Bahrain</p>
    <p style="margin: 5px 0 0 0;">Marine-Grade 6061 Aluminum | Patented Floating Ladders</p>
  </div>
</body>
</html>
  `.trim()
}

/**
 * Email templates for common scenarios
 */
export const EMAIL_TEMPLATES = {
  initialOutreach: (contactName: string, companyName: string, location: string, customMessage: string) => ({
    subject: `Marine Infrastructure Solutions for ${companyName}`,
    content: customMessage,
  }),

  followUp: (contactName: string, companyName: string, customMessage: string) => ({
    subject: `Following Up - BrightStar Marine Solutions`,
    content: customMessage,
  }),

  proposal: (contactName: string, companyName: string, customMessage: string) => ({
    subject: `Proposal from BrightStar Technologies - ${companyName}`,
    content: customMessage,
  }),
}

/**
 * Check if email service is configured
 */
export function isEmailConfigured(): boolean {
  return !!process.env.RESEND_API_KEY
}
