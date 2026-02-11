
import React from 'react';
import { DatabaseRecord, RequestType } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

const Dashboard: React.FC<{ data: DatabaseRecord[] }> = ({ data }) => {
  const total = data.reduce((s, r) => s + r.amount, 0);
  const counts = {
    cedenti: data.filter(r => r.type === RequestType.CEDENTE).reduce((s, r) => s + r.amount, 0),
    acquirenti: data.filter(r => r.type === RequestType.ACQUIRENTE).reduce((s, r) => s + r.amount, 0)
  };

  const chartData = [
    { name: 'Cedenti', value: counts.cedenti },
    { name: 'Acquirenti', value: counts.acquirenti }
  ].filter(d => d.value > 0);

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
      <div className="bg-white p-7 rounded-[2.5rem] border border-slate-200/60 shadow-xl shadow-slate-200/20">
        <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Totale Gestito</div>
        <div className="text-2xl font-black text-slate-900">{new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' }).format(total)}</div>
      </div>
      <div className="bg-orange-50/50 p-7 rounded-[2.5rem] border border-orange-100/50">
        <div className="text-[10px] font-black text-orange-400 uppercase tracking-widest mb-2">Cedenti</div>
        <div className="text-xl font-black text-orange-600">{new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' }).format(counts.cedenti)}</div>
      </div>
      <div className="bg-blue-50/50 p-7 rounded-[2.5rem] border border-blue-100/50">
        <div className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-2">Acquirenti</div>
        <div className="text-xl font-black text-blue-600">{new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' }).format(counts.acquirenti)}</div>
      </div>
      <div className="bg-white p-4 rounded-[2.5rem] border border-slate-200/60 h-32">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={chartData} innerRadius={20} outerRadius={35} paddingAngle={5} dataKey="value">
              <Cell fill="#f97316" /><Cell fill="#3b82f6" />
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default Dashboard;
