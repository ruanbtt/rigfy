import React from 'react';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { HardwareForm } from '../components/estimativa/HardwareForm';
import { ResultCard } from '../components/estimativa/ResultCard';
import { useEstimativa } from '../hooks/useEstimativa';
import { useAuthStore } from '../store/authStore';
import { supabase } from '../lib/supabase';

export const Estimar = () => {
  const { loading, resultado, estimar, setResultado } = useEstimativa();
  const { user } = useAuthStore();

  const handleEstimar = async (dados) => {
    try {
      const result = await estimar(dados);
      
      // Se usuário logado, salva histórico
      if (user && result) {
        const { error } = await supabase.from('estimativas').insert({
          user_id: user.id,
          hardware_spec: dados,
          preco_min: result.preco_minimo,
          preco_medio: result.preco_medio,
          preco_max: result.preco_maximo,
          valor_venda_rapida: result.valor_venda_rapida,
          analise_ia: result.analise_ia,
          confianca_pct: result.confianca_pct,
          modelo_versao: result.modelo_versao
        });
        
        if (error) {
          console.warn("Aviso: Não foi possível salvar alguns campos novos no Supabase. Verifique se as colunas 'analise_ia' e 'valor_venda_rapida' existem.", error);
        }
      }
    } catch (error) {
      // Erro já tratado no hook com toast
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <Navbar />
      
      <main className="flex-grow py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-bold text-slate-900">Nova Estimativa</h1>
            <p className="text-slate-500 mt-2">Descubra o valor do seu equipamento no mercado atual</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className={`${resultado ? 'lg:col-span-1' : 'lg:col-span-2 max-w-2xl mx-auto w-full'}`}>
              <HardwareForm onSubmit={handleEstimar} loading={loading} />
            </div>
            
            {resultado && (
              <div className="lg:col-span-1">
                <ResultCard resultado={resultado} />
                <div className="mt-4 text-center">
                  <button 
                    onClick={() => setResultado(null)}
                    className="text-sm text-primary hover:underline"
                  >
                    Fazer nova estimativa
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};
