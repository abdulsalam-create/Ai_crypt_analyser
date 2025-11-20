
import React, { useState, useEffect, useCallback, useRef } from 'react';
import Sidebar from './components/Sidebar';
import MarketList from './components/MarketList';
import TradingChart from './components/TradingChart';
import SignalCard from './components/SignalCard';
import AgentLogPanel from './components/AgentLog';
import HistoryPanel from './components/HistoryPanel';
import ProfitCalculator from './components/ProfitCalculator';
import { CryptoPair, PricePoint, TradingSignal, AgentLog, HistoryItem, TradeType } from './types';
import { analyzeMarket } from './services/geminiService';
import { fetchMarketData, fetchTickerPrice } from './services/marketService';
import { Crosshair, Search } from 'lucide-react';

const WATCHLIST = [
  { symbol: 'BTCUSDT', name: 'Bitcoin' },
  { symbol: 'ETHUSDT', name: 'Ethereum' },
  { symbol: 'SOLUSDT', name: 'Solana' },
  { symbol: 'DOGEUSDT', name: 'Dogecoin' },
  { symbol: 'XRPUSDT', name: 'Ripple' },
  { symbol: 'BNBUSDT', name: 'BNB' },
  { symbol: 'ADAUSDT', name: 'Cardano' },
  { symbol: 'AVAXUSDT', name: 'Avalanche' },
  { symbol: 'DOTUSDT', name: 'Polkadot' },
  { symbol: 'LINKUSDT', name: 'Chainlink' },
  { symbol: 'MATICUSDT', name: 'Polygon' },
  { symbol: 'LTCUSDT', name: 'Litecoin' },
  { symbol: 'UNIUSDT', name: 'Uniswap' },
  { symbol: 'ATOMUSDT', name: 'Cosmos' },
  { symbol: 'NEARUSDT', name: 'Near Protocol' },
  { symbol: 'BCHUSDT', name: 'Bitcoin Cash' },
  { symbol: 'FILUSDT', name: 'Filecoin' }
];

