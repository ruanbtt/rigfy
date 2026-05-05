import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export const TrendChart = ({ data }) => {
  if (!data || data.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-slate-500 bg-slate-50 rounded-xl border border-slate-200">
        Sem dados suficientes para exibir o gráfico.
      </div>
    );
  }

  const chartData = data.map(d => ({
    data: new Date(d.gerado_em).toLocaleDateString('pt-BR'),
    preco: d.preco_medio
  })).reverse(); // Mais antigo primeiro

  return (
    <div className="h-72 w-full bg-white p-4 rounded-xl border border-slate-200">
      <h4 className="text-sm font-bold text-slate-700 mb-4">Evolução de Preço Médio Estimado</h4>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
          <XAxis 
            dataKey="data" 
            axisLine={false} 
            tickLine={false} 
            tick={{ fill: '#64748b', fontSize: 12 }} 
            dy={10}
          />
          <YAxis 
            axisLine={false} 
            tickLine={false} 
            tick={{ fill: '#64748b', fontSize: 12 }}
            tickFormatter={(value) => `R$${value}`}
          />
          <Tooltip 
            formatter={(value) => [`R$ ${value.toFixed(2)}`, 'Preço']}
            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
          />
          <Line 
            type="monotone" 
            dataKey="preco" 
            stroke="#00C896" 
            strokeWidth={3} 
            dot={{ r: 4, fill: '#00C896', strokeWidth: 0 }} 
            activeDot={{ r: 6, strokeWidth: 0 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};
