import React from 'react';
import { Badge } from '../ui/Badge';

export const ResultCard = ({ resultado }) => {
  if (!resultado) return null;

  const {
    preco_minimo,
    preco_medio,
    preco_maximo,
    confianca_pct,
    anuncios_referencia,
    modelo_versao
  } = resultado;

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
  };

  const getConfiancaBadge = (pct) => {
    if (pct >= 80) return <Badge variant="success">Alta ({pct}%)</Badge>;
    if (pct >= 50) return <Badge variant="warning">Média ({pct}%)</Badge>;
    return <Badge variant="error">Baixa ({pct}%)</Badge>;
  };

  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm w-full animate-fade-in">
      <div className="flex justify-between items-start mb-6">
        <div>
          <h3 className="text-lg font-bold text-slate-900">Resultado da Estimativa</h3>
          <p className="text-sm text-slate-500">{modelo_versao || 'Modelo Base'}</p>
        </div>
        <div className="flex flex-col items-end">
          <span className="text-xs text-slate-500 mb-1">Confiança da IA</span>
          {getConfiancaBadge(confianca_pct)}
        </div>
      </div>

      <div className="text-center my-8">
        <span className="text-sm font-medium text-slate-500 uppercase tracking-wider">Valor Sugerido</span>
        <div className="text-5xl font-bold text-primary mt-2">
          {formatCurrency(preco_medio)}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-slate-50 rounded-xl p-4 text-center">
          <span className="text-xs text-slate-500 block mb-1">Venda Rápida (Mínimo)</span>
          <span className="text-lg font-bold text-slate-700">{formatCurrency(preco_minimo)}</span>
        </div>
        <div className="bg-slate-50 rounded-xl p-4 text-center">
          <span className="text-xs text-slate-500 block mb-1">Venda Paciente (Máximo)</span>
          <span className="text-lg font-bold text-slate-700">{formatCurrency(preco_maximo)}</span>
        </div>
      </div>

      <div className="text-center text-sm text-slate-500 border-t border-slate-100 pt-4">
        Baseado em {anuncios_referencia} anúncios reais recentes de mercado.
      </div>
    </div>
  );
};
