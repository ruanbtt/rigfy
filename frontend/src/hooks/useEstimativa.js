import { useState } from 'react';
import toast from 'react-hot-toast';
import { calcularEstimativaLocal } from '../lib/estimativaService';

export const useEstimativa = () => {
  const [loading, setLoading] = useState(false);
  const [resultado, setResultado] = useState(null);

  const estimar = async (dados) => {
    setLoading(true);
    setResultado(null);
    try {
      const data = await calcularEstimativaLocal(dados);
      setResultado(data);
      return data;
    } catch (error) {
      console.error("Erro ao estimar preço:", error);
      toast.error('Erro ao calcular a estimativa. Tente novamente.');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  return { loading, resultado, estimar, setResultado };
};
