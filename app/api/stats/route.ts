const API_STATS = `
import { NextResponse } from 'next/server';
import { DatabaseService } from '@/lib/db/queries';
import { signalBroadcaster } from '@/lib/services/signal-broadcaster';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const stats = await DatabaseService.getStats();
    
    return NextResponse.json({
      success: true,
      stats: {
        ...stats,
        sseSubscribers: signalBroadcaster.getSubscriberCount(),
        uptime: process.uptime(),
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch stats' },
      { status: 500 }
    );
  }
}
`;
