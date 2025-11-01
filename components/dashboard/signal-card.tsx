const SIGNAL_CARD = `
'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { TradingSignal, SignalType } from '@/lib/types';
import { TrendingUp, TrendingDown, Activity, Target } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface SignalCardProps {
  signal: TradingSignal;
}

const signalColors: Record<SignalType, string> = {
  STRONG_BUY: 'bg-green-600 hover:bg-green-700',
  BUY: 'bg-green-500 hover:bg-green-600',
  NEUTRAL: 'bg-gray-500 hover:bg-gray-600',
  SELL: 'bg-red-500 hover:bg-red-600',
  STRONG_SELL: 'bg-red-600 hover:bg-red-700',
};

const signalIcons: Record<SignalType, React.ReactNode> = {
  STRONG_BUY: <TrendingUp className="w-4 h-4" />,
  BUY: <TrendingUp className="w-4 h-4" />,
  NEUTRAL: <Activity className="w-4 h-4" />,
  SELL: <TrendingDown className="w-4 h-4" />,
  STRONG_SELL: <TrendingDown className="w-4 h-4" />,
};

export function SignalCard({ signal }: SignalCardProps) {
  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-bold">
            {signal.instrumentKey}
          </CardTitle>
          <Badge className={\`\${signalColors[signal.signal]} text-white\`}>
            {signalIcons[signal.signal]}
            <span className="ml-1">{signal.signal}</span>
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground">
          {formatDistanceToNow(new Date(signal.timestamp), { addSuffix: true })}
        </p>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs text-muted-foreground">Current Price</p>
            <p className="text-xl font-bold">₹{signal.currentPrice.toFixed(2)}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Predicted Price</p>
            <p className="text-xl font-bold text-blue-600">
              ₹{signal.predictedPrice.toFixed(2)}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Confidence</p>
            <p className="text-lg font-semibold">{signal.confidence.toFixed(1)}%</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Expected Move</p>
            <p className={\`text-lg font-semibold \${signal.expectedMove >= 0 ? 'text-green-600' : 'text-red-600'}\`}>
              {signal.expectedMove >= 0 ? '+' : ''}{signal.expectedMove.toFixed(2)}
            </p>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t">
          <div className="flex justify-between items-center">
            <div className="text-center">
              <p className="text-xs text-muted-foreground">Bullish Score</p>
              <p className="text-sm font-bold text-green-600">
                ↑ {signal.bullishScore.toFixed(1)}
              </p>
            </div>
            <Target className="w-4 h-4 text-muted-foreground" />
            <div className="text-center">
              <p className="text-xs text-muted-foreground">Bearish Score</p>
              <p className="text-sm font-bold text-red-600">
                ↓ {signal.bearishScore.toFixed(1)}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2 text-xs">
          <div className="bg-blue-50 p-2 rounded">
            <p className="text-muted-foreground">OBI (30)</p>
            <p className="font-semibold">{signal.metrics.obi30.toFixed(4)}</p>
          </div>
          <div className="bg-purple-50 p-2 rounded">
            <p className="text-muted-foreground">Tick Imb</p>
            <p className="font-semibold">{signal.metrics.tickImbalance.toFixed(4)}</p>
          </div>
          <div className="bg-orange-50 p-2 rounded">
            <p className="text-muted-foreground">Spread</p>
            <p className="font-semibold">{signal.metrics.spreadBps.toFixed(1)}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
`;