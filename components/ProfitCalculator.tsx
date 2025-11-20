import React, { useState, useEffect } from 'react';
import { TradingSignal, TradeType } from '../types';
import { Calculator, DollarSign } from 'lucide-react';

interface Props {
  signal: TradingSignal | null;
  userLeverage: number;
}

const ProfitCalculator: React.FC<Props> = ({ signal, userLeverage }) => {
  const [investment, setInvestment] = useState<number>(1000);
  const [projectedProfit, setProjectedProfit] = useState<number>(0);
  const [roi, setRoi] = useState<number>(0);

  useEffect(() => {
    if (!signal || signal.type === TradeType.WAIT) {
      setProjectedProfit(0);
      setRoi(0);
      return;
    }

    const priceDiff = Math.abs(signal.takeProfit - signal.entryPrice);
    const percentageMove = priceDiff / signal.entryPrice;
    // Use the interactive userLeverage instead of the fixed signal.leverage
    const leveragedMove = percentageMove * userLeverage;
    
    const profit = investment * leveragedMove;
    setProjectedProfit(profit);
    setRoi(leveragedMove * 100);
  }, [investment, signal, userLeverage]);

  if (!signal || signal.type === TradeType.WAIT) return null;

  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-6 backdrop-blur-md">
      <div className="flex items-center gap-2 mb-4 text-blue-400">
        <Calculator size={20} />
        <h3 className="font-bold tracking-wider text-sm">PROFIT PROJECTION</h3>
      </div>

      <div className="flex flex-col gap-4">
        <div>
          <label className="text-xs text-slate-500 uppercase font-bold block mb-2">Invested Margin (USDT)</label>
          <div className="relative">
            <DollarSign size={14} className="absolute left-3 top-3 text-slate-400" />
            <input 
              type="number" 
              value={investment}
              onChange={(e) => setInvestment(Number(e.target.value))}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg py-2 pl-8 pr-4 text-white font-mono focus:border-blue-500 outline-none transition-colors"
            />
          </div>
        </div>

        <div className="p-4 bg-blue-900/20 border border-blue-500/20 rounded-lg">
          <div className="flex justify-between items-center mb-2">
            <span className="text-slate-400 text-xs">Effective Leverage</span>
            <span className="text-yellow-400 font-mono font-bold">{userLeverage}x</span>
          </div>
          <div className="flex justify-between items-center mb-2">
            <span className="text-slate-400 text-xs">Projected ROI</span>
            <span className="text-green-400 font-mono font-bold">+{roi.toFixed(2)}%</span>
          </div>
          <div className="h-px bg-blue-500/20 my-2"></div>
          <div className="flex justify-between items-center">
            <span className="text-blue-200 text-sm font-bold">Est. Profit</span>
            <span className="text-green-400 font-mono text-xl font-bold">+${projectedProfit.toFixed(2)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfitCalculator;