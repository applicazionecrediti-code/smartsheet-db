
import React, { useState, useEffect, useCallback } from 'react';
import { DatabaseRecord, FilterOptions } from './types';
import { sheetsAPI } from './services/googleSheetsService';
import DataTable from './components/DataTable';
import InputForm from './components/InputForm';
import QueryPanel from './components/QueryPanel';
import Dashboard from './components/Dashboard';

const App: React.FC = () => {
  const [data, setData] = useState<DatabaseRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [filters, setFilters] = useState<FilterOptions>({});
  const [aiResultIds, setAiResultIds] = useState<string[] | null>(null);
  const [aiSummary, setAiSummary] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    const records = await sheetsAPI.fetchAll();
    if (records.length === 0) {
      const saved = localStorage.getItem('smartsheet_v3_local');
      if (saved) setData(JSON.parse(saved));
    } else {
      setData(records);
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const addRecord = async (record: Omit<DatabaseRecord, 'id' | 'createdAt'>) => {
    const newRecord: DatabaseRecord = {
      ...record,
      id: Math.random().toString(36).substr(2, 9),
      createdAt: Date.now(),
    };

    setData(prev => [newRecord, ...prev]);
    setIsFormOpen(false);

    const success = await sheetsAPI.addRecord(newRecord);
    if (!success) {
      const current = JSON.parse(localStorage.getItem('smartsheet_v3_local') || '[]');
      localStorage.setItem('smartsheet_v3_local', JSON.stringify([newRecord, ...current]));
    }
  };

  const deleteRecord = async (id: string) => {
    if (!confirm('Eliminare definitivamente questo record?')) return;
    setData(prev => prev.filter(r => r.id !== id));
    const success = await sheetsAPI.deleteRecord(id);
    if (!success) {
      const current = JSON.parse(localStorage.getItem('smartsheet_v3_local') || '[]');
      localStorage.setItem('smartsheet_v3_local', JSON.stringify(current.filter((r: any) => r.id !== id)));
    }
  };

  const filteredData = data.filter(item => {
    if (aiResultIds !== null) return aiResultIds.includes(item.id);
    if (filters.type && item.type !== filters.type) return false;
    if (filters.searchTerm) {
      const search = filters.searchTerm.toLowerCase();
      return item.creditNature.toLowerCase().includes(search) || 
             item.email.toLowerCase().includes(search) ||
             item.introducer.toLowerCase().includes(search);
    }
    return true;
  });

  return (
    <div className="min-h-screen flex flex-col">
      <header className="glass sticky top-0 z-40 border-b border-slate-200/60 px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-4">
          <div className="bg-indigo-600 p-2.5 rounded-2xl shadow-lg shadow-indigo-200">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 7v10c0 2 1.5 3 3.5 3h9c2 0 3.5-1 3.5-3V7c0-2-1.5-3-3.5-3h-9C5.5 4 4 5 4 7zM9 12h6M9 16h6M9 8h6" /></svg>
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">SmartSheets DB</h1>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
              <span className={`w-2 h-2 rounded-full ${isLoading ? 'bg-amber-400 animate-pulse' : 'bg-emerald-500'}`}></span>
              {isLoading ? 'Sincronizzazione...' : 'Database Online'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => setIsFormOpen(true)} className="bg-indigo-600 text-white px-6 py-2.5 rounded-2xl text-sm font-bold shadow-xl shadow-indigo-100 hover:scale-105 transition-all">
            + Nuovo Record
          </button>
        </div>
      </header>

      <main className="max-w-7xl w-full mx-auto p-6 md:p-8 space-y-8">
        <Dashboard data={data} />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <aside className="lg:col-span-3">
            <QueryPanel 
              data={data}
              onFilterChange={setFilters} 
              onAiResult={(ids, summary) => { setAiResultIds(ids); setAiSummary(summary); }}
              onClearAi={() => { setAiResultIds(null); setAiSummary(null); }}
            />
          </aside>
          <div className="lg:col-span-9 space-y-6">
            {aiSummary && (
              <div className="bg-indigo-600 text-white p-5 rounded-3xl shadow-xl animate-in fade-in slide-in-from-top-4 duration-500">
                <div className="flex gap-3 items-start">
                  <div className="bg-white/20 p-1.5 rounded-lg text-white">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M10 12a2 2 0 100-4 2 2 0 000 4z"/><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm0-2a6 6 0 110-12 6 6 0 010 12z" clipRule="evenodd"/></svg>
                  </div>
                  <p className="text-sm font-medium leading-relaxed">{aiSummary}</p>
                </div>
              </div>
            )}
            <DataTable data={filteredData} onDelete={deleteRecord} />
          </div>
        </div>
      </main>

      {isFormOpen && <InputForm onClose={() => setIsFormOpen(false)} onSubmit={addRecord} />}
    </div>
  );
};

export default App;
