import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';

export const NotFound = () => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-surface text-center px-4">
      <h1 className="text-6xl font-bold text-primary mb-4">404</h1>
      <p className="text-xl text-slate-600 mb-8">Página não encontrada</p>
      <Link to="/">
        <Button>Voltar para o Início</Button>
      </Link>
    </div>
  );
};
