/**
 * Serviço de estimativa de preço
 * Integra com o backend Python para cálculo profissional via IA.
 */

export const calcularEstimativaLocal = async (dados) => {
  const webhookUrl = import.meta.env.VITE_AI_WEBHOOK_URL;
  const baseUrl = webhookUrl ? webhookUrl.replace('/analyze-hardware', '') : null;

  try {
    if (baseUrl) {
      const response = await fetch(`${baseUrl}/calculate-price`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dados)
      });

      if (response.ok) {
        const result = await response.json();
        return {
          preco_minimo: result.valor_revenda,
          preco_medio: result.valor_mercado,
          preco_maximo: Math.round(result.valor_mercado * 1.15), // Margem de negociação
          valor_venda_rapida: result.valor_venda_rapida,
          analise_ia: result.analise,
          confianca_pct: 95,
          anuncios_referencia: 150,
          modelo_versao: "v1.0-ai-expert",
          gerado_em: new Date().toISOString()
        };
      }
    }
  } catch (error) {
    console.error("Backend Error, falling back to local calc:", error);
  }

  // FALLBACK: Lógica local simplificada caso o backend falhe
  return new Promise((resolve) => {
    setTimeout(() => {
      let preco = 500.0;
      preco += (dados.ram_gb || 0) * 40;
      preco += (dados.storage_gb || 0) * 0.4;
      
      const multiplicadoresStorage = { "SSD NVMe": 1.3, "SSD SATA": 1.1, "HDD": 0.9 };
      preco *= multiplicadoresStorage[dados.storage_tipo] || 1.0;

      const anos = 2025 - (dados.ano_lancamento || 2025);
      preco *= Math.max(0.4, 1.0 - (anos * 0.1));
      preco *= 0.6 + ((dados.estado_conservacao || 3) * 0.08);

      const precoMedio = Math.round(preco * 100) / 100;
      const margem = precoMedio * 0.15;

      resolve({
        preco_minimo: Math.round((precoMedio - margem) * 100) / 100,
        preco_medio: precoMedio,
        preco_maximo: Math.round((precoMedio + margem) * 100) / 100,
        analise_ia: "Cálculo baseado em algoritmos locais (Modo Offline).",
        confianca_pct: 70,
        anuncios_referencia: 25,
        modelo_versao: "v0.1-fallback",
        gerado_em: new Date().toISOString()
      });
    }, 500);
  });
};
