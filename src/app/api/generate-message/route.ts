import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { db } from '@/lib/db';
import { messageGenerationSchema } from '@/lib/validation';

// Fallback message templates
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
};

export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user
    let user = await db.user.findUnique({
      where: { clerkId: userId },
    });

    if (!user) {
      user = await db.user.create({
        data: {
          clerkId: userId,
          email: 'user@example.com',
          role: 'user',
        },
      });
    }

    const body = await request.json();

    // Validate input
    const validationResult = messageGenerationSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        { error: 'Validation failed', message: validationResult.error.message },
        { status: 400 }
      );
    }

    const { leadId, messageType, customizations } = validationResult.data;

    // Get lead
    const lead = await db.lead.findFirst({
      where: { id: leadId, userId: user.id },
    });

    if (!lead) {
      return NextResponse.json({ error: 'Lead not found' }, { status: 404 });
    }

    // Try AI generation, fall back to template
    let message = '';
    let usedFallback = false;

    try {
      const ZAI = (await import('z-ai-web-dev-sdk')).default;
      const zai = await ZAI.create();

      // Parse pain points
      let painPoints: string[] = [];
      try {
        painPoints = lead.painPoints ? JSON.parse(lead.painPoints) : [];
      } catch {
        painPoints = [];
      }

      // Build context
      const context = `
Company: ${lead.companyName}
Contact: ${lead.contactName}
Location: ${lead.location}, ${lead.country}
Industry: ${lead.industryType}
Project Category: ${lead.category}
Project Scale: ${lead.projectScale}
Pain Points: ${painPoints.length > 0 ? painPoints.join(', ') : 'Not specified'}
Message Type: ${messageType}
${customizations?.projectType ? `Specific Project Type: ${customizations.projectType}` : ''}
${customizations?.specificPainPoint ? `Focus on: ${customizations.specificPainPoint}` : ''}
      `.trim();

      const systemPrompt = `You are a Senior Sales Engineer for BrightStar Technologies, a leader in jetty systems and marine solutions based in Askar, Bahrain.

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
6. Sound professional but warm, not overly salesy`;

      const completion = await zai.chat.completions.create({
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: `Generate a ${messageType} message for this lead:\n\n${context}` },
        ],
        temperature: 0.7,
        max_tokens: 500,
      });

      message = completion.choices[0]?.message?.content || '';
    } catch (aiError) {
      console.log('AI generation failed, using fallback template');
      usedFallback = true;
    }

    // Use fallback if AI failed
    if (!message || usedFallback) {
      const template = FALLBACK_TEMPLATES[messageType as keyof typeof FALLBACK_TEMPLATES] || FALLBACK_TEMPLATES['Initial Outreach'];
      message = template
        .replace(/\[CONTACT_NAME\]/g, lead.contactName)
        .replace(/\[COMPANY_NAME\]/g, lead.companyName)
        .replace(/\[LOCATION\]/g, `${lead.location}, ${lead.country}`)
        .replace(/\[COUNTRY\]/g, lead.country)
        .replace(/\[PROJECT_TYPE\]/g, lead.category)
        .replace(/\[SOLUTION_TYPE\]/g, `${lead.projectScale} ${lead.category} System`)
        .replace(/\[SENDER_NAME\]/g, 'BrightStar Sales Team');
    }

    // Save message to database
    const savedMessage = await db.message.create({
      data: {
        leadId,
        userId: user.id,
        content: message,
        messageType,
        channel: 'email',
        status: 'draft',
      },
    });

    return NextResponse.json({
      message,
      savedMessage,
      usedFallback,
    });
  } catch (error) {
    console.error('Error generating message:', error);
    return NextResponse.json(
      { error: 'Failed to generate message', message: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
