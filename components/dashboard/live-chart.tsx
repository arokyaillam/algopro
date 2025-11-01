const LIVE_CHART = `
'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useState, useEffect } from 'react';

interface ChartDataPoint {
  time: string;
  price: number;
  predicted?: number;
}

interface LiveChartProps {
  instrumentKey: string;
}

export function LiveChart({ instrumentKey }: LiveChartProps) {
  const [data, setData] = useState<ChartDataPoint[]>([]);

  useEffect(() => {
    // Fetch initial candle data
    fetch(\`/api/candles/\${encodeURIComponent(instrumentKey)}?limit=30\`)
      .then(res => res.json())
      .then(result => {
        if (result.success) {
          const chartData = result.candles.reverse().map((c: any) => ({
            time: new Date(c.timestamp).toLocaleTimeString(),
            price: c.close,
          }));
          setData(chartData);
        }
      })
      .catch(err => console.error('Error fetching candles:', err));
  }, [instrumentKey]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Price Chart - {instrumentKey}</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="time" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} domain={['auto', 'auto']} />
            <Tooltip />
            <Legend />
            <Line 
              type="monotone" 
              dataKey="price" 
              stroke="#3b82f6" 
              name="Price" 
              strokeWidth={2}
              dot={false}
            />
            {data[0]?.predicted && (
              <Line 
                type="monotone" 
                dataKey="predicted" 
                stroke="#10b981" 
                name="Predicted" 
                strokeWidth={2}
                strokeDasharray="5 5"
                dot={false}
              />
            )}
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
`;