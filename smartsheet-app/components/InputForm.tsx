
import React, { useState } from 'react';
import { RequestType, DatabaseRecord } from '../types';

interface InputFormProps {
  onClose: () => void;
  onSubmit: (record: Omit<DatabaseRecord, 'id' | 'createdAt'>) => void;
}

const InputForm: React.FC<InputFormProps> = ({ onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    requestDate: new Date().toISOString().split('T')[0],
    type: RequestType.CEDENTE,
    creditNature: '',
    amount: 0,
    email: '',
    phone: '',
    introducer: '',
    notes: ''
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 animate-in fade-in duration-300">
      <div className="bg-white rounded-[3rem] w-full max-w-xl shadow-2xl overflow-hidden">
        <div className="px-10 py-8 border-b border-slate-100 flex justify-between items-center">
          <h2 className="text-2xl font-black text-slate-900">Aggiungi Dati</h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
            <svg className="w-6 h-6 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
        <form onSubmit={e => { e.preventDefault(); onSubmit(formData); }} className="p-10 space-y-6">
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Data</label>
              <input type="date" required value={formData.requestDate} onChange={e => setFormData({...formData, requestDate: e.target.value})} className="w-full px-5 py-3.5 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500 font-bold" />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Tipo</label>
              <select value={formData.type} onChange={e => setFormData({...formData, type: e.target.value as RequestType})} className="w-full px-5 py-3.5 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500 font-black text-indigo-600">
                <option value={RequestType.CEDENTE}>Cedente</option>
                <option value={RequestType.ACQUIRENTE}>Acquirente</option>
              </select>
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Natura Credito</label>
            <input type="text" required placeholder="Es. Bonus 110" value={formData.creditNature} onChange={e => setFormData({...formData, creditNature: e.target.value})} className="w-full px-5 py-3.5 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500 font-semibold" />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Importo (€)</label>
            <input type="number" step="0.01" required placeholder="0.00" value={formData.amount || ''} onChange={e => setFormData({...formData, amount: parseFloat(e.target.value)})} className="w-full px-5 py-3.5 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500 font-black text-lg" />
          </div>
          <button type="submit" className="w-full py-5 bg-indigo-600 text-white rounded-3xl font-black uppercase tracking-widest text-sm shadow-xl shadow-indigo-100 hover:scale-[1.02] transition-all">Salva nel Database</button>
        </form>
      </div>
    </div>
  );
};

export default InputForm;
