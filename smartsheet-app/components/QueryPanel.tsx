
import React, { useState } from 'react';
import { RequestType, FilterOptions, DatabaseRecord } from '../types';
import { performAIQuery } from '../services/geminiService';

interface QueryPanelProps {
  data: DatabaseRecord[];
  onFilterChange: (filters: FilterOptions) => void;
  onAiResult: (ids: string[], summary: string) => void;
  onClearAi: () => void;
}

const QueryPanel: React.FC<QueryPanelProps> = ({ data, onFilterChange, onAiResult, onClearAi }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [aiQuery, setAiQuery] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAi = async () => {
    if (!aiQuery.trim()) return;
    setLoading(true);
    try {
      const { relevantIds, aiSummary } = await performAIQuery(aiQuery, data);
      onAiResult(relevantIds, aiSummary);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-slate-900 rounded-[2.5rem] p-7 text-white shadow-2xl">
        <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-400 mb-4 flex items-center gap-2">
          <span className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse"></span>
          Gemini Intelligence
        </h3>
        <textarea value={aiQuery} onChange={e => setAiQuery(e.target.value)} placeholder="Chiedi all'IA: 'Tutti i cedenti sopra 50k'..." className="w-full bg-white/10 border border-white/10 rounded-2xl p-4 text-sm focus:outline-none focus:bg-white/20 transition-all mb-4 resize-none h-24 font-medium" />
        <button onClick={handleAi} disabled={loading} className="w-full bg-indigo-600 text-white py-3.5 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-indigo-500 disabled:opacity-50 transition-all">
          {loading ? 'Analisi...' : 'Interroga Database'}
        </button>
      </div>
      <div className="bg-white rounded-[2.5rem] p-7 border border-slate-200/60 shadow-xl shadow-slate-200/20">
        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-6">Filtri Rapidi</h3>
        <input type="text" placeholder="Cerca parola chiave..." value={searchTerm} onChange={e => { setSearchTerm(e.target.value); onFilterChange({ searchTerm: e.target.value }); }} className="w-full px-5 py-3.5 bg-slate-50 border-none rounded-2xl text-sm font-semibold focus:ring-2 focus:ring-indigo-500 mb-4" />
        <button onClick={() => { setSearchTerm(''); setAiQuery(''); onClearAi(); onFilterChange({}); }} className="w-full text-[10px] font-black text-slate-300 uppercase tracking-widest hover:text-indigo-600 transition-colors">Reset</button>
      </div>
    </div>
  );
};

export default QueryPanel;
