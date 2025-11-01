const DB_QUERIES = `
import { db } from './client';
import { ticks, candles, signals } from './schema';
import type { NewTick, NewCandle, NewSignal } from './schema';
import { desc, eq, and, gte } from 'drizzle-orm';

export class DatabaseService {
  // Ticks
  static async insertTick(tick: NewTick) {
    return db.insert(ticks).values(tick).run();
  }

  static async getRecentTicks(instrumentKey: string, minutes: number = 5) {
    const cutoff = new Date(Date.now() - minutes * 60 * 1000);
    return db.select()
      .from(ticks)
      .where(
        and(
          eq(ticks.instrumentKey, instrumentKey),
          gte(ticks.timestamp, cutoff)
        )
      )
      .orderBy(desc(ticks.timestamp))
      .limit(1000)
      .all();
  }

  // Candles
  static async insertCandle(candle: NewCandle) {
    return db.insert(candles).values(candle).run();
  }

  static async getCandles(instrumentKey: string, limit: number = 100) {
    return db.select()
      .from(candles)
      .where(eq(candles.instrumentKey, instrumentKey))
      .orderBy(desc(candles.timestamp))
      .limit(limit)
      .all();
  }

  // Signals
  static async insertSignal(signal: NewSignal) {
    return db.insert(signals).values(signal).run();
  }

  static async getLatestSignals() {
    const latestSignals = new Map();
    const allSignals = await db.select()
      .from(signals)
      .orderBy(desc(signals.timestamp))
      .limit(100)
      .all();
    
    for (const signal of allSignals) {
      if (!latestSignals.has(signal.instrumentKey)) {
        latestSignals.set(signal.instrumentKey, signal);
      }
    }
    
    return Array.from(latestSignals.values());
  }

  static async getSignalHistory(instrumentKey: string, limit: number = 100) {
    return db.select()
      .from(signals)
      .where(eq(signals.instrumentKey, instrumentKey))
      .orderBy(desc(signals.timestamp))
      .limit(limit)
      .all();
  }

  static async getStats() {
    const tickCount = db.select().from(ticks).all().length;
    const candleCount = db.select().from(candles).all().length;
    const signalCount = db.select().from(signals).all().length;
    
    return {
      totalTicks: tickCount,
      totalCandles: candleCount,
      totalSignals: signalCount,
    };
  }
}
`;
