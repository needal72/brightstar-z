import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { db } from '@/lib/db';
import { leadCreateSchema, leadFilterSchema, sanitizeObject } from '@/lib/validation';

// GET /api/leads - Get all leads for the current user
export async function GET(request: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user from database
    let user = await db.user.findUnique({
      where: { clerkId: userId },
    });

    // Create user if doesn't exist
    if (!user) {
      user = await db.user.create({
        data: {
          clerkId: userId,
          email: 'user@example.com',
          role: 'user',
        },
      });
    }

    // Parse query parameters
    const { searchParams } = new URL(request.url);
    const filters = leadFilterSchema.parse({
      country: searchParams.get('country') || undefined,
      industryType: searchParams.get('industryType') || undefined,
      stage: searchParams.get('stage') || undefined,
      category: searchParams.get('category') || undefined,
    });

    // Build where clause
    const where: Record<string, unknown> = { userId: user.id };
    if (filters.country) where.country = filters.country;
    if (filters.industryType) where.industryType = filters.industryType;
    if (filters.stage) where.stage = filters.stage;
    if (filters.category) where.category = filters.category;

    // Fetch leads
    const leads = await db.lead.findMany({
      where,
      include: {
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 5,
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(leads);
  } catch (error) {
    console.error('Error fetching leads:', error);
    return NextResponse.json(
      { error: 'Failed to fetch leads', message: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

// POST /api/leads - Create a new lead
export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user from database
    let user = await db.user.findUnique({
      where: { clerkId: userId },
    });

    // Create user if doesn't exist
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
    const sanitizedBody = sanitizeObject(body);

    // Validate input
    const validationResult = leadCreateSchema.safeParse(sanitizedBody);
    if (!validationResult.success) {
      return NextResponse.json(
        { error: 'Validation failed', message: validationResult.error.message },
        { status: 400 }
      );
    }

    const data = validationResult.data;

    // Create lead
    const lead = await db.lead.create({
      data: {
        userId: user.id,
        companyName: data.companyName,
        contactName: data.contactName,
        email: data.email,
        phone: data.phone,
        location: data.location,
        country: data.country,
        industryType: data.industryType,
        category: data.category,
        projectScale: data.projectScale,
        painPoints: data.painPoints ? JSON.stringify(data.painPoints) : null,
        discoverySource: data.discoverySource,
        notes: data.notes,
        estimatedValue: data.estimatedValue,
      },
    });

    return NextResponse.json(lead, { status: 201 });
  } catch (error) {
    console.error('Error creating lead:', error);
    return NextResponse.json(
      { error: 'Failed to create lead', message: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
