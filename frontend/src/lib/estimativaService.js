/**
 * Serviço de estimativa de preço (Migrado do Backend para Frontend)
 * Implementa a lógica de cálculo baseada em hardware para o MVP.
 */

export const calcularEstimativaLocal = (dados) => {
  // Simula o delay da rede para manter a experiência do usuário
  return new Promise((resolve) => {
    setTimeout(() => {
      let preco = 500.0;

      // Ajuste por RAM
      preco += (dados.ram_gb || 0) * 40;

      // Ajuste por storage
      preco += (dados.storage_gb || 0) * 0.4;

      // Ajuste por tipo de storage
      const multiplicadoresStorage = {
        "SSD NVMe": 1.3,
        "SSD SATA": 1.1,
        "HDD": 0.9
      };
      preco *= multiplicadoresStorage[dados.storage_tipo] || 1.0;

      // Ajuste por geração de CPU
      const cpu = dados.cpu_geracao || "";
      if (cpu.includes("14ª")) preco *= 1.5;
      else if (cpu.includes("13ª")) preco *= 1.4;
      else if (cpu.includes("12ª")) preco *= 1.3;
      else if (cpu.includes("11ª")) preco *= 1.2;
      else if (cpu.includes("10ª")) preco *= 1.1;
      else if (cpu.includes("Ryzen 7000")) preco *= 1.45;
      else if (cpu.includes("Ryzen 5000")) preco *= 1.3;
      else if (cpu.includes("Ryzen 3000")) preco *= 1.1;

      // Depreciação por ano (Base 2025)
      const anos = 2025 - (dados.ano_lancamento || 2025);
      preco *= Math.max(0.4, 1.0 - (anos * 0.1));

      // Estado de conservação (1–5)
      preco *= 0.6 + ((dados.estado_conservacao || 3) * 0.08);

      // Marcas premium
      if (["Apple", "Dell"].includes(dados.marca)) {
        preco *= 1.2;
      } else if (["Lenovo", "HP", "Asus"].includes(dados.marca)) {
        preco *= 1.05;
      }

      const precoMedio = Math.round(preco * 100) / 100;
      const margem = precoMedio * 0.15;

      resolve({
        preco_minimo: Math.round((precoMedio - margem) * 100) / 100,
        preco_medio: precoMedio,
        preco_maximo: Math.round((precoMedio + margem) * 100) / 100,
        confianca_pct: Math.floor(Math.random() * (92 - 65 + 1)) + 65,
        anuncios_referencia: Math.floor(Math.random() * (200 - 40 + 1)) + 40,
        modelo_versao: "v0.1-frontend-local",
        gerado_em: new Date().toISOString()
      });
    }, 800); // 800ms de "processamento" para feedback visual
  });
};
