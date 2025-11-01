const METRICS_GRID = `
'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { MarketMetrics } from '@/lib/types';
import { Activity, TrendingUp, Zap, BarChart3 } from 'lucide-react';

interface MetricsGridProps {
  metrics: MarketMetrics;
}

export function MetricsGrid({ metrics }: MetricsGridProps) {
  const metricItems = [
    { label: 'OBI (5)', value: metrics.obi5.toFixed(4), icon: Activity, color: 'text-blue-600' },
    { label: 'OBI (15)', value: metrics.obi15.toFixed(4), icon: Activity, color: 'text-blue-600' },
    { label: 'OBI (30)', value: metrics.obi30.toFixed(4), icon: Activity, color: 'text-blue-600' },
    { label: 'Depth Div %', value: metrics.depthDivergence.toFixed(2), icon: BarChart3, color: 'text-orange-600' },
    { label: 'Tick Imbalance', value: metrics.tickImbalance.toFixed(4), icon: TrendingUp, color: 'text-green-600' },
    { label: 'Combined Flow', value: metrics.combinedImbalance.toFixed(4), icon: Zap, color: 'text-purple-600' },
    { label: 'VWTP', value: \`₹\${metrics.vwtp.toFixed(2)}\`, icon: Activity, color: 'text-cyan-600' },
    { label: 'VWAP Dev %', value: metrics.vwapDeviation.toFixed(2), icon: TrendingUp, color: 'text-cyan-600' },
    { label: 'Spread (bps)', value: metrics.spreadBps.toFixed(2), icon: Activity, color: 'text-red-600' },
    { label: 'Price Velocity', value: metrics.priceVelocity.toFixed(6), icon: Zap, color: 'text-yellow-600' },
    { label: 'Real Vol %', value: (metrics.realizedVolatility * 100).toFixed(2), icon: Activity, color: 'text-red-600' },
    { label: 'Candle Str %', value: metrics.candleStrength.toFixed(1), icon: BarChart3, color: 'text-orange-600' },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
      {metricItems.map((item, idx) => {
        const Icon = item.icon;
        return (
          <Card key={idx} className="hover:shadow-md transition-shadow">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs text-muted-foreground flex items-center gap-1">
                <Icon className={\`w-3 h-3 \${item.color}\`} />
                {item.label}
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <p className="text-lg font-bold">{item.value}</p>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
`;