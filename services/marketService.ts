
import { PricePoint, CryptoPair } from '../types';

// --- CONFIGURATION ---

// Binance Nodes (Preferred for global)
const BINANCE_NODES = [
  'https://data-api.binance.vision/api/v3', 
  'https://api.binance.com/api/v3',
  'https://api-gcp.binance.com/api/v3'
];

// Coinbase (Fallback for US/Restricted zones)
const COINBASE_API = 'https://api.exchange.coinbase.com';

// CoinGecko (Global Public Data - excellent fallback)
const COINGECKO_API = 'https://api.coingecko.com/api/v3';

// Proxies (Last resort for restricted regions/CORS)
const PROXIES = [
  'https://corsproxy.io/?',
  'https://api.allorigins.win/raw?url=',
];

const COINGECKO_IDS: {[key: string]: string} = {
  'BTCUSDT': 'bitcoin',
  'ETHUSDT': 'ethereum',
  'SOLUSDT': 'solana',
  'DOGEUSDT': 'dogecoin',
  'XRPUSDT': 'ripple',
  'BNBUSDT': 'binancecoin',
  'ADAUSDT': 'cardano',
  'AVAXUSDT': 'avalanche-2',
  'DOTUSDT': 'polkadot',
  'LINKUSDT': 'chainlink',
  'MATICUSDT': 'matic-network',
  'LTCUSDT': 'litecoin',
  'UNIUSDT': 'uniswap',
  'ATOMUSDT': 'cosmos',
  'NEARUSDT': 'near',
  'BCHUSDT': 'bitcoin-cash',
  'FILUSDT': 'filecoin'
};

// --- HELPERS ---

// Helper to map Binance symbols (BTCUSDT) to Coinbase symbols (BTC-USD)
const toCoinbaseSymbol = (symbol: string) => {
  const base = symbol.replace('USDT', '');
  return `${base}-USD`;
};

const cleanBinanceSymbol = (symbol: string) => symbol.replace('-PERP', '');

// Helper to fetch via proxy list
const fetchViaProxy = async (targetUrl: string): Promise<any> => {
  for (const proxyBase of PROXIES) {
    try {
      // Construct URL based on proxy format
      const url = proxyBase.endsWith('=') 
        ? `${proxyBase}${encodeURIComponent(targetUrl)}` 
        : `${proxyBase}${targetUrl}`;

      const response = await fetch(url);
      if (response.ok) {
        return await response.json();
      }
    } catch (e) {
      console.warn(`Proxy ${proxyBase} failed:`, e);
      continue;
    }
  }
  throw new Error("All proxies failed");
};

// --- FETCH FUNCTIONS ---

const fetchBinanceCandles = async (symbol: string): Promise<PricePoint[]> => {
  const cleanSymbol = cleanBinanceSymbol(symbol);
  
  // Try direct nodes first
  for (const node of BINANCE_NODES) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000); // Increased timeout for larger payload
      
      // INCREASED LIMIT TO 1000 for maximum backtesting depth
      const response = await fetch(`${node}/klines?symbol=${cleanSymbol}&interval=15m&limit=1000`, {
        signal: controller.signal
      });
      clearTimeout(timeoutId);

      if (response.ok) {
        const data = await response.json();
        return mapBinanceData(data);
      }
    } catch (e) { continue; }
  }
  
  throw new Error("Binance direct nodes unreachable");
};

const fetchCoinbaseCandles = async (symbol: string): Promise<PricePoint[]> => {
  const cbSymbol = toCoinbaseSymbol(symbol);
  try {
    // Coinbase granularity 900 = 15 minutes
    const response = await fetch(`${COINBASE_API}/products/${cbSymbol}/candles?granularity=900`);
    
    if (!response.ok) throw new Error(`Coinbase Status: ${response.status}`);
    
    const data = await response.json();
    
    // Increase slice to 1000 to match Binance depth
    return data.reverse().slice(-1000).map((d: any) => ({
      time: new Date(d[0] * 1000).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}),
      low: d[1],
      high: d[2],
      open: d[3],
      price: d[4], // Close
      volume: d[5]
    }));
  } catch (e: any) {
    throw new Error(`Coinbase Error: ${e.message}`);
  }
};

