/**
 * AI Fallback Message Templates
 * Provides fallback messages when AI service is unavailable
 */

export interface FallbackTemplate {
  type: 'initial' | 'follow-up' | 'proposal';
  industry?: string;
  painPoint?: string;
  template: string;
}

// Fallback message templates organized by message type
const fallbackTemplates: FallbackTemplate[] = [
  // Initial Outreach Templates
  {
    type: 'initial',
    template: `Dear {contactName},

I hope this message finds you well. I am reaching out from BrightStar Technologies, a leader in marine engineering solutions based in Bahrain.

Our company specializes in designing and fabricating premium jetty systems and marine infrastructure using marine-grade 6061 aluminum - specifically engineered for the harsh GCC marine environment.

Key advantages of our solutions:
• Superior corrosion resistance vs. traditional steel systems
• Patented Floating Ladder technology that reduces bio-fouling
• 100% in-house fabrication in Bahrain for quality assurance
• Complete turnkey solutions from design to installation

I would welcome the opportunity to discuss how our solutions could benefit {companyName}'s marine infrastructure needs.

Would you be available for a brief call next week?

Best regards,
BrightStar Technologies Team
Askar, Bahrain`,
  },
  {
    type: 'initial',
    industry: 'Developer',
    template: `Dear {contactName},

I'm reaching out regarding {companyName}'s waterfront development projects in {location}.

BrightStar Technologies has been helping developers across the GCC create premium marine facilities that stand the test of time. Our aluminum jetty systems and floating platforms are ideal for:
• Residential marina developments
• Commercial waterfront projects
• Mixed-use marine facilities

Our local fabrication capabilities in Bahrain mean faster delivery and responsive support throughout your project lifecycle.

I'd love to learn more about your upcoming projects and explore how we might contribute to their success.

Could we schedule a call this week?

Best regards,
BrightStar Technologies Team`,
  },
  {
    type: 'initial',
    industry: 'Port Authority',
    template: `Dear {contactName},

I'm writing to introduce BrightStar Technologies and our proven solutions for port infrastructure modernization.

With the GCC's ports experiencing significant growth, we understand the importance of reliable, low-maintenance marine structures. Our aluminum jetty systems offer:
• Exceptional durability in high-traffic environments
• Minimal maintenance requirements
• Faster installation compared to traditional steel
• Complete compliance with international standards

We've successfully delivered projects for port authorities across the region and would welcome the opportunity to discuss how our solutions could support {companyName}'s infrastructure goals.

Would you be available for a technical discussion?

Best regards,
BrightStar Technologies Team`,
  },
  {
    type: 'initial',
    industry: 'Marine Contractor',
    template: `Dear {contactName},

I'm reaching out to explore potential partnership opportunities between BrightStar Technologies and {companyName}.

As fellow marine industry professionals, I believe there are synergies worth discussing. Our specialized aluminum marine structures could complement your construction services:
• Supply of jetty systems for your projects
• Technical consultation on marine infrastructure
• Custom fabrication services
• Subcontracting opportunities

Our Bahrain facility and experienced team enable us to support projects throughout the GCC efficiently.

I'd welcome a conversation about how we might work together.

Best regards,
BrightStar Technologies Team`,
  },

  // Follow-up Templates
  {
    type: 'follow-up',
    template: `Dear {contactName},

I wanted to follow up on my previous message regarding BrightStar Technologies' marine engineering solutions.

I understand you're busy, but I wanted to reiterate the key benefits our solutions offer for {companyName}:
• Marine-grade 6061 aluminum construction
• Patented floating ladder technology
• 100% local fabrication in Bahrain
• Proven track record across the GCC

I'd be happy to arrange a site visit to one of our completed projects or provide technical specifications for your review.

Is there a convenient time this week for a brief discussion?

Best regards,
BrightStar Technologies Team`,
  },
  {
    type: 'follow-up',
    painPoint: 'corrosion',
    template: `Dear {contactName},

Following up on our previous conversation about marine infrastructure challenges at {companyName}.

I wanted to specifically address the corrosion issues you mentioned. Our 6061 marine-grade aluminum systems are engineered specifically for the harsh saline conditions of the Gulf:

• Naturally resistant to saltwater corrosion
• No need for costly anti-corrosion treatments
• 20+ year lifespan with minimal maintenance
• Significant long-term cost savings vs. steel alternatives

I'd be happy to share case studies from similar projects and discuss how we could address your specific requirements.

Would you be available for a call this week?

Best regards,
BrightStar Technologies Team`,
  },
  {
    type: 'follow-up',
    painPoint: 'maintenance',
    template: `Dear {contactName},

I wanted to follow up regarding the maintenance challenges we discussed.

BrightStar Technologies' floating systems are designed to dramatically reduce maintenance overhead:
• Our patented floating ladders minimize bio-fouling
• Aluminum construction eliminates rust-related repairs
• Modular design allows for easy component replacement
• Annual maintenance costs typically 60% lower than steel systems

I've attached some comparative maintenance cost data that I think you'll find valuable.

Could we schedule a brief call to discuss your specific maintenance concerns?

Best regards,
BrightStar Technologies Team`,
  },

  // Proposal Templates
  {
    type: 'proposal',
    template: `Dear {contactName},

Thank you for the opportunity to present a proposal for {companyName}'s marine infrastructure project.

PROPOSED SOLUTION:
Based on our discussions, we recommend our premium aluminum jetty system featuring:
• Marine-grade 6061 aluminum structure
• Patented floating ladder technology
• Custom dimensions to meet your specifications
• Complete installation and commissioning

KEY BENEFITS:
• Superior corrosion resistance for 20+ year lifespan
• Minimal maintenance requirements
• Full warranty and after-sales support
• Local Bahrain-based support team

PROJECT TIMELINE:
• Design finalization: 2-3 weeks
• Fabrication: 4-6 weeks
• Installation: 1-2 weeks

I'm confident this solution will exceed your expectations. Shall we schedule a meeting to discuss the details?

Best regards,
BrightStar Technologies Team
Askar, Bahrain`,
  },
  {
    type: 'proposal',
    industry: 'Developer',
    template: `Dear {contactName},

PROJECT PROPOSAL: {companyName} Marina Development

EXECUTIVE SUMMARY:
BrightStar Technologies proposes to supply and install premium aluminum marine infrastructure for your waterfront development project in {location}.

SCOPE OF WORK:
• Floating dock system with {capacity} berths
• Main walkway and finger piers
• Utility connections (power, water)
• Safety equipment and signage
• Optional: Maintenance platform

OUR APPROACH:
• Custom design to complement your development vision
• Premium aesthetics that enhance property value
• Fast installation to meet project milestones
• Comprehensive training for facility staff

INVESTMENT:
Detailed pricing provided in attached specification document.

NEXT STEPS:
1. Technical review meeting
2. Site assessment
3. Final design approval
4. Contract execution

We're excited about the opportunity to contribute to this prestigious development.

Best regards,
BrightStar Technologies Team`,
  },
];

