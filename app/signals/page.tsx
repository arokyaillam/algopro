const SIGNALS_PAGE = `
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Filter } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { TradingSignal, SignalType } from '@/lib/types';
import { formatDistanceToNow } from 'date-fns';

const signalColors: Record<SignalType, string> = {
  STRONG_BUY: 'bg-green-600',
  BUY: 'bg-green-500',
  NEUTRAL: 'bg-gray-500',
  SELL: 'bg-red-500',
  STRONG_SELL: 'bg-red-600',
};

export default function SignalsHistoryPage() {
  const [instruments, setInstruments] = useState<string[]>([]);
  const [selectedInstrument, setSelectedInstrument] = useState<string>('');
  const [signals, setSignals] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // Fetch available instruments
  useEffect(() => {
    fetch('/api/signals')
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          const instrumentKeys = data.signals.map((s: TradingSignal) => s.instrumentKey);
          setInstruments([...new Set(instrumentKeys)]);
          if (instrumentKeys.length > 0) {
            setSelectedInstrument(instrumentKeys[0]);
          }
        }
      })
      .catch(err => console.error('Error fetching instruments:', err));
  }, []);

  // Fetch signals for selected instrument
  useEffect(() => {
    if (!selectedInstrument) return;

    setLoading(true);
    fetch(\`/api/signals/\${encodeURIComponent(selectedInstrument)}?limit=50\`)
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setSignals(data.signals);
        }
      })
      .catch(err => console.error('Error fetching signals:', err))
      .finally(() => setLoading(false));
  }, [selectedInstrument]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="container mx-auto px-4 py-6">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <Link href="/">
              <Button variant="ghost" className="gap-2 mb-4">
                <ArrowLeft className="w-4 h-4" />
                Back to Dashboard
              </Button>
            </Link>
            <h1 className="text-3xl font-bold">Signal History</h1>
            <p className="text-muted-foreground">View past trading signals and performance</p>
          </div>
        </div>

        {/* Instrument Selector */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="w-5 h-5" />
              Select Instrument
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs value={selectedInstrument} onValueChange={setSelectedInstrument}>
              <TabsList className="grid w-full grid-cols-3">
                {instruments.map(inst => (
                  <TabsTrigger key={inst} value={inst}>
                    {inst}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </CardContent>
        </Card>

        {/* Signals List */}
        <div className="space-y-4">
          {loading ? (
            <Card>
              <CardContent className="pt-6 text-center">
                <p className="text-muted-foreground">Loading signals...</p>
              </CardContent>
            </Card>
          ) : signals.length === 0 ? (
            <Card>
              <CardContent className="pt-6 text-center">
                <p className="text-muted-foreground">No signals found for this instrument</p>
              </CardContent>
            </Card>
          ) : (
            signals.map((signal, idx) => (
              <Card key={idx} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-lg">{signal.instrumentKey}</CardTitle>
                      <p className="text-sm text-muted-foreground">
                        {formatDistanceToNow(new Date(signal.timestamp), { addSuffix: true })}
                      </p>
                    </div>
                    <Badge className={\`\${signalColors[signal.signal as SignalType]} text-white\`}>
                      {signal.signal}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                      <p className="text-xs text-muted-foreground">Current Price</p>
                      <p className="text-lg font-bold">₹{signal.currentPrice.toFixed(2)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Predicted Price</p>
                      <p className="text-lg font-bold text-blue-600">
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

                  <div className="mt-4 pt-4 border-t grid grid-cols-3 gap-2 text-xs">
                    <div className="bg-blue-50 p-2 rounded">
                      <p className="text-muted-foreground">OBI (30)</p>
                      <p className="font-semibold">
                        {signal.metrics.obi30?.toFixed(4) || 'N/A'}
                      </p>
                    </div>
                    <div className="bg-purple-50 p-2 rounded">
                      <p className="text-muted-foreground">Tick Imbalance</p>
                      <p className="font-semibold">
                        {signal.metrics.tickImbalance?.toFixed(4) || 'N/A'}
                      </p>
                    </div>
                    <div className="bg-orange-50 p-2 rounded">
                      <p className="text-muted-foreground">Spread (bps)</p>
                      <p className="font-semibold">
                        {signal.metrics.spreadBps?.toFixed(1) || 'N/A'}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
`;