const fetchCoinGeckoCandles = async (symbol: string): Promise<PricePoint[]> => {
  const id = COINGECKO_IDS[symbol];
  if (!id) throw new Error("Symbol not supported on CoinGecko");

  try {
    // days=14 to ensure we get enough 15m data points (approx 1300 points)
    const response = await fetch(`${COINGECKO_API}/coins/${id}/ohlc?vs_currency=usd&days=14`);
    if (!response.ok) throw new Error("CoinGecko API Limit");
    
    const data = await response.json();
    
    return data.map((d: any) => ({
      time: new Date(d[0]).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}),
      open: d[1],
      high: d[2],
      low: d[3],
      price: d[4],
      volume: 0 
    })).slice(-1000); // Last 1000 points for consistency
  } catch (e: any) {
    throw new Error(e.message);
  }
}

const mapBinanceData = (data: any[]): PricePoint[] => {
  return data.map((d: any) => ({
    time: new Date(d[0]).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}),
    open: parseFloat(d[1]),
    high: parseFloat(d[2]),
    low: parseFloat(d[3]),
    price: parseFloat(d[4]), // Close
    volume: parseFloat(d[5]),
  }));
};

// --- EXPORTED SERVICES ---

export const fetchMarketData = async (symbol: string): Promise<PricePoint[]> => {
  const errors: string[] = [];

  // 1. Try Binance Direct
  try {
    return await fetchBinanceCandles(symbol);
  } catch (e: any) {
    errors.push(`Binance: ${e.message}`);
  }

  // 2. Try Coinbase Direct
  try {
    return await fetchCoinbaseCandles(symbol);
  } catch (e: any) {
    errors.push(`Coinbase: ${e.message}`);
  }

  // 3. Try CoinGecko (Robust fallback)
  try {
    return await fetchCoinGeckoCandles(symbol);
  } catch (e: any) {
    errors.push(`CoinGecko: ${e.message}`);
  }

  // 4. Try Binance via Proxy
  try {
    // Increased limit in proxy call to 1000
    const targetUrl = `https://api.binance.com/api/v3/klines?symbol=${cleanBinanceSymbol(symbol)}&interval=15m&limit=1000`;
    const data = await fetchViaProxy(targetUrl);
    if (Array.isArray(data) && data.length > 0) {
      return mapBinanceData(data);
    }
  } catch (e: any) {
    errors.push(`Proxy: ${e.message}`);
  }

  throw new Error(`All Feeds Failed. Try VPN or Refresh.`);
};

export const fetchTickerPrice = async (symbol: string): Promise<Partial<CryptoPair>> => {
  // 1. Binance
  try {
    const node = BINANCE_NODES[0];
    const res = await fetch(`${node}/ticker/24hr?symbol=${cleanBinanceSymbol(symbol)}`);
    if(res.ok) {
      const data = await res.json();
      const change = parseFloat(data.priceChangePercent);
      return {
        price: parseFloat(data.lastPrice),
        change24h: change,
        volatility: Math.abs(change) > 5 ? 'High' : 'Medium'
      };
    }
  } catch (e) {}

  // 2. Coinbase
  try {
    const cbSymbol = toCoinbaseSymbol(symbol);
    const res = await fetch(`${COINBASE_API}/products/${cbSymbol}/stats`);
    const priceRes = await fetch(`${COINBASE_API}/products/${cbSymbol}/ticker`);
    if(res.ok && priceRes.ok) {
      const stats = await res.json();
      const ticker = await priceRes.json();
      const open = parseFloat(stats.open);
      const last = parseFloat(ticker.price);
      const change = ((last - open) / open) * 100;
      return { price: last, change24h: change, volatility: Math.abs(change) > 5 ? 'High' : 'Medium' };
    }
  } catch (e) {}

  // 3. CoinGecko (Simple Price)
  try {
    const id = COINGECKO_IDS[symbol];
    if(id) {
      const res = await fetch(`${COINGECKO_API}/simple/price?ids=${id}&vs_currencies=usd&include_24hr_change=true`);
      if(res.ok) {
        const data = await res.json();
        const coin = data[id];
        return {
          price: coin.usd,
          change24h: coin.usd_24h_change,
          volatility: Math.abs(coin.usd_24h_change) > 5 ? 'High' : 'Medium'
        };
      }
    }
  } catch (e) {}

  return { price: 0, change24h: 0, volatility: 'Medium' };
};
