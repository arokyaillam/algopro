const TICK_AGGREGATOR = `
import type { TickData, AggregatedCandle, OrderBookLevel } from '../types';

export class TickAggregator {
  private tickBuffers: Map<string, TickData[]> = new Map();
  private lastAggregation: Map<string, Date> = new Map();
  private windowSeconds: number;
  private maxTicks: number;
  private onCandleCallback: ((candle: AggregatedCandle, ticks: TickData[], orderBook: OrderBookLevel[]) => void) | null = null;

  constructor(windowSeconds: number = 30, maxTicks: number = 10000) {
    this.windowSeconds = windowSeconds;
    this.maxTicks = maxTicks;
  }

  addTick(tick: TickData) {
    const buffer = this.tickBuffers.get(tick.instrumentKey) || [];
    buffer.push(tick);

    // Keep only recent ticks
    if (buffer.length > this.maxTicks) {
      buffer.shift();
    }

    this.tickBuffers.set(tick.instrumentKey, buffer);

    // Check if aggregation needed
    const lastAgg = this.lastAggregation.get(tick.instrumentKey);
    const now = new Date();

    if (!lastAgg || (now.getTime() - lastAgg.getTime()) / 1000 >= this.windowSeconds) {
      this.aggregate(tick.instrumentKey);
      this.lastAggregation.set(tick.instrumentKey, now);
    }
  }

  private aggregate(instrumentKey: string) {
    const buffer = this.tickBuffers.get(instrumentKey);
    if (!buffer || buffer.length < 5) return;

    // Get ticks in window
    const windowStart = new Date(Date.now() - this.windowSeconds * 1000);
    const ticksInWindow = buffer.filter(t => t.timestamp >= windowStart);

    if (ticksInWindow.length === 0) return;

    // Create OHLC candle
    const prices = ticksInWindow.map(t => t.ltp);
    const candle: AggregatedCandle = {
      instrumentKey,
      timestamp: new Date(),
      open: ticksInWindow[0].ltp,
      high: Math.max(...prices),
      low: Math.min(...prices),
      close: ticksInWindow[ticksInWindow.length - 1].ltp,
      volume: ticksInWindow.reduce((sum, t) => sum + t.ltq, 0),
      tickCount: ticksInWindow.length,
    };

    // Aggregate order book
    const aggregatedOrderBook = this.aggregateOrderBook(ticksInWindow);

    // Callback
    if (this.onCandleCallback) {
      this.onCandleCallback(candle, ticksInWindow, aggregatedOrderBook);
    }
  }

  private aggregateOrderBook(ticks: TickData[]): OrderBookLevel[] {
    if (ticks.length === 0 || !ticks[0].bidAskQuotes) return [];

    const numLevels = Math.min(30, ticks[0].bidAskQuotes.length);
    const aggregated: OrderBookLevel[] = [];

    for (let i = 0; i < numLevels; i++) {
      let bidPSum = 0, bidQSum = 0, askPSum = 0, askQSum = 0, count = 0;

      for (const tick of ticks) {
        if (i < tick.bidAskQuotes.length) {
          const level = tick.bidAskQuotes[i];
          bidPSum += level.bidP;
          bidQSum += level.bidQ;
          askPSum += level.askP;
          askQSum += level.askQ;
          count++;
        }
      }

      if (count > 0) {
        aggregated.push({
          bidP: bidPSum / count,
          bidQ: Math.floor(bidQSum / count),
          askP: askPSum / count,
          askQ: Math.floor(askQSum / count),
        });
      }
    }

    return aggregated;
  }

  onCandle(callback: (candle: AggregatedCandle, ticks: TickData[], orderBook: OrderBookLevel[]) => void) {
    this.onCandleCallback = callback;
  }

  getBuffer(instrumentKey: string): TickData[] {
    return this.tickBuffers.get(instrumentKey) || [];
  }
}
`;