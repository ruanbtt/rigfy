import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { TrendChart } from '../components/estimativa/TrendChart';
import { useAuthStore } from '../store/authStore';
import { supabase } from '../lib/supabase';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';

export const Dashboard = () => {
  const { user } = useAuthStore();
  const { t, i18n } = useTranslation();
  const [historico, setHistorico] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistorico = async () => {
      if (!user) return;
      
      try {
        const { data, error } = await supabase
          .from('estimativas')
          .select('*')
          .eq('user_id', user.id)
          .order('gerado_em', { ascending: false });

        if (error) throw error;
        setHistorico(data || []);
      } catch (error) {
        console.error("Erro ao buscar histórico:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchHistorico();
  }, [user]);

  const formatCurrency = (value) => {
    return new Intl.NumberFormat(i18n.language === 'pt' ? 'pt-BR' : 'en-US', { 
      style: 'currency', 
      currency: i18n.language === 'pt' ? 'BRL' : 'USD' 
    }).format(value);
  };

  return (
    <div className="min-h-screen flex flex-col bg-primary tech-grid text-surface selection:bg-accent selection:text-black">
      <Navbar />
      
      <main className="flex-grow pt-32 pb-16">
        <div className="max-w-7xl mx-auto px-6">
          <div className="mb-12 border-b border-white/5 pb-6">
            <h1 className="font-display font-bold text-3xl text-white">{t('dashboard.title')}</h1>
            <p className="text-white/40 font-light mt-2">{t('dashboard.subtitle')}</p>
          </div>

          {loading ? (
            <div className="py-20 flex justify-center"><LoadingSpinner size={40} /></div>
          ) : (
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
              <div className="xl:col-span-2">
                <div className="glass-card rounded-xl p-6 shadow-2xl relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-accent/20 to-transparent"></div>
                  <h3 className="font-display font-semibold text-lg text-white mb-6">{t('dashboard.recentEstimates')}</h3>
                  
                  {historico.length === 0 ? (
                    <div className="text-center py-12 border border-white/5 border-dashed rounded-lg">
                      <p className="text-white/40 font-light">{t('dashboard.noEstimates')}</p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm whitespace-nowrap">
                        <thead className="text-white/40 text-xs uppercase tracking-wider border-b border-white/10">
                          <tr>
                            <th className="px-4 py-3 font-medium">{t('dashboard.date')}</th>
                            <th className="px-4 py-3 font-medium">{t('dashboard.hardware')}</th>
                            <th className="px-4 py-3 font-medium">{t('dashboard.price')}</th>
                            <th className="px-4 py-3 font-medium text-right">{t('dashboard.confidence')}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                          {historico.map((item) => (
                            <tr key={item.id} className="hover:bg-white/[0.02] transition-colors">
                              <td className="px-4 py-4 text-white/50 font-light">
                                {new Date(item.gerado_em).toLocaleDateString(i18n.language === 'pt' ? 'pt-BR' : 'en-US', { 
                                  month: 'short', 
                                  day: 'numeric', 
                                  year: 'numeric' 
                                })}
                              </td>
                              <td className="px-4 py-4 font-medium text-white/90">
                                {item.modelo_versao || `${item.hardware_spec?.marca || ''} ${item.hardware_spec?.cpu_geracao || ''}`}
                              </td>
                              <td className="px-4 py-4 text-accent font-semibold">
                                {formatCurrency(item.preco_medio)}
                              </td>
                              <td className="px-4 py-4 text-right">
                                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-accent/10 text-accent border border-accent/20">
                                  {item.confianca_pct}%
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>

              <div className="xl:col-span-1">
                <div className="glass-card rounded-xl p-6 shadow-2xl h-full">
                  <h3 className="font-display font-semibold text-lg text-white mb-6">{t('dashboard.marketTrends')}</h3>
                  <div className="bg-primary-lighter/50 rounded-lg p-4 border border-white/5">
                    <TrendChart data={historico} />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};
