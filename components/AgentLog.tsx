import React, { useEffect, useRef } from 'react';
import { AgentLog } from '../types';
import { Terminal, BrainCircuit, CheckCircle2, AlertTriangle } from 'lucide-react';

interface AgentLogProps {
  logs: AgentLog[];
}

const AgentLogPanel: React.FC<AgentLogProps> = ({ logs }) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  const getIcon = (level: string) => {
    switch(level) {
      case 'success': return <CheckCircle2 size={14} className="text-green-500" />;
      case 'warning': return <AlertTriangle size={14} className="text-yellow-500" />;
      case 'error': return <AlertTriangle size={14} className="text-red-500" />;
      default: return <BrainCircuit size={14} className="text-blue-500" />;
    }
  };

  const getTextColor = (level: string) => {
    switch(level) {
      case 'success': return 'text-green-400';
      case 'warning': return 'text-yellow-400';
      case 'error': return 'text-red-400';
      default: return 'text-blue-300';
    }
  };

  return (
    <div className="bg-black border border-slate-800 rounded-xl p-4 h-full flex flex-col font-mono text-sm shadow-inner shadow-black/50">
      <div className="flex items-center gap-2 mb-3 border-b border-slate-800 pb-2">
        <Terminal size={16} className="text-slate-400" />
        <span className="text-slate-400 font-bold uppercase text-xs tracking-wider">QuantAI Agent Kernel</span>
        <div className="ml-auto flex gap-1">
           <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
        </div>
      </div>
      
      <div className="flex-grow overflow-y-auto space-y-2 pr-2 max-h-[300px]">
        {logs.map((log) => (
          <div key={log.id} className="flex gap-3 animate-in fade-in slide-in-from-left-2 duration-300">
            <span className="text-slate-600 text-xs shrink-0">{log.timestamp}</span>
            <div className="mt-0.5 shrink-0">{getIcon(log.level)}</div>
            <span className={`text-xs leading-relaxed ${getTextColor(log.level)}`}>
              {log.message}
            </span>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
      
      <div className="mt-2 pt-2 border-t border-slate-800 text-xs text-slate-600 flex justify-between">
        <span>Gemini-3-Pro-Preview Active</span>
        <span>Latency: 45ms</span>
      </div>
    </div>
  );
};

export default AgentLogPanel;