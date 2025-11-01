const MAIN_PAGE = `
'use client';

import { useEffect, useState } from 'react';
import { SignalCard } from '@/components/dashboard/signal-card';
import { MetricsGrid } from '@/components/dashboard/metrics-grid';
import { LiveChart } from '@/components/dashboard/live-chart';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import type { TradingSignal } from '@/lib/types';
import { Activity, TrendingUp, Database, Users } from 'lucide-react';
import { toast } from 'sonner';

export default function DashboardPage() {
  const [signals, setSignals] = useState<Map<string, TradingSignal>>(new Map());
  const [connected, setConnected] = useState(false);
  const [stats, setStats] = useState({ totalTicks: 0, totalCandles: 0, totalSignals: 0, sseSubscribers: 0 });

  // Fetch initial signals
  useEffect(() => {
    fetch('/api/signals')
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          const signalMap = new Map();
          data.signals.forEach((signal: TradingSignal) => {
            signalMap.set(signal.instrumentKey, signal);
          });
          setSignals(signalMap);
        }
      })
      .catch(err => console.error('Error fetching signals:', err));
  }, []);

  // Fetch stats
  useEffect(() => {
    const fetchStats = () => {
      fetch('/api/stats')
        .then(res => res.json())
        .then(data => {
          if (data.success) {
            setStats(data.stats);
          }
        })
        .catch(err => console.error('Error fetching stats:', err));
    };

    fetchStats();
    const interval = setInterval(fetchStats, 10000);
    return () => clearInterval(interval);
  }, []);

  // Connect to SSE stream
  useEffect(() => {
    const eventSource = new EventSource('/api/stream');

    eventSource.onopen = () => {
      setConnected(true);
      toast.success('Connected to live stream');
    };

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);

        if (data.type === 'signal') {
          const signal = data.data as TradingSignal;
          setSignals(prev => new Map(prev).set(signal.instrumentKey, signal));
          toast.info(\`New signal: \${signal.instrumentKey} - \${signal.signal}\`);
        }
      } catch (error) {
        console.error('Error processing SSE message:', error);
      }
    };

    eventSource.onerror = () => {
      setConnected(false);
      toast.error('Disconnected from stream');
    };

    return () => {
      eventSource.close();
    };
  }, []);

  const signalArray = Array.from(signals.values());

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm dark:bg-slate-900/80 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Activity className="w-8 h-8 text-blue-600" />
              <div>
                <h1 className="text-2xl font-bold">Upstox Trading System</h1>
                <p className="text-sm text-muted-foreground">Real-time Market Analysis</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <Badge variant={connected ? 'default' : 'destructive'} className="gap-1">
                <div className={\`w-2 h-2 rounded-full \${connected ? 'bg-green-500 animate-pulse' : 'bg-red-500'}\`} />
                {connected ? 'Live' : 'Disconnected'}
              </Badge>
            </div>
          </div>
        </div>
      </header>

      {/* Stats Bar */}
      <div className="border-b bg-white dark:bg-slate-900">
        <div className="container mx-auto px-4 py-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-2">
                  <Database className="w-4 h-4 text-blue-600" />
                  <div>
                    <p className="text-xs text-muted-foreground">Total Ticks</p>
                    <p className="text-2xl font-bold">{stats.totalTicks.toLocaleString()}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-green-600" />
                  <div>
                    <p className="text-xs text-muted-foreground">Candles</p>
                    <p className="text-2xl font-bold">{stats.totalCandles.toLocaleString()}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-purple-600" />
                  <div>
                    <p className="text-xs text-muted-foreground">Signals</p>
                    <p className="text-2xl font-bold">{stats.totalSignals.toLocaleString()}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-orange-600" />
                  <div>
                    <p className="text-xs text-muted-foreground">Live Users</p>
                    <p className="text-2xl font-bold">{stats.sseSubscribers}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        <Tabs defaultValue="signals" className="space-y-6">
          <TabsList>
            <TabsTrigger value="signals">Signals</TabsTrigger>
            <TabsTrigger value="charts">Charts</TabsTrigger>
            <TabsTrigger value="metrics">Metrics</TabsTrigger>
          </TabsList>

          <TabsContent value="signals" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {signalArray.length === 0 ? (
                <Card className="col-span-full">
                  <CardContent className="pt-6">
                    <p className="text-center text-muted-foreground">
                      No signals yet. Waiting for market data...
                    </p>
                  </CardContent>
                </Card>
              ) : (
                signalArray.map(signal => (
                  <SignalCard key={signal.instrumentKey} signal={signal} />
                ))
              )}
            </div>
          </TabsContent>

          <TabsContent value="charts" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {signalArray.map(signal => (
                <LiveChart key={signal.instrumentKey} instrumentKey={signal.instrumentKey} />
              ))}
            </div>
          </TabsContent>

          <TabsContent value="metrics" className="space-y-6">
            {signalArray.map(signal => (
              <div key={signal.instrumentKey} className="space-y-3">
                <h3 className="text-xl font-bold">{signal.instrumentKey}</h3>
                <MetricsGrid metrics={signal.metrics} />
              </div>
            ))}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
`;