const API_SIGNALS = `
import { NextResponse } from 'next/server';
import { DatabaseService } from '@/lib/db/queries';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const signals = await DatabaseService.getLatestSignals();
    
    return NextResponse.json({
      success: true,
      count: signals.length,
      signals: signals.map(s => ({
        ...s,
        timestamp: s.timestamp.toISOString(),
        metrics: typeof s.metrics === 'string' ? JSON.parse(s.metrics) : s.metrics,
      })),
    });
  } catch (error) {
    console.error('Error fetching signals:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch signals' },
      { status: 500 }
    );
  }
}
`;