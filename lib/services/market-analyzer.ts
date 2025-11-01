import { AggregatedCandle, TickData, OrderBookLevel, MarketMetrics, TradingSignal, SignalType } from '../types';

export class MarketAnalyzer {
  private static calculateOBI(levels: OrderBookLevel[]): number {
    if (levels.length === 0) return 0;
    const bidQty = levels.reduce((sum, l) => sum + l.bidQ, 0);
    const askQty = levels.reduce((sum, l) => sum + l.askQ, 0);
    const total = bidQty + askQty;
    return total > 0 ? (bidQty - askQty) / total : 0;
  }

  private static calculateMicrostructure(ticks: TickData[], candle: AggregatedCandle) {
    // Tick imbalance
    let upticks = 0, downticks = 0;
    for (let i = 1; i < ticks.length; i++) {
      if (ticks[i].ltp > ticks[i - 1].ltp) upticks++;
      else if (ticks[i].ltp < ticks[i - 1].ltp) downticks++;
    }
    const tickImbalance = ticks.length > 0 ? (upticks - downticks) / ticks.length : 0;

    // VWTP
    const totalValue = ticks.reduce((sum, t) => sum + t.ltp * t.ltq, 0);
    const totalVolume = ticks.reduce((sum, t) => sum + t.ltq, 0);
    const vwtp = totalVolume > 0 ? totalValue / totalVolume : candle.close;

    // Price velocity
    const priceChanges = [];
    for (let i = 1; i < ticks.length; i++) {
      priceChanges.push(Math.abs(ticks[i].ltp - ticks[i - 1].ltp));
    }
    const priceVelocity = priceChanges.length > 0 
      ? priceChanges.reduce((sum, c) => sum + c, 0) / priceChanges.length 
      : 0;

    // Realized volatility
    const returns = [];
    for (let i = 1; i < ticks.length; i++) {
      if (ticks[i - 1].ltp > 0) {
        returns.push((ticks[i].ltp - ticks[i - 1].ltp) / ticks[i - 1].ltp);
      }
    }
    const variance = returns.length > 0
      ? returns.reduce((sum, r) => sum + Math.pow(r, 2), 0) / returns.length
      : 0;
    const realizedVolatility = Math.sqrt(variance * 252 * 6.5 * 3600);

    return { tickImbalance, vwtp, priceVelocity, realizedVolatility };
  }

  static calculateMetrics(
    candle: AggregatedCandle,
    ticks: TickData[],
    orderBook: OrderBookLevel[]
  ): MarketMetrics {
    // Multi-level OBI
    const obi5 = this.calculateOBI(orderBook.slice(0, 5));
    const obi15 = this.calculateOBI(orderBook.slice(0, 15));
    const obi30 = this.calculateOBI(orderBook.slice(0, 30));

    // Microstructure
    const micro = this.calculateMicrostructure(ticks, candle);

    // Combined imbalance
    const combinedImbalance = obi30 * 0.6 + micro.tickImbalance * 0.4;

    // VWAP deviation
    const vwapDeviation = micro.vwtp > 0 
      ? ((candle.close - micro.vwtp) / micro.vwtp) * 100 
      : 0;

    // Spread
    const spread = orderBook.length > 0 ? orderBook[0].askP - orderBook[0].bidP : 0;
    const spreadBps = candle.close > 0 ? (spread / candle.close) * 10000 : 0;

    // Candle strength
    const bodySize = Math.abs(candle.close - candle.open);
    const totalRange = candle.high - candle.low;
    const candleStrength = totalRange > 0 ? (bodySize / totalRange) * 100 : 0;

    return {
      obi5,
      obi15,
      obi30,
      depthDivergence: (obi5 - obi30) * 100,
      tickImbalance: micro.tickImbalance,
      combinedImbalance,
      vwtp: micro.vwtp,
      vwapDeviation,
      spreadBps,
      priceVelocity: micro.priceVelocity,
      realizedVolatility: micro.realizedVolatility,
      candleStrength,
    };
  }

  static generateSignal(metrics: MarketMetrics, candle: AggregatedCandle): TradingSignal {
    let bullishScore = 0;
    let bearishScore = 0;

    // 1. Combined Order Flow (35%)
    if (metrics.combinedImbalance > 0.15) bullishScore += 35;
    else if (metrics.combinedImbalance < -0.15) bearishScore += 35;
    else {
      bullishScore += 17.5 * (1 + metrics.combinedImbalance * 3);
      bearishScore += 17.5 * (1 - metrics.combinedImbalance * 3);
    }

    // 2. Depth Divergence (15%)
    if (Math.abs(metrics.depthDivergence) > 5) {
      if (metrics.depthDivergence > 0) bullishScore += 15;
      else bearishScore += 15;
    }

    // 3. Tick Imbalance (15%)
    if (metrics.tickImbalance > 0.1) bullishScore += 15;
    else if (metrics.tickImbalance < -0.1) bearishScore += 15;

    // 4. VWAP Deviation (10%)
    if (metrics.vwapDeviation > 0.1) bullishScore += 10;
    else if (metrics.vwapDeviation < -0.1) bearishScore += 10;

    // 5. Price Velocity (10%)
    if (metrics.priceVelocity > 0.001) bullishScore += 10;
    else bearishScore += 5;

    // 6. Candle Pattern (5%)
    if (metrics.candleStrength > 60) {
      if (candle.close > candle.open) bullishScore += 5;
      else bearishScore += 5;
    }

    // Calculate prediction
    const netScore = bullishScore - bearishScore;
    const confidence = Math.abs(netScore) / 100;
    const expectedMove = (netScore / 100) * candle.close * metrics.realizedVolatility;
    const predictedPrice = candle.close + expectedMove;

    // Determine signal
    let signal: SignalType;
    if (netScore > 25 && confidence > 0.35) signal = SignalType.STRONG_BUY;
    else if (netScore > 12) signal = SignalType.BUY;
    else if (netScore < -25 && confidence > 0.35) signal = SignalType.STRONG_SELL;
    else if (netScore < -12) signal = SignalType.SELL;
    else signal = SignalType.NEUTRAL;

    return {
      instrumentKey: candle.instrumentKey,
      timestamp: new Date(),
      signal,
      confidence: confidence * 100,
      predictedPrice,
      expectedMove,
      currentPrice: candle.close,
      bullishScore,
      bearishScore,
      metrics,
    };
  }
}
