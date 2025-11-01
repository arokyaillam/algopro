const TYPES = `
export enum SignalType {
  STRONG_BUY = 'STRONG_BUY',
  BUY = 'BUY',
  NEUTRAL = 'NEUTRAL',
  SELL = 'SELL',
  STRONG_SELL = 'STRONG_SELL',
}

export interface OrderBookLevel {
  bidP: number;
  bidQ: number;
  askP: number;
  askQ: number;
}

export interface TickData {
  instrumentKey: string;
  timestamp: Date;
  ltp: number;
  ltq: number;
  volume: number;
  oi?: number;
  bidAskQuotes: OrderBookLevel[];
}

export interface AggregatedCandle {
  instrumentKey: string;
  timestamp: Date;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  tickCount: number;
}

export interface MarketMetrics {
  obi5: number;
  obi15: number;
  obi30: number;
  depthDivergence: number;
  tickImbalance: number;
  combinedImbalance: number;
  vwtp: number;
  vwapDeviation: number;
  spreadBps: number;
  priceVelocity: number;
  realizedVolatility: number;
  candleStrength: number;
}

export interface TradingSignal {
  id?: number;
  instrumentKey: string;
  timestamp: Date;
  signal: SignalType;
  confidence: number;
  predictedPrice: number;
  expectedMove: number;
  currentPrice: number;
  bullishScore: number;
  bearishScore: number;
  metrics: MarketMetrics;
}

export interface UpstoxFeedData {
  feeds: Record<string, {
    fullFeed?: {
      marketFF?: {
        ltpc?: {
          ltp?: number;
          ltq?: number;
          ltt?: string;
          cp?: number;
        };
        marketLevel?: {
          bidAskQuote?: Array<{
            bidP: number;
            bidQ: string;
            askP: number;
            askQ: string;
          }>;
        };
        optionGreeks?: {
          delta?: number;
          theta?: number;
          gamma?: number;
          vega?: number;
          rho?: number;
        };
        marketOHLC?: any;
        atp?: number;
        vtt?: string;
        oi?: number;
        iv?: number;
        tbq?: number;
        tsq?: number;
      };
    };
  }>;
  currentTs?: string;
}
`;