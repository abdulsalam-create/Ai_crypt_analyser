
import React from 'react';
import { TradingSignal, TradeType, OrderType } from '../types';
import { TrendingUp, TrendingDown, Target, ShieldAlert, Zap, Activity, History, Layers, Timer, Sliders, ShieldCheck, Award, Scale, FileCheck } from 'lucide-react';

interface SignalCardProps {
  signal: TradingSignal | null;
  loading: boolean;
  userLeverage: number;
  onLeverageChange: (value: number) => void;
}

const SignalCard: React.FC<SignalCardProps> = ({ signal, loading, userLeverage, onLeverageChange }) => {
  if (loading) {
    return (
      <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6 h-full flex flex-col items-center justify-center relative overflow-hidden min-h-[300px]">
        <div className="scanner-line"></div>
        <Activity className="w-12 h-12 text-blue-500 animate-pulse mb-4" />
        <h3 className="text-blue-400 font-mono text-lg animate-pulse text-center">RUNNING ALPHA MATRIX...</h3>
        <p className="text-slate-500 text-sm mt-2 text-center">Scanning 750 Candles • Historical Backtesting</p>
      </div>
    );
  }

  if (!signal || signal.type === TradeType.WAIT) {
    return (
      <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6 h-full flex flex-col items-center justify-center min-h-[300px]">
        <div className="bg-slate-800 rounded-full p-4 mb-4 opacity-50">
          <Zap className="w-8 h-8 text-slate-400" />
        </div>
        <h3 className="text-slate-300 font-bold text-xl">AWAITING SIGNAL</h3>
        <p className="text-slate-500 text-center mt-2 max-w-xs text-sm">
            Select a pair and click "SCAN NOW" or use "SNIPE BEST" to detect the highest probability setup (SMC, Elliott, or Algo).
        </p>
      </div>
    );
  }

  const isLong = signal.type === TradeType.LONG;
  const cardColor = isLong ? 'border-green-500/30 bg-gradient-to-b from-green-950/20 to-slate-950' : 'border-red-500/30 bg-gradient-to-b from-red-950/20 to-slate-950';
  
  // Dynamic Strategy Styling
  const nameUpper = signal.strategyName.toUpperCase();
  const isICT = nameUpper.includes('ICT') || nameUpper.includes('FVG') || nameUpper.includes('BLOCK');
  const isElliott = nameUpper.includes('ELLIOTT') || nameUpper.includes('WAVE');
  const isAlgo = nameUpper.includes('VWAP') || nameUpper.includes('DIVERGENCE') || nameUpper.includes('SQUEEZE');

  let strategyStyle = 'border-slate-800 text-slate-400';
  let strategyIcon = <Layers size={12} className="text-slate-400"/>;

  if (isICT) {
      strategyStyle = 'border-indigo-500/40 shadow-[0_0_10px_rgba(99,102,241,0.1)] text-indigo-100';
      strategyIcon = <Layers size={12} className="text-indigo-400"/>;
  } else if (isElliott) {
      strategyStyle = 'border-orange-500/40 shadow-[0_0_10px_rgba(249,115,22,0.1)] text-orange-100';
      strategyIcon = <Activity size={12} className="text-orange-400"/>;
  } else if (isAlgo) {
      strategyStyle = 'border-cyan-500/40 shadow-[0_0_10px_rgba(6,182,212,0.1)] text-cyan-100';
      strategyIcon = <Zap size={12} className="text-cyan-400"/>;
  }

  return (
    <div className={`relative border rounded-xl p-6 h-full flex flex-col ${cardColor} backdrop-blur-sm shadow-2xl animate-in fade-in slide-in-from-bottom-4 duration-500`}>
      
      {/* Header */}
      <div className="flex justify-between items-start mb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className={`text-xs font-bold px-2 py-0.5 rounded border ${isLong ? 'border-green-500/50 bg-green-500/20 text-green-400' : 'border-red-500/50 bg-red-500/20 text-red-400'}`}>
              {signal.type}
            </span>
            <span className="text-slate-300 text-xs font-bold uppercase bg-slate-800 px-2 py-0.5 rounded border border-slate-700">{signal.orderType}</span>
          </div>
          <h2 className="text-3xl font-black text-white mt-2 flex items-center gap-2 tracking-tighter">
            {signal.pair}
            {isLong ? <TrendingUp className="w-6 h-6 text-green-500" /> : <TrendingDown className="w-6 h-6 text-red-500" />}
          </h2>
        </div>
        <div className="text-right">
          <div className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">AI Confidence</div>
          <div className="text-4xl font-black text-white tracking-tighter flex items-center justify-end gap-1 shadow-blue-500/50 drop-shadow-lg">
            {signal.confidenceScore}%
          </div>
        </div>
      </div>

      {/* Leverage Slider */}
      <div className="mb-4 bg-slate-900/50 p-3 rounded-lg border border-slate-800">
        <div className="flex justify-between items-center mb-2">
            <div className="flex items-center gap-2">
                <Sliders size={14} className="text-yellow-500"/>
                <span className="text-xs text-slate-300 font-bold uppercase">Leverage</span>
            </div>
            <span className="text-yellow-400 font-mono font-bold text-sm">{userLeverage}x</span>
        </div>
        <input 
            type="range" 
            min="1" 
            max={signal.leverage} 
            value={userLeverage} 
            onChange={(e) => onLeverageChange(Number(e.target.value))}
            className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer range-slider accent-yellow-500"
        />
      </div>

      {/* Strategy, Duration & Backtest */}
      <div className="grid grid-cols-1 gap-2 mb-4">
        {/* Strategy Name - Full Width */}
        <div className={`bg-slate-950/40 border p-2 px-3 rounded-lg ${strategyStyle}`}>
            <div className="flex items-center gap-2 mb-1">
                {strategyIcon}
                <p className="text-slate-400 text-[10px] uppercase tracking-widest">
                   DETECTED SETUP
                </p>
            </div>
            <p className={`font-bold font-mono text-xs break-words ${isICT ? 'text-indigo-100' : isElliott ? 'text-orange-100' : isAlgo ? 'text-cyan-100' : 'text-white'}`}>
                {signal.strategyName}
            </p>
        </div>

        <div className="grid grid-cols-3 gap-2">
             <div className="bg-slate-950/40 border border-slate-800 p-2 rounded-lg">
                <div className="flex items-center gap-2 mb-1">
                    <Timer size={12} className="text-orange-400"/>
                    <p className="text-slate-400 text-[9px] uppercase tracking-widest">Duration</p>
                </div>
                <p className="text-orange-200 font-semibold font-mono text-[10px] truncate">
                {signal.estimatedDuration}
                </p>
            </div>
             <div className="bg-slate-950/40 border border-slate-800 p-2 rounded-lg">
                <div className="flex items-center gap-2 mb-1">
                    <Award size={12} className="text-yellow-400"/>
                    <p className="text-slate-400 text-[9px] uppercase tracking-widest">Win Rate</p>
                </div>
                <p className="text-yellow-200 font-semibold font-mono text-[10px] truncate">
                {signal.winRate || 'High Prob'}
                </p>
            </div>
            <div className="bg-slate-950/40 border border-slate-800 p-2 rounded-lg">
                <div className="flex items-center gap-2 mb-1">
                    <Scale size={12} className="text-pink-400"/>
                    <p className="text-slate-400 text-[9px] uppercase tracking-widest">R:R Ratio</p>
                </div>
                <p className="text-pink-200 font-semibold font-mono text-[10px] truncate">
                {signal.RRRatio || '1:3+'}
                </p>
            </div>
        </div>
      </div>

      {/* Entry / TP / SL / BE Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-6">
        <div className="bg-slate-950/80 p-3 rounded-lg border border-slate-700/50">
          <div className="text-slate-400 text-[10px] uppercase mb-1 font-bold">Entry</div>
          <div className="text-white font-mono font-bold text-sm sm:text-base">${signal.entryPrice}</div>
        </div>
        <div className="bg-green-950/30 p-3 rounded-lg border border-green-800/30 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-1 opacity-20"><Target size={16} /></div>
          <div className="text-green-500 text-[10px] uppercase mb-1 font-bold">Target</div>
          <div className="text-green-400 font-mono font-bold text-sm sm:text-base">${signal.takeProfit}</div>
        </div>
        <div className="bg-red-950/30 p-3 rounded-lg border border-red-800/30 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-1 opacity-20"><ShieldAlert size={16} /></div>
          <div className="text-red-500 text-[10px] uppercase mb-1 font-bold">Stop Loss</div>
          <div className="text-red-400 font-mono font-bold text-sm sm:text-base">${signal.stopLoss}</div>
        </div>
         <div className="bg-cyan-950/30 p-3 rounded-lg border border-cyan-800/30 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-1 opacity-20"><ShieldCheck size={16} /></div>
          <div className="text-cyan-500 text-[10px] uppercase mb-1 font-bold">Move SL @</div>
          <div className="text-cyan-400 font-mono font-bold text-sm sm:text-base">${signal.breakEvenPrice}</div>
          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block bg-black text-xs text-cyan-300 p-2 rounded whitespace-nowrap border border-cyan-900 z-50">
             Trigger Price to Risk-Free
          </div>
        </div>
      </div>

      {/* Backtest Result Section */}
      <div className="mb-4 bg-blue-950/20 border border-blue-800/30 rounded-lg p-3 flex items-start gap-3">
        <div className="bg-blue-900/40 p-2 rounded-full mt-0.5">
            <FileCheck size={14} className="text-blue-400" />
        </div>
        <div>
            <p className="text-[10px] text-blue-300 font-bold uppercase tracking-wider mb-1">Deep Backtest Verified</p>
            <p className="text-xs text-slate-300 leading-relaxed italic">
                "{signal.backtestResult}"
            </p>
        </div>
      </div>

      {/* Reasoning */}
      <div className="mt-auto pt-4 border-t border-slate-800/50">
        <h4 className="text-slate-300 text-xs font-bold mb-2 flex items-center gap-2 uppercase tracking-wider">
          <Activity size={12} className="text-blue-400"/> Alpha Logic
        </h4>
        <ul className="space-y-2">
          {signal.reasoning.map((reason, idx) => (
            <li key={idx} className="text-xs text-slate-400 flex items-start gap-2">
              <span className="text-blue-500 font-bold">›</span>
              {reason}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default SignalCard;
