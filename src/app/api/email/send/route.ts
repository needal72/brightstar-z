import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser, isAuthenticated } from '@/lib/auth';
import { db } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const authenticated = await isAuthenticated();
    if (!authenticated) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const body = await request.json();
    const { to, subject, content, leadId } = body;

    if (!to || !subject || !content) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Check if Resend is configured
    if (!process.env.RESEND_API_KEY) {
      // Simulate sending for development
      console.log('[DEV] Email would be sent:', { to, subject, content: content.substring(0, 100) + '...' });
      
      // Update message status if leadId provided
      if (leadId) {
        await db.message.updateMany({
          where: { leadId, userId: user.id },
          data: { status: 'sent', sentAt: new Date() },
        });
      }

      return NextResponse.json({
        success: true,
        messageId: `dev_${Date.now()}`,
        message: 'Email simulated (RESEND_API_KEY not configured)',
      });
    }

    // Send with Resend
    const { Resend } = await import('resend');
    const resend = new Resend(process.env.RESEND_API_KEY);

    const { data, error } = await resend.emails.send({
      from: process.env.EMAIL_FROM || 'sales@brightstar.bh',
      to,
      subject,
      text: content,
    });

    if (error) {
      console.error('Resend error:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Update message status
    if (leadId) {
      await db.message.updateMany({
        where: { leadId, userId: user.id },
        data: { status: 'sent', sentAt: new Date() },
      });
    }

    return NextResponse.json({
      success: true,
      messageId: data?.id,
    });
  } catch (error) {
    console.error('Error sending email:', error);
    return NextResponse.json(
      { error: 'Failed to send email', message: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
