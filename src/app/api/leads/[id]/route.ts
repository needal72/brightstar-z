import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser, isAuthenticated } from '@/lib/auth';
import { db } from '@/lib/db';
import { stageUpdateSchema, sanitizeObject } from '@/lib/validation';

// GET /api/leads/[id] - Get a single lead
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authenticated = await isAuthenticated();
    if (!authenticated) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const { id } = await params;

    const lead = await db.lead.findFirst({
      where: { id, userId: user.id },
      include: {
        messages: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!lead) {
      return NextResponse.json({ error: 'Lead not found' }, { status: 404 });
    }

    return NextResponse.json(lead);
  } catch (error) {
    console.error('Error fetching lead:', error);
    return NextResponse.json(
      { error: 'Failed to fetch lead', message: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

// PUT /api/leads/[id] - Update a lead
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authenticated = await isAuthenticated();
    if (!authenticated) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const { id } = await params;
    const body = await request.json();
    const sanitizedBody = sanitizeObject(body);

    // Check if lead exists and belongs to user
    const existingLead = await db.lead.findFirst({
      where: { id, userId: user.id },
    });

    if (!existingLead) {
      return NextResponse.json({ error: 'Lead not found' }, { status: 404 });
    }

    // Build update data
    const updateData: Record<string, unknown> = {};
    
    if (sanitizedBody.stage) {
      const validationResult = stageUpdateSchema.safeParse({ stage: sanitizedBody.stage });
      if (!validationResult.success) {
        return NextResponse.json(
          { error: 'Invalid stage', message: validationResult.error.message },
          { status: 400 }
        );
      }
      updateData.stage = sanitizedBody.stage;
    }
    
    if (sanitizedBody.companyName) updateData.companyName = sanitizedBody.companyName;
    if (sanitizedBody.contactName) updateData.contactName = sanitizedBody.contactName;
    if (sanitizedBody.email !== undefined) updateData.email = sanitizedBody.email;
    if (sanitizedBody.phone !== undefined) updateData.phone = sanitizedBody.phone;
    if (sanitizedBody.location) updateData.location = sanitizedBody.location;
    if (sanitizedBody.country) updateData.country = sanitizedBody.country;
    if (sanitizedBody.industryType) updateData.industryType = sanitizedBody.industryType;
    if (sanitizedBody.category) updateData.category = sanitizedBody.category;
    if (sanitizedBody.projectScale) updateData.projectScale = sanitizedBody.projectScale;
    if (sanitizedBody.notes !== undefined) updateData.notes = sanitizedBody.notes;
    if (sanitizedBody.estimatedValue !== undefined) updateData.estimatedValue = sanitizedBody.estimatedValue;
    if (sanitizedBody.painPoints) updateData.painPoints = JSON.stringify(sanitizedBody.painPoints);

    // Update lead
    const lead = await db.lead.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json(lead);
  } catch (error) {
    console.error('Error updating lead:', error);
    return NextResponse.json(
      { error: 'Failed to update lead', message: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

// DELETE /api/leads/[id] - Delete a lead
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authenticated = await isAuthenticated();
    if (!authenticated) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const { id } = await params;

    // Check if lead exists and belongs to user
    const existingLead = await db.lead.findFirst({
      where: { id, userId: user.id },
    });

    if (!existingLead) {
      return NextResponse.json({ error: 'Lead not found' }, { status: 404 });
    }

    // Delete lead
    await db.lead.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting lead:', error);
    return NextResponse.json(
      { error: 'Failed to delete lead', message: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
