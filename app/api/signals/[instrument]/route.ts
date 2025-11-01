const API_SIGNAL_HISTORY = `
import { NextResponse } from 'next/server';
import { DatabaseService } from '@/lib/db/queries';

export const dynamic = 'force-dynamic';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ instrument: string }> }
) {
  try {
    const { instrument } = await params;
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '100');
    
    const signals = await DatabaseService.getSignalHistory(
      decodeURIComponent(instrument),
      limit
    );
    
    return NextResponse.json({
      success: true,
      instrument: decodeURIComponent(instrument),
      count: signals.length,
      signals: signals.map(s => ({
        ...s,
        timestamp: s.timestamp.toISOString(),
        metrics: typeof s.metrics === 'string' ? JSON.parse(s.metrics) : s.metrics,
      })),
    });
  } catch (error) {
    console.error('Error fetching signal history:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch signal history' },
      { status: 500 }
    );
  }
}
`;