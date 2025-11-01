const SIGNAL_BROADCASTER = `
import type { TradingSignal } from '../types';

class SignalBroadcaster {
  private subscribers: Set<(signal: TradingSignal) => void> = new Set();

  subscribe(callback: (signal: TradingSignal) => void) {
    this.subscribers.add(callback);
    return () => this.subscribers.delete(callback);
  }

  broadcast(signal: TradingSignal) {
    this.subscribers.forEach(callback => {
      try {
        callback(signal);
      } catch (error) {
        console.error('Error broadcasting signal:', error);
      }
    });
  }

  getSubscriberCount(): number {
    return this.subscribers.size;
  }
}

export const signalBroadcaster = new SignalBroadcaster();
`;