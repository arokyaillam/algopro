const API_STREAM = `
import { signalBroadcaster } from '@/lib/services/signal-broadcaster';

export const dynamic = 'force-dynamic';

export async function GET() {
  const encoder = new TextEncoder();
  
  const stream = new ReadableStream({
    start(controller) {
      // Send initial connection message
      controller.enqueue(
        encoder.encode(\`data: \${JSON.stringify({ type: 'connected', message: 'SSE stream connected' })}\\n\\n\`)
      );

      // Subscribe to signals
      const unsubscribe = signalBroadcaster.subscribe((signal) => {
        const data = {
          type: 'signal',
          data: {
            ...signal,
            timestamp: signal.timestamp.toISOString(),
          },
        };
        
        controller.enqueue(
          encoder.encode(\`data: \${JSON.stringify(data)}\\n\\n\`)
        );
      });

      // Heartbeat to keep connection alive
      const heartbeat = setInterval(() => {
        controller.enqueue(
          encoder.encode(\`data: \${JSON.stringify({ type: 'heartbeat', timestamp: new Date().toISOString() })}\\n\\n\`)
        );
      }, 30000);

      // Cleanup on close
      return () => {
        clearInterval(heartbeat);
        unsubscribe();
      };
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      'Connection': 'keep-alive',
      'X-Accel-Buffering': 'no',
    },
  });
}
`;
