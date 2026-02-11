
import React from 'react';
import { DatabaseRecord, RequestType } from '../types';

interface DataTableProps {
  data: DatabaseRecord[];
  onDelete: (id: string) => void;
}

const DataTable: React.FC<DataTableProps> = ({ data, onDelete }) => {
  return (
    <div className="bg-white rounded-[2.5rem] border border-slate-200/60 shadow-xl shadow-slate-200/30 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100">
              <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Data</th>
              <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Soggetto</th>
              <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Descrizione</th>
              <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] text-right">Importo</th>
              <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] text-center">Azioni</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {data.length > 0 ? (
              data.map((row) => (
                <tr key={row.id} className="hover:bg-indigo-50/20 transition-all group">
                  <td className="px-8 py-5 text-sm font-semibold text-slate-500">
                    {new Date(row.requestDate).toLocaleDateString('it-IT')}
                  </td>
                  <td className="px-8 py-5">
                    <span className={`px-3 py-1 rounded-xl text-[10px] font-extrabold uppercase tracking-tight border ${
                      row.type === RequestType.CEDENTE ? 'bg-orange-50 text-orange-600 border-orange-100' : 'bg-blue-50 text-blue-600 border-blue-100'
                    }`}>
                      {row.type}
                    </span>
                  </td>
                  <td className="px-8 py-5">
                    <div className="text-sm font-bold text-slate-900">{row.creditNature}</div>
                    <div className="text-[11px] text-slate-400 font-medium">{row.email}</div>
                  </td>
                  <td className="px-8 py-5 text-sm font-black text-right text-slate-900">
                    {new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' }).format(row.amount)}
                  </td>
                  <td className="px-8 py-5 text-center">
                    <button onClick={() => onDelete(row.id)} className="p-2.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-2xl transition-all opacity-0 group-hover:opacity-100">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr><td colSpan={5} className="px-8 py-24 text-center text-slate-300 font-medium italic">Nessun record trovato</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default DataTable;
