// Email service module for BrightStar Marine Engineering Sales Agent
// This module provides email sending capabilities via Resend API

interface EmailConfig {
  apiKey?: string;
  fromEmail: string;
  fromName: string;
}

interface EmailPayload {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
  replyTo?: string;
}

interface EmailResponse {
  success: boolean;
  messageId?: string;
  error?: string;
}

// Default configuration
const defaultConfig: EmailConfig = {
  apiKey: process.env.RESEND_API_KEY,
  fromEmail: 'sales@brightstar.bh',
  fromName: 'BrightStar Technologies',
};

// Email templates
export const emailTemplates = {
  initialOutreach: (leadName: string, companyName: string, message: string) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Marine Engineering Solutions - BrightStar Technologies</title>
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: linear-gradient(135deg, #1e293b 0%, #334155 100%); padding: 30px; text-align: center; border-radius: 8px 8px 0 0;">
    <h1 style="color: #fbbf24; margin: 0;">BrightStar Technologies</h1>
    <p style="color: #94a3b8; margin: 5px 0 0;">Marine Engineering Excellence</p>
  </div>
  <div style="background: #ffffff; padding: 30px; border: 1px solid #e2e8f0; border-top: none;">
    <p>Dear ${leadName},</p>
    ${message.split('\n').map((p: string) => `<p>${p}</p>`).join('')}
    <p>Best regards,<br>BrightStar Technologies Team<br>Askar, Bahrain</p>
  </div>
  <div style="background: #f8fafc; padding: 20px; text-align: center; border-radius: 0 0 8px 8px; border: 1px solid #e2e8f0; border-top: none;">
    <p style="color: #64748b; font-size: 12px; margin: 0;">
      BrightStar Technologies | Askar, Bahrain<br>
      Marine-Grade 6061 Aluminum | Patented Floating Ladders | Turnkey Solutions
    </p>
  </div>
</body>
</html>
  `,

  followUp: (leadName: string, message: string) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Following Up - BrightStar Technologies</title>
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: linear-gradient(135deg, #1e293b 0%, #334155 100%); padding: 30px; text-align: center; border-radius: 8px 8px 0 0;">
    <h1 style="color: #fbbf24; margin: 0;">BrightStar Technologies</h1>
    <p style="color: #94a3b8; margin: 5px 0 0;">Marine Engineering Excellence</p>
  </div>
  <div style="background: #ffffff; padding: 30px; border: 1px solid #e2e8f0; border-top: none;">
    <p>Dear ${leadName},</p>
    ${message.split('\n').map((p: string) => `<p>${p}</p>`).join('')}
    <p>Looking forward to your response.<br>Best regards,<br>BrightStar Technologies Team</p>
  </div>
  <div style="background: #f8fafc; padding: 20px; text-align: center; border-radius: 0 0 8px 8px; border: 1px solid #e2e8f0; border-top: none;">
    <p style="color: #64748b; font-size: 12px; margin: 0;">
      BrightStar Technologies | Askar, Bahrain
    </p>
  </div>
</body>
</html>
  `,

  proposal: (leadName: string, message: string) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Project Proposal - BrightStar Technologies</title>
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: linear-gradient(135deg, #1e293b 0%, #334155 100%); padding: 30px; text-align: center; border-radius: 8px 8px 0 0;">
    <h1 style="color: #fbbf24; margin: 0;">BrightStar Technologies</h1>
    <p style="color: #94a3b8; margin: 5px 0 0;">Project Proposal</p>
  </div>
  <div style="background: #ffffff; padding: 30px; border: 1px solid #e2e8f0; border-top: none;">
    <p>Dear ${leadName},</p>
    ${message.split('\n').map((p: string) => `<p>${p}</p>`).join('')}
    <p>We look forward to partnering with you on this project.<br>Best regards,<br>BrightStar Technologies Team</p>
  </div>
  <div style="background: #f8fafc; padding: 20px; text-align: center; border-radius: 0 0 8px 8px; border: 1px solid #e2e8f0; border-top: none;">
    <p style="color: #64748b; font-size: 12px; margin: 0;">
      BrightStar Technologies | Askar, Bahrain<br>
      Tel: +973 XXXX XXXX | Email: sales@brightstar.bh
    </p>
  </div>
</body>
</html>
  `,
};

// Email service class
export class EmailService {
  private config: EmailConfig;
  private isConfigured: boolean;

  constructor(config: Partial<EmailConfig> = {}) {
    this.config = { ...defaultConfig, ...config };
    this.isConfigured = !!this.config.apiKey;
  }

  // Check if email service is ready
  isReady(): boolean {
    return this.isConfigured;
  }

  // Get configuration status
  getStatus(): { configured: boolean; fromEmail: string } {
    return {
      configured: this.isConfigured,
      fromEmail: this.config.fromEmail,
    };
  }

  // Send email (requires Resend API key)
  async send(payload: EmailPayload): Promise<EmailResponse> {
    if (!this.isConfigured) {
      return {
        success: false,
        error: 'Email service not configured. Please add RESEND_API_KEY to environment variables.',
      };
    }

    try {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.config.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: `${this.config.fromName} <${this.config.fromEmail}>`,
          to: Array.isArray(payload.to) ? payload.to : [payload.to],
          subject: payload.subject,
          html: payload.html,
          text: payload.text,
          reply_to: payload.replyTo,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          error: data.message || 'Failed to send email',
        };
      }

      return {
        success: true,
        messageId: data.id,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
      };
    }
  }

  // Generate HTML email from template
  generateEmail(template: 'initialOutreach' | 'followUp' | 'proposal', leadName: string, companyName: string, message: string): string {
    const templateFn = emailTemplates[template];
    if (!templateFn) {
      throw new Error(`Unknown template: ${template}`);
    }
    return templateFn(leadName, companyName, message);
  }
}

// Export singleton instance
export const emailService = new EmailService();
