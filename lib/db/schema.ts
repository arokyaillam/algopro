const DB_SCHEMA = `
import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core';

export const ticks = sqliteTable('ticks', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  instrumentKey: text('instrument_key').notNull(),
  timestamp: integer('timestamp', { mode: 'timestamp' }).notNull(),
  ltp: real('ltp').notNull(),
  ltq: integer('ltq').notNull(),
  volume: integer('volume').notNull(),
  oi: integer('oi'),
  bidAskQuotes: text('bid_ask_quotes', { mode: 'json' }).$type<any[]>().notNull(),
});

export const candles = sqliteTable('candles', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  instrumentKey: text('instrument_key').notNull(),
  timestamp: integer('timestamp', { mode: 'timestamp' }).notNull(),
  timeframe: integer('timeframe').notNull(),
  open: real('open').notNull(),
  high: real('high').notNull(),
  low: real('low').notNull(),
  close: real('close').notNull(),
  volume: integer('volume').notNull(),
  tickCount: integer('tick_count').notNull(),
});

export const signals = sqliteTable('signals', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  instrumentKey: text('instrument_key').notNull(),
  timestamp: integer('timestamp', { mode: 'timestamp' }).notNull(),
  signal: text('signal').notNull(),
  confidence: real('confidence').notNull(),
  predictedPrice: real('predicted_price').notNull(),
  expectedMove: real('expected_move').notNull(),
  currentPrice: real('current_price').notNull(),
  bullishScore: real('bullish_score').notNull(),
  bearishScore: real('bearish_score').notNull(),
  metrics: text('metrics', { mode: 'json' }).$type<any>().notNull(),
});

export type Tick = typeof ticks.$inferSelect;
export type NewTick = typeof ticks.$inferInsert;
export type Candle = typeof candles.$inferSelect;
export type NewCandle = typeof candles.$inferInsert;
export type Signal = typeof signals.$inferSelect;
export type NewSignal = typeof signals.$inferInsert;
`;
