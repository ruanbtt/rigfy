import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useAuth } from './hooks/useAuth';

// Pages
import { Home } from './pages/Home';
import { Estimar } from './pages/Estimar';
import { Dashboard } from './pages/Dashboard';
import { Login } from './pages/Login';
import { Cadastro } from './pages/Cadastro';
import { NotFound } from './pages/NotFound';

// Components
import { ProtectedRoute } from './components/auth/ProtectedRoute';

function App() {
  // Inicializa o listener de autenticação do Supabase
  useAuth();

  return (
    <BrowserRouter>
      <Toaster position="top-right" />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/estimar" element={<Estimar />} />
        <Route path="/login" element={<Login />} />
        <Route path="/cadastro" element={<Cadastro />} />
        
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<Dashboard />} />
        </Route>
        
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
