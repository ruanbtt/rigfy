import React, { useState } from 'react';
import { useForm as useHookForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { Button } from '../ui/Button';

const schema = z.object({
  marca: z.string().min(1, 'Selecione a marca'),
  tipo: z.string().min(1, 'Selecione o tipo'),
  cpu_geracao: z.string().min(1, 'Selecione o processador'),
  ram_gb: z.string().min(1, 'Selecione a memória RAM'),
  storage_tipo: z.string().min(1, 'Selecione o tipo de armazenamento'),
  storage_gb: z.string().min(1, 'Selecione a capacidade'),
  ano_lancamento: z.number({ invalid_type_error: 'Ano inválido' }).min(2015).max(2024),
  estado_conservacao: z.number().min(1).max(5),
  cidade: z.string().min(2, 'Informe a cidade'),
});

export const HardwareForm = ({ onSubmit, loading }) => {
  const [step, setStep] = useState(1);
  
  const { register, handleSubmit, trigger, formState: { errors } } = useHookForm({
    resolver: zodResolver(schema),
    defaultValues: {
      estado_conservacao: 3,
      ano_lancamento: 2020
    }
  });

  const handleNextStep = async () => {
    const fieldsToValidate = ['marca', 'tipo', 'cpu_geracao', 'ram_gb', 'storage_tipo', 'storage_gb', 'ano_lancamento'];
    const isValid = await trigger(fieldsToValidate);
    if (isValid) setStep(2);
  };

  const marcasOptions = [
    { value: 'Dell', label: 'Dell' }, { value: 'Lenovo', label: 'Lenovo' },
    { value: 'HP', label: 'HP' }, { value: 'Asus', label: 'Asus' },
    { value: 'Acer', label: 'Acer' }, { value: 'Apple', label: 'Apple' },
    { value: 'Samsung', label: 'Samsung' }, { value: 'Outro', label: 'Outro' }
  ];

  const tiposOptions = [{ value: 'Notebook', label: 'Notebook' }, { value: 'Desktop', label: 'Desktop' }];
  
  const cpuOptions = [
    { value: 'Intel 8ª', label: 'Intel Core 8ª Geração' }, { value: 'Intel 9ª', label: 'Intel Core 9ª Geração' },
    { value: 'Intel 10ª', label: 'Intel Core 10ª Geração' }, { value: 'Intel 11ª', label: 'Intel Core 11ª Geração' },
    { value: 'Intel 12ª', label: 'Intel Core 12ª Geração' }, { value: 'Intel 13ª', label: 'Intel Core 13ª Geração' },
    { value: 'Intel 14ª', label: 'Intel Core 14ª Geração' },
    { value: 'AMD Ryzen 3000', label: 'AMD Ryzen Série 3000' }, { value: 'AMD Ryzen 5000', label: 'AMD Ryzen Série 5000' },
    { value: 'AMD Ryzen 7000', label: 'AMD Ryzen Série 7000' }
  ];

  const ramOptions = [
    { value: '4', label: '4 GB' }, { value: '8', label: '8 GB' },
    { value: '16', label: '16 GB' }, { value: '32', label: '32 GB' }, { value: '64', label: '64 GB' }
  ];

  const storageTipoOptions = [
    { value: 'HDD', label: 'HDD' }, { value: 'SSD SATA', label: 'SSD SATA' }, { value: 'SSD NVMe', label: 'SSD NVMe' }
  ];

  const storageGbOptions = [
    { value: '128', label: '128 GB' }, { value: '256', label: '256 GB' },
    { value: '512', label: '512 GB' }, { value: '1000', label: '1 TB' }, { value: '2000', label: '2 TB' }
  ];

  const conservacaoLabels = {
    1: 'Ruim (Defeitos graves)',
    2: 'Regular (Marcas visíveis)',
    3: 'Bom (Uso normal)',
    4: 'Ótimo (Pouco uso)',
    5: 'Perfeito (Como novo)'
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-xl font-bold text-slate-900">
          {step === 1 ? 'Especificações do Hardware' : 'Condição e Localidade'}
        </h2>
        <span className="text-sm font-medium text-accent">Passo {step} de 2</span>
      </div>

      {step === 1 && (
        <div className="space-y-4 animate-fade-in">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Select label="Marca" options={marcasOptions} error={errors.marca?.message} {...register('marca')} />
            <Select label="Tipo" options={tiposOptions} error={errors.tipo?.message} {...register('tipo')} />
          </div>
          
          <Select label="Processador (Geração)" options={cpuOptions} error={errors.cpu_geracao?.message} {...register('cpu_geracao')} />
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Select label="Memória RAM" options={ramOptions} error={errors.ram_gb?.message} {...register('ram_gb')} />
            <Input label="Ano de Lançamento" type="number" error={errors.ano_lancamento?.message} {...register('ano_lancamento', { valueAsNumber: true })} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Select label="Tipo de Armazenamento" options={storageTipoOptions} error={errors.storage_tipo?.message} {...register('storage_tipo')} />
            <Select label="Capacidade" options={storageGbOptions} error={errors.storage_gb?.message} {...register('storage_gb')} />
          </div>

          <div className="pt-4 flex justify-end">
            <Button type="button" onClick={handleNextStep}>Próximo Passo</Button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-6 animate-fade-in">
          <div>
            <label className="text-sm font-medium text-slate-700 block mb-2">Estado de Conservação</label>
            <input 
              type="range" 
              min="1" 
              max="5" 
              step="1"
              className="w-full accent-accent cursor-pointer"
              {...register('estado_conservacao', { valueAsNumber: true })}
            />
            <div className="flex justify-between text-xs text-slate-500 mt-2">
              <span>Ruim</span>
              <span>Regular</span>
              <span>Bom</span>
              <span>Ótimo</span>
              <span>Perfeito</span>
            </div>
          </div>

          <Input label="Cidade (Opcional para ajuste de mercado local)" error={errors.cidade?.message} {...register('cidade')} />

          <div className="pt-4 flex justify-between">
            <Button type="button" variant="ghost" onClick={() => setStep(1)}>Voltar</Button>
            <Button type="submit" loading={loading} variant="primary">Estimar Preço</Button>
          </div>
        </div>
      )}
    </form>
  );
};
