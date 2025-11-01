const WS_SERVER = `
import { upstoxWS } from '../lib/services/upstox-websocket';
import { TickAggregator } from '../lib/services/tick-aggregator';
import { MarketAnalyzer } from '../lib/services/market-analyzer';
import { DatabaseService } from '../lib/db/queries';
import { signalBroadcaster } from '../lib/services/signal-broadcaster';
import type { TickData, OrderBookLevel } from '../lib/types';

// Instruments to track
const INSTRUMENTS = [
  'NSE_FO|61755',
  'NSE_INDEX|Nifty Bank',
  'NSE_INDEX|Nifty 50',
];

// Initialize aggregator
const aggregator = new TickAggregator(
  parseInt(process.env.AGGREGATION_WINDOW || '30'),
  parseInt(process.env.MAX_TICKS_IN_MEMORY || '10000')
);

// Handle ticks from WebSocket
upstoxWS.onTick((instrumentKey, feedData, timestamp) => {
  try {
    const fullFeed = feedData.fullFeed?.marketFF;
    if (!fullFeed) return;

    const ltpc = fullFeed.ltpc;
    const marketLevel = fullFeed.marketLevel;

    // Parse order book
    const bidAskQuotes: OrderBookLevel[] = [];
    if (marketLevel?.bidAskQuote) {
      for (const level of marketLevel.bidAskQuote) {
        bidAskQuotes.push({
          bidP: parseFloat(level.bidP.toString()),
          bidQ: parseInt(level.bidQ.toString()),
          askP: parseFloat(level.askP.toString()),
          askQ: parseInt(level.askQ.toString()),
        });
      }
    }

    // Create tick data
    const tick: TickData = {
      instrumentKey,
      timestamp: new Date(),
      ltp: parseFloat(ltpc?.ltp?.toString() || '0'),
      ltq: parseInt(ltpc?.ltq?.toString() || '0'),
      volume: parseInt(fullFeed.vtt?.toString() || '0'),
      oi: fullFeed.oi ? parseInt(fullFeed.oi.toString()) : undefined,
      bidAskQuotes: bidAskQuotes.slice(0, 30),
    };

    // Save to database (async)
    DatabaseService.insertTick({
      instrumentKey: tick.instrumentKey,
      timestamp: tick.timestamp,
      ltp: tick.ltp,
      ltq: tick.ltq,
      volume: tick.volume,
      oi: tick.oi || null,
      bidAskQuotes: tick.bidAskQuotes as any,
    }).catch(err => console.error('Error saving tick:', err));

    // Add to aggregator
    aggregator.addTick(tick);

  } catch (error) {
    console.error('Error processing tick:', error);
  }
});

// Handle aggregated candles
aggregator.onCandle((candle, ticks, orderBook) => {
  try {
    // Calculate metrics
    const metrics = MarketAnalyzer.calculateMetrics(candle, ticks, orderBook);

    // Generate signal
    const signal = MarketAnalyzer.generateSignal(metrics, candle);

    // Save to database
    DatabaseService.insertCandle({
      instrumentKey: candle.instrumentKey,
      timestamp: candle.timestamp,
      timeframe: parseInt(process.env.AGGREGATION_WINDOW || '30'),
      open: candle.open,
      high: candle.high,
      low: candle.low,
      close: candle.close,
      volume: candle.volume,
      tickCount: candle.tickCount,
    }).catch(err => console.error('Error saving candle:', err));

    DatabaseService.insertSignal({
      instrumentKey: signal.instrumentKey,
      timestamp: signal.timestamp,
      signal: signal.signal,
      confidence: signal.confidence,
      predictedPrice: signal.predictedPrice,
      expectedMove: signal.expectedMove,
      currentPrice: signal.currentPrice,
      bullishScore: signal.bullishScore,
      bearishScore: signal.bearishScore,
      metrics: signal.metrics as any,
    }).catch(err => console.error('Error saving signal:', err));

    // Broadcast to SSE subscribers
    signalBroadcaster.broadcast(signal);

    console.log(\`📊 Signal: \${signal.instrumentKey} - \${signal.signal} (Confidence: \${signal.confidence.toFixed(1)}%)\`);

  } catch (error) {
    console.error('Error handling candle:', error);
  }
});

// Start WebSocket connection
console.log('🚀 Starting Upstox WebSocket service...');
upstoxWS.connect(INSTRUMENTS, 'full');

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\\n👋 Shutting down...');
  upstoxWS.disconnect();
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\\n👋 Shutting down...');
  upstoxWS.disconnect();
  process.exit(0);
});
`;

console.log(`
✅ Part 1 Complete! 

📁 Files Created:
- lib/services/market-analyzer.ts
- lib/services/signal-broadcaster.ts  
- services/websocket-server.ts

🔄 Continue for API Routes & Components...
`);