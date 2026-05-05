import { useState } from 'react';
import { api } from '../lib/api';
import toast from 'react-hot-toast';

export const useEstimativa = () => {
  const [loading, setLoading] = useState(false);
  const [resultado, setResultado] = useState(null);

  const estimar = async (dados) => {
    setLoading(true);
    setResultado(null);
    try {
      const response = await api.post('/api/v1/estimar-preco', dados);
      setResultado(response.data);
      return response.data;
    } catch (error) {
      console.error("Erro ao estimar preço:", error);
      toast.error(error.response?.data?.message || 'Erro ao calcular a estimativa. Tente novamente.');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  return { loading, resultado, estimar, setResultado };
};
