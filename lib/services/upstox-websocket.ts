const UPSTOX_WS = `
import WebSocket from 'ws';
import protobuf from 'protobufjs';
import axios from 'axios';
import path from 'path';
import type { UpstoxFeedData } from '../types';

export class UpstoxWebSocketService {
  private ws: WebSocket | null = null;
  private protobufRoot: protobuf.Root | null = null;
  private isConnected = false;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private onTickCallback: ((instrumentKey: string, data: any, timestamp: string) => void) | null = null;

  constructor() {
    this.initProtobuf();
  }

  private async initProtobuf() {
    try {
      const protoPath = path.join(process.cwd(), 'public', 'proto', 'MarketDataFeedV3.proto');
      this.protobufRoot = await protobuf.load(protoPath);
      console.log('✅ Protobuf initialized');
    } catch (error) {
      console.error('❌ Protobuf initialization failed:', error);
    }
  }

  private async getAuthUrl(): Promise<string> {
    const response = await axios.get(
      process.env.UPSTOX_API_URL!,
      {
        headers: {
          'Accept': 'application/json',
          'Authorization': \`Bearer \${process.env.UPSTOX_ACCESS_TOKEN}\`,
        },
      }
    );
    return response.data.data.authorizedRedirectUri;
  }

  private decodeProtobuf(buffer: Buffer): any {
    if (!this.protobufRoot) {
      console.warn('Protobuf not initialized');
      return null;
    }

    const FeedResponse = this.protobufRoot.lookupType(
      'com.upstox.marketdatafeederv3udapi.rpc.proto.FeedResponse'
    );
    return FeedResponse.decode(buffer);
  }

  async connect(instruments: string[], mode: string = 'full') {
    try {
      const wsUrl = await this.getAuthUrl();
      
      this.ws = new WebSocket(wsUrl, {
        followRedirects: true,
      });

      this.ws.on('open', () => {
        console.log('✅ WebSocket connected');
        this.isConnected = true;
        this.reconnectAttempts = 0;

        // Subscribe after 1 second
        setTimeout(() => {
          this.subscribe(instruments, mode);
        }, 1000);
      });

      this.ws.on('message', (data: Buffer) => {
        try {
          const decoded = this.decodeProtobuf(data);
          const feedData = decoded as UpstoxFeedData;

          if (feedData.feeds && this.onTickCallback) {
            for (const [instrumentKey, feed] of Object.entries(feedData.feeds)) {
              this.onTickCallback(instrumentKey, feed, feedData.currentTs || new Date().toISOString());
            }
          }
        } catch (error) {
          console.error('Error processing message:', error);
        }
      });

      this.ws.on('close', () => {
        console.log('❌ WebSocket disconnected');
        this.isConnected = false;
        this.attemptReconnect(instruments, mode);
      });

      this.ws.on('error', (error) => {
        console.error('WebSocket error:', error);
      });

    } catch (error) {
      console.error('Connection error:', error);
      this.attemptReconnect(instruments, mode);
    }
  }

  private attemptReconnect(instruments: string[], mode: string) {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      const delay = Math.min(1000 * Math.pow(2, this.reconnectAttempts), 30000);
      
      console.log(\`🔄 Reconnecting in \${delay}ms (attempt \${this.reconnectAttempts})\`);
      
      setTimeout(() => {
        this.connect(instruments, mode);
      }, delay);
    }
  }

  subscribe(instruments: string[], mode: string = 'full') {
    if (!this.ws || !this.isConnected) {
      console.warn('Cannot subscribe: WebSocket not connected');
      return;
    }

    const data = {
      guid: 'trading-system',
      method: 'sub',
      data: {
        mode,
        instrumentKeys: instruments,
      },
    };

    this.ws.send(JSON.stringify(data));
    console.log(\`📡 Subscribed to \${instruments.length} instruments in \${mode} mode\`);
  }

  onTick(callback: (instrumentKey: string, data: any, timestamp: string) => void) {
    this.onTickCallback = callback;
  }

  disconnect() {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
      this.isConnected = false;
    }
  }

  getConnectionStatus() {
    return this.isConnected;
  }
}

// Singleton instance
export const upstoxWS = new UpstoxWebSocketService();
`;