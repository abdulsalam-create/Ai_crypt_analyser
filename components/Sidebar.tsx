
import React from 'react';
import { LayoutDashboard, History, Settings, ShieldCheck, Disc } from 'lucide-react';

interface SidebarProps {
    activeTab: 'dashboard' | 'history';
    onTabChange: (tab: 'dashboard' | 'history') => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, onTabChange }) => {
  return (
    <div className="w-16 flex-shrink-0 h-full bg-black border-r border-slate-800 flex flex-col items-center py-6 gap-8 z-20">
      <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-[0_0_15px_rgba(37,99,235,0.5)]">
        <Disc className="text-white animate-spin-slow" />
      </div>
      
      <nav className="flex flex-col gap-6 w-full items-center">
        <button 
            onClick={() => onTabChange('dashboard')}
            className={`w-10 h-10 rounded-lg flex items-center justify-center transition-all duration-300 ${activeTab === 'dashboard' ? 'bg-slate-800/80 text-blue-400 border border-blue-500/30 shadow-lg shadow-blue-900/20' : 'text-slate-500 hover:text-slate-300 hover:bg-slate-900'}`}
            title="Live Dashboard"
        >
          <LayoutDashboard size={20} />
        </button>
        <button 
            onClick={() => onTabChange('history')}
            className={`w-10 h-10 rounded-lg flex items-center justify-center transition-all duration-300 ${activeTab === 'history' ? 'bg-slate-800/80 text-blue-400 border border-blue-500/30 shadow-lg shadow-blue-900/20' : 'text-slate-500 hover:text-slate-300 hover:bg-slate-900'}`}
            title="Signal History"
        >
          <History size={20} />
        </button>
        <button className="w-10 h-10 rounded-lg hover:bg-slate-900 flex items-center justify-center text-slate-500 transition-colors" title="Risk Management">
          <ShieldCheck size={20} />
        </button>
      </nav>

      <div className="mt-auto">
        <button className="w-10 h-10 rounded-lg hover:bg-slate-900 flex items-center justify-center text-slate-500 transition-colors" title="Settings">
          <Settings size={20} />
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
