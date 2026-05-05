import React from 'react';
import { Badge } from '../ui/Badge';

export const ResultCard = ({ resultado }) => {
  if (!resultado) return null;

  const {
    preco_minimo,
    preco_medio,
    preco_maximo,
    valor_venda_rapida,
    analise_ia,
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
    <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xl w-full animate-fade-in">
      <div className="flex justify-between items-start mb-6">
        <div>
          <h3 className="text-lg font-bold text-slate-900">Resultado da Estimativa</h3>
          <p className="text-xs text-slate-400 font-mono">{modelo_versao || 'v1.0-ai'}</p>
        </div>
        <div className="flex flex-col items-end">
          <span className="text-[10px] uppercase tracking-wider text-slate-400 mb-1">Confiança da IA</span>
          {getConfiancaBadge(confianca_pct)}
        </div>
      </div>

      <div className="text-center my-10 relative">
        <div className="absolute inset-0 bg-primary/5 blur-3xl rounded-full -z-10"></div>
        <span className="text-xs font-bold text-primary uppercase tracking-[0.2em]">Valor Sugerido (Mercado)</span>
        <div className="text-6xl font-extrabold text-slate-900 mt-2 tracking-tighter">
          {formatCurrency(preco_medio)}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
          <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Venda Rápida (Liquidez)</span>
          <span className="text-xl font-bold text-slate-700">{formatCurrency(valor_venda_rapida || preco_minimo)}</span>
        </div>
        <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
          <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Revenda (Lojista)</span>
          <span className="text-xl font-bold text-slate-700">{formatCurrency(preco_minimo)}</span>
        </div>
      </div>

      {analise_ia && (
        <div className="mb-8 p-4 bg-primary/5 rounded-xl border border-primary/10">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 bg-primary rounded-full animate-pulse"></div>
            <span className="text-xs font-bold text-primary uppercase tracking-wider">Análise do Especialista</span>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed italic">
            "{analise_ia}"
          </p>
        </div>
      )}

      <div className="text-center text-[10px] text-slate-400 border-t border-slate-100 pt-6 uppercase tracking-widest">
        Análise baseada em aprox. {anuncios_referencia} indicadores de mercado.
      </div>
    </div>
  );
};
