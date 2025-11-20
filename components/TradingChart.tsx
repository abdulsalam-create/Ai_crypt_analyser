
import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { PricePoint, TradingSignal } from '../types';
import { WifiOff, RefreshCw, Globe } from 'lucide-react';

interface TradingChartProps {
  data: PricePoint[];
  pairName: string;
  signal: TradingSignal | null;
  hasError?: boolean;
  errorMessage?: string;
}

const TradingChart: React.FC<TradingChartProps> = ({ data, pairName, signal, hasError, errorMessage }) => {
  const isPositive = data.length > 1 && data[data.length - 1].price >= data[0].price;
  const chartColor = isPositive ? '#10b981' : '#ef4444'; // emerald-500 or red-500

  if (hasError) {
    return (
      <div className="w-full h-full bg-slate-900/50 border border-red-900/50 rounded-xl p-4 flex flex-col items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 bg-red-950/10 animate-pulse z-0"></div>
        <div className="z-10 bg-black/80 p-8 rounded-2xl border border-red-800/50 backdrop-blur-md flex flex-col items-center text-center max-w-lg">
          <WifiOff className="w-16 h-16 text-red-500 mb-4" />
          <h3 className="text-red-400 font-bold text-xl mb-2">DATA FEED ERROR</h3>
          <p className="text-slate-300 text-sm mb-4 font-mono bg-red-950/30 p-2 rounded border border-red-900/30">
            {errorMessage || "Connection timed out"}
          </p>
          
          <div className="text-left text-xs text-slate-400 space-y-2 w-full bg-slate-900 p-4 rounded-lg">
             <p className="font-bold text-yellow-500">TROUBLESHOOTING:</p>
             <ul className="list-disc pl-4 space-y-1">
                <li>Binance & Coinbase endpoints unreachable.</li>
                <li>If you are in a restricted region, a VPN might be required even for public data.</li>
                <li>Check browser console for CORS details.</li>
             </ul>
          </div>
        </div>
      </div>
    );
  }

  if (data.length === 0) {
    return (
        <div className="w-full h-full bg-slate-900/50 border border-slate-800 rounded-xl p-4 flex flex-col items-center justify-center">
             <Globe className="w-10 h-10 text-blue-500 animate-pulse mb-4" />
             <p className="text-slate-400 text-sm">Connecting to Global Exchanges...</p>
        </div>
    )
  }

  return (
    <div className="w-full h-full bg-slate-900/50 border border-slate-800 rounded-xl p-4 flex flex-col relative overflow-hidden">
      <div className="flex justify-between items-center mb-4 z-10">
        <h3 className="text-slate-300 font-bold flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
          LIVE: {pairName}
        </h3>
        <div className="flex gap-2 text-xs">
            <span className="px-2 py-1 bg-blue-600/20 text-blue-400 border border-blue-500/30 rounded font-bold">15M INTERVAL</span>
        </div>
      </div>

      <div className="flex-grow w-full min-h-0 z-10">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={chartColor} stopOpacity={0.3}/>
                <stop offset="95%" stopColor={chartColor} stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
            <XAxis 
              dataKey="time" 
              stroke="#475569" 
              tick={{fontSize: 10}} 
              tickLine={false}
              axisLine={false}
              minTickGap={30}
            />
            <YAxis 
              domain={['auto', 'auto']} 
              orientation="right" 
              stroke="#475569" 
              tick={{fontSize: 10}}
              tickFormatter={(val) => `$${val.toFixed(val < 1 ? 4 : 2)}`}
              tickLine={false}
              axisLine={false}
              width={60}
            />
            <Tooltip 
              contentStyle={{backgroundColor: '#0f172a', borderColor: '#334155', color: '#fff'}}
              itemStyle={{color: '#fff'}}
              formatter={(value: number) => [`$${value.toFixed(value < 1 ? 6 : 2)}`, 'Price']}
            />
            <Area 
              type="monotone" 
              dataKey="price" 
              stroke={chartColor} 
              fillOpacity={1} 
              fill="url(#colorPrice)" 
              strokeWidth={2}
              isAnimationActive={false}
            />
            
            {/* Visualize Signals on Chart */}
            {signal && signal.pair === pairName && (
              <>
                <ReferenceLine y={signal.entryPrice} stroke="#3b82f6" strokeDasharray="3 3" label={{ value: 'ENTRY', fill: '#60a5fa', fontSize: 10, position: 'right' }} />
                <ReferenceLine y={signal.takeProfit} stroke="#10b981" strokeDasharray="3 3" label={{ value: 'TP', fill: '#34d399', fontSize: 10, position: 'right' }} />
                <ReferenceLine y={signal.stopLoss} stroke="#ef4444" strokeDasharray="3 3" label={{ value: 'SL', fill: '#f87171', fontSize: 10, position: 'right' }} />
                {/* NEW BREAK EVEN LINE */}
                <ReferenceLine y={signal.breakEvenPrice} stroke="#22d3ee" strokeDasharray="5 5" label={{ value: 'BE TRIGGER', fill: '#22d3ee', fontSize: 10, position: 'right' }} />
              </>
            )}
          </AreaChart>
        </ResponsiveContainer>
      </div>
      
      {/* Grid Background Effect */}
      <div className="absolute inset-0 z-0 opacity-5 pointer-events-none" 
           style={{backgroundImage: 'radial-gradient(#475569 1px, transparent 1px)', backgroundSize: '20px 20px'}}>
      </div>
    </div>
  );
};

export default TradingChart;
