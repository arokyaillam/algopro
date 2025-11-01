const API_CANDLES = `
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
    
    const candles = await DatabaseService.getCandles(
      decodeURIComponent(instrument),
      limit
    );
    
    return NextResponse.json({
      success: true,
      instrument: decodeURIComponent(instrument),
      count: candles.length,
      candles: candles.map(c => ({
        ...c,
        timestamp: c.timestamp.toISOString(),
      })),
    });
  } catch (error) {
    console.error('Error fetching candles:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch candles' },
      { status: 500 }
    );
  }
}
`;