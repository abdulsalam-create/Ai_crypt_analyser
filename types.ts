
export enum TradeType {
  LONG = 'LONG',
  SHORT = 'SHORT',
  WAIT = 'WAIT'
}

export enum OrderType {
  MARKET = 'MARKET',
  LIMIT = 'LIMIT',
  STOP_LIMIT = 'STOP_LIMIT'
}

export interface PricePoint {
  time: string;
  price: number;
  volume: number;
  high?: number;
  low?: number;
  open?: number;
}

export interface CryptoPair {
  symbol: string; // e.g. BTCUSDT
  name: string;
  price: number;
  change24h: number;
  volatility: string;
}

export interface TradingSignal {
  id: string;
  pair: string;
  type: TradeType;
  orderType: OrderType;
  entryPrice: number;
  stopLoss: number;
  takeProfit: number;
  breakEvenPrice: number; // The price at which to move SL to Entry
  leverage: number; 
  confidenceScore: number; // 0-100
  strategyName: string;
  reasoning: string[];
  backtestResult: string;
  estimatedDuration: string;
  timestamp: number;
  winRate?: string;
  RRRatio?: string; // Risk to Reward Ratio
}

export interface HistoryItem extends TradingSignal {
  outcome?: 'WIN' | 'LOSS' | 'PENDING';
  finalPnl?: number;
}

export interface AgentLog {
  id: string;
  message: string;
  timestamp: string;
  level: 'info' | 'success' | 'warning' | 'error';
}
