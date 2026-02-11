
import React, { useState, useEffect, useCallback } from 'react';
import { DatabaseRecord, RequestType, FilterOptions } from './types';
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

  // Caricamento iniziale dai Google Sheets
  const loadData = useCallback(async () => {
    setIsLoading(true);
    const records = await sheetsAPI.fetchAll();
    // Se non abbiamo ancora configurato l'URL, usiamo localStorage come fallback temporaneo per demo
    if (records.length === 0) {
      const saved = localStorage.getItem('smartsheet_db_v2');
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

    // Ottimismo: aggiorniamo la UI subito
    setData(prev => [newRecord, ...prev]);
    setIsFormOpen(false);

    // Persistenza su Sheets
    const success = await sheetsAPI.addRecord(newRecord);
    if (!success) {
      // Fallback su localStorage se Sheets non è configurato
      const current = JSON.parse(localStorage.getItem('smartsheet_db_v2') || '[]');
      localStorage.setItem('smartsheet_db_v2', JSON.stringify([newRecord, ...current]));
    }
  };

  const deleteRecord = async (id: string) => {
    if (!confirm('Sei sicuro di voler eliminare questo record?')) return;

    // Ottimismo: aggiorniamo la UI subito
    setData(prev => prev.filter(r => r.id !== id));

    // Persistenza su Sheets
    const success = await sheetsAPI.deleteRecord(id);
    if (!success) {
      // Fallback su localStorage
      const current = JSON.parse(localStorage.getItem('smartsheet_db_v2') || '[]');
      localStorage.setItem('smartsheet_db_v2', JSON.stringify(current.filter((r: any) => r.id !== id)));
    }
  };

  const filteredData = data.filter(item => {
    if (aiResultIds !== null) return aiResultIds.includes(item.id);

    if (filters.type && item.type !== filters.type) return false;
    if (filters.searchTerm) {
      const search = filters.searchTerm.toLowerCase();
      const match = 
        item.creditNature.toLowerCase().includes(search) || 
        item.introducer.toLowerCase().includes(search) ||
        item.email.toLowerCase().includes(search) ||
        item.notes.toLowerCase().includes(search);
      if (!match) return false;
    }
    if (filters.minAmount !== undefined && item.amount < filters.minAmount) return false;
    if (filters.maxAmount !== undefined && item.amount > filters.maxAmount) return false;
    
    return true;
  });

  const exportToCSV = () => {
    const headers = ['Data Richiesta', 'Tipo', 'Natura Credito', 'Importo', 'Email', 'Telefono', 'Introducer', 'Note'];
    const rows = data.map(r => [r.requestDate, r.type, r.creditNature, r.amount, r.email, r.phone, r.introducer, r.notes]);
    const csvContent = [headers, ...rows].map(e => e.map(val => `"${val}"`).join(",")).join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", "database_crediti.csv");
    link.click();
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 px-6 py-4 flex justify-between items-center shadow-sm">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-600 p-2 rounded-xl">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div className="flex flex-col">
            <h1 className="text-xl font-extrabold text-slate-800 leading-none">CreditManager DB</h1>
            <span className="text-[10px] font-bold text-indigo-500 uppercase tracking-tighter mt-1 flex items-center gap-1">
              <div className={`w-1.5 h-1.5 rounded-full ${isLoading ? 'bg-amber-400 animate-pulse' : 'bg-emerald-400'}`}></div>
              Sincronizzato con Google Sheets
            </span>
          </div>
        </div>
        <div className="flex gap-3">
          <button onClick={loadData} className="p-2 text-slate-400 hover:bg-slate-100 rounded-xl transition-colors" title="Aggiorna dati">
            <svg className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
          </button>
          <button onClick={exportToCSV} className="hidden sm:block px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-xl transition-colors border border-slate-200">
            Esporta CSV
          </button>
          <button onClick={() => setIsFormOpen(true)} className="px-5 py-2 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-lg shadow-indigo-200 transition-all">
            Nuova Richiesta
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto p-6 space-y-8">
        <Dashboard data={data} />
        
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <aside className="lg:col-span-1">
            <QueryPanel 
              data={data}
              onFilterChange={setFilters} 
              onAiResult={(ids, summary) => { setAiResultIds(ids); setAiSummary(summary); }}
              onClearAi={() => { setAiResultIds(null); setAiSummary(null); }}
            />
          </aside>

          <section className="lg:col-span-3 space-y-4">
            {aiSummary && (
              <div className="bg-indigo-50 border border-indigo-100 p-4 rounded-2xl text-indigo-900 text-sm flex items-start gap-3 shadow-sm animate-in slide-in-from-top duration-300">
                <div className="mt-0.5 text-indigo-500">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" /></svg>
                </div>
                <p className="font-medium leading-relaxed">{aiSummary}</p>
              </div>
            )}
            
            {isLoading ? (
              <div className="h-64 bg-white rounded-3xl border border-slate-100 flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                  <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                  <p className="text-slate-400 font-medium animate-pulse">Sincronizzazione dati in corso...</p>
                </div>
              </div>
            ) : (
              <DataTable data={filteredData} onDelete={deleteRecord} />
            )}
          </section>
        </div>
      </main>

      {isFormOpen && <InputForm onClose={() => setIsFormOpen(false)} onSubmit={addRecord} />}
    </div>
  );
};

export default App;
