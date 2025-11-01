const DB_CLIENT = `
import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import * as schema from './schema';

const sqlite = new Database(process.env.DATABASE_URL || 'trading.db');
export const db = drizzle(sqlite, { schema });

// Initialize database
export function initDatabase() {
  sqlite.exec(\`
    CREATE TABLE IF NOT EXISTS ticks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      instrument_key TEXT NOT NULL,
      timestamp INTEGER NOT NULL,
      ltp REAL NOT NULL,
      ltq INTEGER NOT NULL,
      volume INTEGER NOT NULL,
      oi INTEGER,
      bid_ask_quotes TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_ticks_instrument_timestamp 
    ON ticks(instrument_key, timestamp);

    CREATE TABLE IF NOT EXISTS candles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      instrument_key TEXT NOT NULL,
      timestamp INTEGER NOT NULL,
      timeframe INTEGER NOT NULL,
      open REAL NOT NULL,
      high REAL NOT NULL,
      low REAL NOT NULL,
      close REAL NOT NULL,
      volume INTEGER NOT NULL,
      tick_count INTEGER NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_candles_instrument_timestamp 
    ON candles(instrument_key, timestamp);

    CREATE TABLE IF NOT EXISTS signals (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      instrument_key TEXT NOT NULL,
      timestamp INTEGER NOT NULL,
      signal TEXT NOT NULL,
      confidence REAL NOT NULL,
      predicted_price REAL NOT NULL,
      expected_move REAL NOT NULL,
      current_price REAL NOT NULL,
      bullish_score REAL NOT NULL,
      bearish_score REAL NOT NULL,
      metrics TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_signals_instrument_timestamp 
    ON signals(instrument_key, timestamp);
  \`);
  
  console.log('✅ Database initialized');
}

// Call on startup
initDatabase();
`;
