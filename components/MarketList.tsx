import React from 'react';
import { CryptoPair } from '../types';
import { Search, Zap } from 'lucide-react';

interface MarketListProps {
  pairs: CryptoPair[];
  selectedPair: string;
  onSelect: (symbol: string) => void;
}

const MarketList: React.FC<MarketListProps> = ({ pairs, selectedPair, onSelect }) => {
  return (
    <div className="h-full flex flex-col bg-slate-900/30 border-r border-slate-800 w-64 shrink-0">
      <div className="p-4 border-b border-slate-800">
        <h2 className="text-white font-bold text-lg tracking-tight mb-4 flex items-center gap-2">
          <Zap className="text-yellow-500 w-4 h-4" /> MARKETS
        </h2>
        <div className="relative">
          <Search className="absolute left-3 top-2.5 text-slate-500" size={16} />
          <input 
            type="text" 
            placeholder="Search asset..." 
            className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 pl-10 pr-4 text-sm text-slate-300 focus:outline-none focus:border-blue-500 transition-colors"
          />
        </div>
      </div>
      
      <div className="flex-grow overflow-y-auto">
        {pairs.map((pair) => (
          <div 
            key={pair.symbol}
            onClick={() => onSelect(pair.symbol)}
            className={`p-4 border-b border-slate-800/50 cursor-pointer hover:bg-slate-800/30 transition-colors ${selectedPair === pair.symbol ? 'bg-blue-900/20 border-l-2 border-l-blue-500' : 'border-l-2 border-l-transparent'}`}
          >
            <div className="flex justify-between items-center mb-1">
              <span className="text-white font-bold text-sm">{pair.symbol.replace('USDT', '')}</span>
              <span className={`text-xs font-mono ${pair.change24h >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                {pair.change24h > 0 ? '+' : ''}{pair.change24h.toFixed(2)}%
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400 text-xs">{pair.name}</span>
              <span className="text-slate-200 text-xs font-mono">${pair.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 8 })}</span>
            </div>
            <div className="mt-2 w-full bg-slate-800 h-0.5 rounded-full overflow-hidden">
               <div 
                className={`h-full rounded-full ${pair.volatility === 'High' ? 'bg-purple-500' : 'bg-blue-500'}`} 
                style={{width: pair.volatility === 'High' ? '90%' : '50%'}}
               ></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MarketList;