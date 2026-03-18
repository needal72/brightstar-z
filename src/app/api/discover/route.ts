import { NextRequest, NextResponse } from 'next/server';
import { isAuthenticated } from '@/lib/auth';
import { discoverySchema, sanitizeObject } from '@/lib/validation';
import { MOCK_LEADS } from '@/lib/apis/mock-data';

// POST to discover leads
export async function POST(request: NextRequest) {
  try {
    const authenticated = await isAuthenticated();
    if (!authenticated) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const sanitizedBody = sanitizeObject(body);
    
    // Validate input
    const validationResult = discoverySchema.safeParse(sanitizedBody);
    if (!validationResult.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validationResult.error.flatten() },
        { status: 400 }
      );
    }

    const { country, industryType, discoverySource } = validationResult.data;
    
    // Filter mock leads based on criteria
    const filteredLeads = MOCK_LEADS.filter((lead) => {
      if (country !== 'All' && lead.country !== country) return false;
      if (industryType !== 'All' && lead.industryType !== industryType) return false;
      if (discoverySource !== 'All' && lead.discoverySource !== discoverySource) return false;
      return true;
    });

    // Add discoveredAt timestamp
    const discoveredLeads = filteredLeads.map((lead) => ({
      ...lead,
      discoveredAt: new Date().toISOString(),
    }));

    return NextResponse.json({
      total: discoveredLeads.length,
      leads: discoveredLeads,
    });
  } catch (error) {
    console.error('Discover error:', error);
    return NextResponse.json(
      { error: 'Failed to discover leads', message: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

// GET discovery options
export async function GET() {
  return NextResponse.json({
    countries: ['All', 'Bahrain', 'KSA', 'UAE', 'Oman', 'Qatar'],
    industryTypes: ['All', 'Developer', 'Port Authority', 'Marine Contractor', 'Private Owner'],
    discoverySources: ['All', 'LinkedIn', 'Google Maps', 'Construction News', 'Web Search'],
  });
}