// Fill template with actual data
export function fillTemplate(
  template: string,
  data: {
    contactName: string;
    companyName: string;
    location?: string;
    capacity?: string;
  }
): string {
  let filled = template;
  
  filled = filled.replace(/{contactName}/g, data.contactName || 'Sir/Madam');
  filled = filled.replace(/{companyName}/g, data.companyName || 'your organization');
  filled = filled.replace(/{location}/g, data.location || 'your region');
  filled = filled.replace(/{capacity}/g, data.capacity || 'multiple');
  
  return filled;
}

// Get appropriate fallback template
export function getFallbackMessage(
  type: 'initial' | 'follow-up' | 'proposal',
  options: {
    industry?: string;
    painPoint?: string;
  } = {}
): string {
  // Try to find a matching template
  let matchingTemplate = fallbackTemplates.find(t => 
    t.type === type && 
    t.industry === options.industry && 
    t.painPoint === options.painPoint
  );

  if (!matchingTemplate) {
    // Try with just industry
    matchingTemplate = fallbackTemplates.find(t => 
      t.type === type && t.industry === options.industry
    );
  }

  if (!matchingTemplate) {
    // Try with just pain point
    matchingTemplate = fallbackTemplates.find(t => 
      t.type === type && t.painPoint === options.painPoint
    );
  }

  if (!matchingTemplate) {
    // Fall back to generic template for type
    matchingTemplate = fallbackTemplates.find(t => t.type === type);
  }

  return matchingTemplate?.template || fallbackTemplates[0].template;
}

// Generate a complete fallback message with data filled in
export function generateFallbackMessage(
  type: 'initial' | 'follow-up' | 'proposal',
  leadData: {
    contactName: string;
    companyName: string;
    location?: string;
    industry?: string;
  },
  options: {
    painPoint?: string;
    capacity?: string;
  } = {}
): string {
  const template = getFallbackMessage(type, {
    industry: leadData.industry,
    painPoint: options.painPoint,
  });

  return fillTemplate(template, {
    contactName: leadData.contactName,
    companyName: leadData.companyName,
    location: leadData.location,
    capacity: options.capacity,
  });
}

// Export all templates for reference
export { fallbackTemplates };