const App: React.FC = () => {
  const [pairs, setPairs] = useState<CryptoPair[]>([]);
  const [selectedPairSymbol, setSelectedPairSymbol] = useState<string>(WATCHLIST[0].symbol);
  const [chartData, setChartData] = useState<PricePoint[]>([]);
  const [currentSignal, setCurrentSignal] = useState<TradingSignal | null>(null);
  const [userLeverage, setUserLeverage] = useState<number>(1);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [logs, setLogs] = useState<AgentLog[]>([]);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'history'>('dashboard');
  const [connectionError, setConnectionError] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');
  
  // Sniper State
  const [isSniping, setIsSniping] = useState<boolean>(false);
  const [snipeProgress, setSnipeProgress] = useState<number>(0);
  const [snipeStatus, setSnipeStatus] = useState<string>('');

  // Ref to skip fetch when we have sniper data or history restore
  const skipDataFetchRef = useRef<boolean>(false);

  // Load history from local storage on mount
  useEffect(() => {
    const savedHistory = localStorage.getItem('quantai_history');
    if (savedHistory) {
        setHistory(JSON.parse(savedHistory));
    }
  }, []);

  // Save history whenever it updates
  useEffect(() => {
    localStorage.setItem('quantai_history', JSON.stringify(history));
  }, [history]);

  const addLog = useCallback((message: string, level: AgentLog['level'] = 'info') => {
    setLogs(prev => [...prev, {
      id: Math.random().toString(),
      message,
      timestamp: new Date().toLocaleTimeString(),
      level
    }]);
  }, []);

  // 1. Initial Data Fetch for List (Tickers)
  useEffect(() => {
    const initPairs = async () => {
      let successCount = 0;
      const updatedPairs = await Promise.all(WATCHLIST.map(async (item) => {
        const ticker = await fetchTickerPrice(item.symbol);
        if (ticker.price && ticker.price > 0) successCount++;
        return {
            symbol: item.symbol,
            name: item.name,
            price: ticker.price || 0,
            change24h: ticker.change24h || 0,
            volatility: ticker.volatility || 'Medium'
        } as CryptoPair;
      }));
      setPairs(updatedPairs);

      if (successCount === 0) {
         addLog('Warning: Market tickers unavailable. Check network.', 'warning');
      }
    };
    initPairs();
    const interval = setInterval(initPairs, 30000);
    return () => clearInterval(interval);
  }, [addLog]);

  // 2. Fetch Chart Data (Standard Mode)
  useEffect(() => {
    const loadChart = async () => {
        // GUARD: If we just finished a snipe or restored history, use the data we already have/fetched manually
        if (skipDataFetchRef.current) {
            skipDataFetchRef.current = false;
            return; 
        }

        setChartData([]);
        setCurrentSignal(null);
        setUserLeverage(1);
        setConnectionError(false);
        setErrorMessage('');

        addLog(`Fetching market data for ${selectedPairSymbol}...`, 'info');
        
        try {
            const data = await fetchMarketData(selectedPairSymbol);
            if (data.length > 0) {
                setChartData(data);
                addLog(`Market data loaded. Ready.`, 'success');
            } else {
                throw new Error("No candle data received.");
            }
        } catch (error: any) {
            setConnectionError(true);
            setErrorMessage(error.message);
            addLog(`Data Fetch Error: ${error.message}`, 'error');
        }
    };
    loadChart();
  }, [selectedPairSymbol, addLog]);

  // 3. Analysis Function (Manual Trigger)
  const triggerAnalysis = useCallback(async () => {
    let analysisData = chartData;

    // If no data or error, try to fetch fresh data first
    if (connectionError || analysisData.length === 0) {
        addLog('Retrying connection...', 'warning');
        try {
            const data = await fetchMarketData(selectedPairSymbol);
            setChartData(data);
            analysisData = data; // Update local reference for immediate use
            setConnectionError(false);
        } catch (e) {
             addLog('Retry failed. Connection blocked.', 'error');
             return;
        }
    }
    
    setIsAnalyzing(true);
    setActiveTab('dashboard');
    addLog(`INITIALIZING AGENT SCAN: ${selectedPairSymbol}`, 'info');
    
    const pairObj = pairs.find(p => p.symbol === selectedPairSymbol) || {
        symbol: selectedPairSymbol, name: 'Unknown', price: 0, change24h: 0, volatility: 'Medium'
    };

    setTimeout(() => addLog('Analysing volume profiles & market structure...', 'info'), 500);
    
    setTimeout(async () => {
      try {
        const signal = await analyzeMarket(pairObj, analysisData);
        
        if (signal && signal.type !== TradeType.WAIT) {
            setCurrentSignal(signal);
            setUserLeverage(signal.leverage);
            addLog(`SIGNAL FOUND: ${signal.type} (Conf: ${signal.confidenceScore}%)`, 'success');
            setHistory(prev => [signal, ...prev]);
        } else {
            setCurrentSignal(signal); // Sets WAIT or null
            addLog('Scan Complete: No high-confidence setup found.', 'warning');
        }
      } catch (e) {
          addLog('Agent Analysis Failed.', 'error');
      }
      setIsAnalyzing(false);
    }, 1500);
  }, [addLog, pairs, connectionError, chartData, selectedPairSymbol]);

  // 4. Sniper Mode Logic (Auto Best Pick)
  const handleSnipeBest = async () => {
      setIsSniping(true);
      setIsAnalyzing(true);
      setActiveTab('dashboard');
      setSnipeProgress(5);
      setSnipeStatus('SCANNING WATCHLIST FOR VOLATILITY...');
      addLog('--- STARTING SNIPER PROTOCOL ---', 'info');

      // 1. Sort by volatility
      const sortedPairs = [...pairs].sort((a, b) => Math.abs(b.change24h) - Math.abs(a.change24h));
      const topCandidates = sortedPairs.slice(0, 3); // Take top 3
      
      setSnipeProgress(20);
      addLog(`Candidates Identified: ${topCandidates.map(p => p.symbol).join(', ')}`, 'info');

      let bestSignal: TradingSignal | null = null;
      let bestCandleData: PricePoint[] = [];

      // Loop through candidates
      for (let i = 0; i < topCandidates.length; i++) {
          const pair = topCandidates[i];
          setSnipeStatus(`ANALYZING CANDIDATE: ${pair.symbol} (${i+1}/3)`);
          addLog(`Deep Scanning ${pair.symbol}...`, 'warning');
          
          try {
              const candleData = await fetchMarketData(pair.symbol);
              if (candleData.length > 0) {
                  const signal = await analyzeMarket(pair, candleData);
                  
                  // Logic: Keep the signal with highest confidence
                  if (signal && signal.type !== TradeType.WAIT) {
                      if (!bestSignal || signal.confidenceScore > bestSignal.confidenceScore) {
                          bestSignal = signal;
                          bestCandleData = candleData;
                      }
                  }
              }
          } catch (e) {
              addLog(`Failed to fetch/analyze ${pair.symbol}`, 'error');
          }
          // Update progress: 20 + (80 / 3 * (i+1))
          setSnipeProgress(Math.floor(20 + (25 * (i + 1))));
      }

      setSnipeProgress(100);
      setSnipeStatus('FINALIZING TARGET SELECTION...');

      if (bestSignal) {
          addLog(`SNIPE SUCCESS: ACQUIRED ${bestSignal.pair}`, 'success');
          
          // CRITICAL: Set this ref to true to stop useEffect from wiping our data
          skipDataFetchRef.current = true;
          
          // Update State Bundle
          setSelectedPairSymbol(bestSignal.pair);
          setChartData(bestCandleData);
          setCurrentSignal(bestSignal);
          setUserLeverage(bestSignal!.leverage);
          setHistory(prev => [bestSignal!, ...prev]);
      } else {
          addLog('Snipe Complete: No alpha detected in current volatility.', 'warning');
          setSnipeStatus('NO VALID TARGETS FOUND');
      }
      
      // Small delay to let user see 100%
      setTimeout(() => {
        setIsSniping(false);
        setIsAnalyzing(false);
        setSnipeProgress(0);
      }, 1500);
  };

  // 5. Handle History Item Click
  const handleHistorySelect = async (item: HistoryItem) => {
      addLog(`Restoring historical analysis: ${item.pair}`, 'info');
      setActiveTab('dashboard');
      
      // Block default useEffect fetch/reset logic
      skipDataFetchRef.current = true;
      
      // Visually select the pair
      setSelectedPairSymbol(item.pair);
      
      // Restore State
      setCurrentSignal(item);
      setUserLeverage(item.leverage);

      // Fetch Chart context manually (best effort)
      try {
          setChartData([]); // Clear old chart briefly
          const data = await fetchMarketData(item.pair);
          setChartData(data);
          addLog('Historical chart context loaded.', 'success');
      } catch (e: any) {
          addLog('Could not load chart for historical signal.', 'warning');
          setConnectionError(true);
          setErrorMessage(e.message);
      }
  };

  const getSelectedPairObj = () => pairs.find(p => p.symbol === selectedPairSymbol) || {
    symbol: selectedPairSymbol, name: 'Loading...', price: 0, change24h: 0, volatility: 'Medium'
  };

  return (
    <div className="flex h-screen w-full bg-slate-950 text-white overflow-hidden font-sans relative">
      
      {/* SNIPER OVERLAY */}
      {isSniping && (
        <div className="absolute inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex flex-col items-center justify-center p-8 animate-in fade-in duration-300">
            <div className="w-full max-w-md space-y-8">
            <div className="text-center space-y-4">
                <div className="relative mx-auto w-16 h-16">
                    <div className="absolute inset-0 bg-red-500/20 rounded-full animate-ping"></div>
                    <Crosshair size={64} className="relative text-red-500 animate-spin-slow" />
                </div>
                <h2 className="text-3xl font-black tracking-tighter text-white">
                <span className="text-red-500">QUANT</span> SNIPER MODE
                </h2>
                <p className="text-slate-400 font-mono text-sm animate-pulse uppercase tracking-widest">
                {snipeStatus}
                </p>
            </div>
            
            {/* Progress Bar */}
            <div className="space-y-2">
                <div className="flex justify-between text-xs font-mono text-red-400">
                    <span>SYSTEM PROGRESS</span>
                    <span>{snipeProgress}%</span>
                </div>
                <div className="relative w-full h-3 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                    <div 
                    className="absolute top-0 left-0 h-full bg-gradient-to-r from-red-900 via-red-500 to-red-400 shadow-[0_0_15px_rgba(239,68,68,0.5)] transition-all duration-500 ease-out"
                    style={{ width: `${snipeProgress}%` }}
                    ></div>
                </div>
            </div>
            
            <div className="grid grid-cols-3 gap-2 opacity-50">
                {[1,2,3].map(i => (
                    <div key={i} className="h-1 bg-slate-800 rounded animate-pulse" style={{animationDelay: `${i * 0.2}s`}}></div>
                ))}
            </div>
            </div>
        </div>
      )}

      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />
      
      <MarketList 
        pairs={pairs} 
        selectedPair={selectedPairSymbol} 
        onSelect={setSelectedPairSymbol} 
      />
      
      <main className="flex-grow flex flex-col min-w-0 relative">
        {/* Header */}
        <header className="h-16 border-b border-slate-800 flex items-center px-6 justify-between bg-slate-900/50 backdrop-blur shrink-0">
          <div>
            <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent">
              QUANT AI <span className="text-white font-light opacity-50">| PRO TERMINAL</span>
            </h1>
            <p className="text-xs text-slate-500">Global Multi-Feed (Binance • Coinbase • CoinGecko)</p>
          </div>
          <div className="flex items-center gap-4">
             {/* Snipe Button */}
             <button 
              onClick={handleSnipeBest}
              disabled={isAnalyzing || isSniping}
              className="hidden md:flex px-4 py-2 bg-red-900/20 hover:bg-red-900/40 text-red-400 border border-red-500/30 rounded-lg text-sm font-bold transition-colors items-center gap-2 disabled:opacity-50 shadow-[0_0_10px_rgba(220,38,38,0.1)]"
            >
              <Crosshair size={16} />
              {isSniping ? 'ENGAGED...' : 'AUTO-SNIPE BEST'}
            </button>

            <div className={`flex items-center gap-2 px-3 py-1 rounded-full border ${connectionError ? 'bg-red-900/20 border-red-500/30' : 'bg-green-900/20 border-green-500/30'}`}>
               <div className={`w-2 h-2 rounded-full animate-pulse ${connectionError ? 'bg-red-500' : 'bg-green-500'}`}></div>
               <span className={`text-xs font-mono ${connectionError ? 'text-red-400' : 'text-green-400'}`}>
                   {connectionError ? 'NET ERROR' : 'NET ACTIVE'}
               </span>
            </div>
            <button 
              onClick={triggerAnalysis}
              className={`px-6 py-2 rounded-lg text-sm font-bold transition-colors shadow-lg border flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed ${connectionError ? 'bg-orange-600 hover:bg-orange-500 border-orange-400/20' : 'bg-blue-600 hover:bg-blue-500 border-blue-400/20 shadow-blue-500/20'}`}
              disabled={isAnalyzing}
            >
              {isAnalyzing ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                    SCANNING...
                  </>
              ) : connectionError ? 'RETRY CONNECT' : 'SCAN NOW'}
            </button>
          </div>
        </header>

        {/* Dashboard */}
        <div className="p-6 grid grid-cols-12 gap-6 h-full overflow-y-auto pb-20">
          
          {/* Left Column */}
          <div className="col-span-12 lg:col-span-8 flex flex-col gap-6 min-h-[600px]">
             <div className="flex-grow h-[60%]">
               <TradingChart 
                 data={chartData} 
                 pairName={getSelectedPairObj().name} 
                 signal={currentSignal}
                 hasError={connectionError}
                 errorMessage={errorMessage}
               />
             </div>
             <div className="h-[40%] min-h-[200px]">
                {activeTab === 'dashboard' ? (
                    <AgentLogPanel logs={logs} />
                ) : (
                    <HistoryPanel history={history} onSelect={handleHistorySelect} />
                )}
             </div>
          </div>

          {/* Right Column */}
          <div className="col-span-12 lg:col-span-4 flex flex-col gap-6 h-full">
            <div className="flex-grow-0">
              <SignalCard 
                signal={currentSignal} 
                loading={isAnalyzing && !isSniping} // Don't show skeleton if overlay is up
                userLeverage={userLeverage}
                onLeverageChange={setUserLeverage}
              />
            </div>
            
            <div className="flex-grow-0">
              <ProfitCalculator 
                signal={currentSignal} 
                userLeverage={userLeverage}
              />
            </div>
            
            <div className="mt-auto text-center">
                <p className="text-slate-600 text-[10px]">
                    QuantAI v2.4 • Gemini 3 Pro • Global Access
                </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
