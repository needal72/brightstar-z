import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { db } from '@/lib/db';
import { scoringSchema } from '@/lib/validation';

// Scoring weights
const SCORING_WEIGHTS = {
  budget: { Low: 5, Medium: 15, High: 25, 'Very High': 25 },
  timeline: { 'Short-term': 20, 'Medium-term': 12, 'Long-term': 5 },
  projectSize: { Small: 5, Medium: 12, Large: 20 },
  industry: {
    Developer: 12,
    'Port Authority': 15,
    'Marine Contractor': 10,
    'Private Owner': 5,
  },
  projectScale: { Small: 5, Medium: 8, Large: 10 },
};

// POST /api/leads/[id]/score - Score a lead
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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

    const { id } = await params;
    const body = await request.json();

    // Validate input
    const validationResult = scoringSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        { error: 'Validation failed', message: validationResult.error.message },
        { status: 400 }
      );
    }

    const scoringData = validationResult.data;

    // Get lead
    const lead = await db.lead.findFirst({
      where: { id, userId: user.id },
    });

    if (!lead) {
      return NextResponse.json({ error: 'Lead not found' }, { status: 404 });
    }

    // Calculate score
    let score = 0;
    const breakdown: Record<string, number> = {};

    // Budget score
    const budgetScore = SCORING_WEIGHTS.budget[scoringData.budget as keyof typeof SCORING_WEIGHTS.budget] || 0;
    score += budgetScore;
    breakdown['Budget Score'] = budgetScore;

    // Timeline score
    const timelineScore = SCORING_WEIGHTS.timeline[scoringData.timeline as keyof typeof SCORING_WEIGHTS.timeline] || 0;
    score += timelineScore;
    breakdown['Timeline Score'] = timelineScore;

    // Project size score
    const projectSizeScore = SCORING_WEIGHTS.projectSize[scoringData.projectSize as keyof typeof SCORING_WEIGHTS.projectSize] || 0;
    score += projectSizeScore;
    breakdown['Project Size Score'] = projectSizeScore;

    // Industry score
    const industryScore = SCORING_WEIGHTS.industry[lead.industryType as keyof typeof SCORING_WEIGHTS.industry] || 0;
    score += industryScore;
    breakdown['Industry Score'] = industryScore;

    // Project scale score
    const projectScaleScore = SCORING_WEIGHTS.projectScale[lead.projectScale as keyof typeof SCORING_WEIGHTS.projectScale] || 0;
    score += projectScaleScore;
    breakdown['Project Scale Score'] = projectScaleScore;

    // Pain points score
    const painPointsScore = Math.min((scoringData.painPoints?.length || 0) * 2, 10);
    score += painPointsScore;
    breakdown['Pain Points Score'] = painPointsScore;

    // Cap score at 100
    score = Math.min(score, 100);

    // Determine category
    let category = 'Low';
    if (score >= 70) category = 'High-Value';
    else if (score >= 40) category = 'Medium';

    // Update lead with new score and pain points
    const updatedLead = await db.lead.update({
      where: { id },
      data: {
        score,
        painPoints: scoringData.painPoints ? JSON.stringify(scoringData.painPoints) : lead.painPoints,
      },
    });

    return NextResponse.json({
      lead: updatedLead,
      score,
      category,
      breakdown,
    });
  } catch (error) {
    console.error('Error scoring lead:', error);
    return NextResponse.json(
      { error: 'Failed to score lead', message: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
