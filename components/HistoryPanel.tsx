
import React from 'react';
import { HistoryItem, TradeType } from '../types';
import { History, TrendingUp, TrendingDown, Clock, ArrowRight, Eye } from 'lucide-react';

interface HistoryPanelProps {
  history: HistoryItem[];
  onSelect: (item: HistoryItem) => void;
}

const HistoryPanel: React.FC<HistoryPanelProps> = ({ history, onSelect }) => {
  return (
    <div className="bg-black border border-slate-800 rounded-xl p-4 h-full flex flex-col font-mono text-sm shadow-inner shadow-black/50">
      <div className="flex items-center gap-2 mb-3 border-b border-slate-800 pb-2">
        <History size={16} className="text-slate-400" />
        <span className="text-slate-400 font-bold uppercase text-xs tracking-wider">Signal History</span>
        <span className="ml-auto text-xs text-slate-600">{history.length} Records</span>
      </div>
      
      <div className="flex-grow overflow-y-auto space-y-2 pr-2 max-h-[300px]">
        {history.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-slate-600">
                <Clock size={24} className="mb-2 opacity-50" />
                <p className="text-xs">No signals recorded yet.</p>
            </div>
        ) : (
            history.slice().reverse().map((item) => (
            <div 
                key={item.id} 
                onClick={() => onSelect(item)}
                className="group bg-slate-900/50 p-3 rounded border border-slate-800 flex flex-col gap-2 cursor-pointer hover:bg-slate-800 transition-all duration-200 active:scale-98 relative overflow-hidden"
            >
                <div className="absolute right-2 top-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Eye size={14} className="text-blue-400" />
                </div>
                
                <div className="flex justify-between items-center">
                    <span className="font-bold text-slate-200">{item.pair}</span>
                    <span className="text-[10px] text-slate-500">{new Date(item.timestamp).toLocaleTimeString()}</span>
                </div>
                <div className="flex items-center justify-between">
                    <span className={`text-xs font-bold px-2 py-0.5 rounded flex items-center gap-1 ${item.type === TradeType.LONG ? 'bg-green-900/30 text-green-400' : 'bg-red-900/30 text-red-400'}`}>
                         {item.type === TradeType.LONG ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
                         {item.type}
                    </span>
                    <div className="flex items-center gap-2 text-xs">
                        <span className="text-slate-400">Entry: {item.entryPrice}</span>
                        <ArrowRight size={10} className="text-slate-600"/>
                        <span className="text-slate-400">TP: {item.takeProfit}</span>
                    </div>
                </div>
                <div className="text-[10px] text-slate-500 truncate border-t border-slate-800/50 pt-1 mt-1 flex justify-between">
                    <span>Strategy: {item.strategyName}</span>
                    <span className="text-slate-600 font-bold">Win Rate: {item.winRate || 'N/A'}</span>
                </div>
            </div>
            ))
        )}
      </div>
    </div>
  );
};

export default HistoryPanel;
