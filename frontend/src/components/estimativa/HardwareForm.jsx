import React, { useState, useRef } from 'react';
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
  cidade: z.string().min(2, 'Informe a cidade').optional(),
});

export const HardwareForm = ({ onSubmit, loading }) => {
  const [step, setStep] = useState(1);
  const [aiLoading, setAiLoading] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const fileInputRef = useRef(null);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  
  const { register, handleSubmit, trigger, setValue, formState: { errors } } = useHookForm({
    resolver: zodResolver(schema),
    defaultValues: {
      estado_conservacao: 3,
      ano_lancamento: 2020,
      cidade: ''
    }
  });

  const startCamera = async () => {
    setShowCamera(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (videoRef.current) videoRef.current.srcObject = stream;
    } catch (err) {
      alert("Erro ao acessar câmera.");
      setShowCamera(false);
    }
  };

  const stopCamera = () => {
    if (videoRef.current?.srcObject) {
      videoRef.current.srcObject.getTracks().forEach(track => track.stop());
    }
    setShowCamera(false);
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext('2d');
      canvasRef.current.width = videoRef.current.videoWidth;
      canvasRef.current.height = videoRef.current.videoHeight;
      context.drawImage(videoRef.current, 0, 0);
      canvasRef.current.toBlob(blob => {
        stopCamera();
        sendImageToAI(blob);
      }, 'image/jpeg');
    }
  };

  const sendImageToAI = async (imageBlob) => {
    const webhookUrl = import.meta.env.VITE_AI_WEBHOOK_URL;
    
    if (!webhookUrl) {
      console.warn("AI Webhook URL not configured. Fill VITE_AI_WEBHOOK_URL in .env");
      // Fallback: Show message to user or just skip
      return;
    }

    setAiLoading(true);
    try {
      const formData = new FormData();
      formData.append('image', imageBlob, 'hardware_spec.jpg');

      const response = await fetch(webhookUrl, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) throw new Error('Falha na análise da IA');

      const data = await response.json();
      
      // Expected JSON format: { brand, type, cpu, ram, year }
      if (data.brand) setValue('marca', data.brand);
      if (data.type) setValue('tipo', data.type);
      if (data.cpu) setValue('cpu_geracao', data.cpu);
      if (data.ram) setValue('ram_gb', data.ram.toString());
      if (data.year) setValue('ano_lancamento', parseInt(data.year));

    } catch (error) {
      console.error("AI Analysis Error:", error);
    } finally {
      setAiLoading(false);
    }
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

  return (
    <div className="space-y-6">
      {step === 1 && !showCamera && (
        <div className="bg-accent/5 border border-accent/20 rounded-2xl p-6 text-center animate-fade-in">
          <div className="max-w-xs mx-auto">
            <div className="mb-3 flex justify-center">
              <div className="w-12 h-12 bg-accent/10 rounded-full flex items-center justify-center text-accent">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
            </div>
            <h3 className="text-sm font-semibold text-slate-900 mb-1">Preencher via foto ou print?</h3>
            <p className="text-xs text-slate-500 mb-4">A nossa IA analisará as configurações para você.</p>
            
            <div className="grid grid-cols-2 gap-3">
              <Button type="button" variant="outline" size="sm" onClick={() => fileInputRef.current.click()} loading={aiLoading} className="text-xs">
                {aiLoading ? 'Analisando...' : 'Upload print'}
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={startCamera} className="text-xs">
                Tirar foto
              </Button>
            </div>
            
            <input type="file" accept="image/*" className="hidden" ref={fileInputRef} onChange={(e) => sendImageToAI(e.target.files[0])} />
          </div>
        </div>
      )}

      {showCamera && (
        <div className="bg-black rounded-2xl overflow-hidden relative aspect-video animate-fade-in">
          <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
          <canvas ref={canvasRef} className="hidden" />
          <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-4">
            <Button type="button" variant="ghost" onClick={stopCamera} className="bg-white/10 text-white hover:bg-white/20">Cancelar</Button>
            <button onClick={capturePhoto} className="w-12 h-12 rounded-full border-4 border-white bg-accent shadow-lg active:scale-95 transition-transform" />
          </div>
        </div>
      )}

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
              <Button type="button" onClick={async () => {
                if (await trigger(['marca', 'tipo', 'cpu_geracao', 'ram_gb', 'storage_tipo', 'storage_gb', 'ano_lancamento'])) setStep(2);
              }}>Próximo Passo</Button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6 animate-fade-in">
            <div>
              <label className="text-sm font-medium text-slate-700 block mb-2">Estado de Conservação</label>
              <input type="range" min="1" max="5" step="1" className="w-full accent-accent cursor-pointer" {...register('estado_conservacao', { valueAsNumber: true })} />
              <div className="flex justify-between text-xs text-slate-500 mt-2">
                <span>Ruim</span><span>Regular</span><span>Bom</span><span>Ótimo</span><span>Perfeito</span>
              </div>
            </div>
            <Input label="Cidade (Opcional)" error={errors.cidade?.message} {...register('cidade')} />
            <div className="pt-4 flex justify-between">
              <Button type="button" variant="ghost" onClick={() => setStep(1)}>Voltar</Button>
              <Button type="submit" loading={loading} variant="primary">Estimar Preço</Button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
};
