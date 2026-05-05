import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { supabase } from '../lib/supabase';
import { useAuthStore } from '../store/authStore';
import { Input } from '../components/ui/Input';
import toast from 'react-hot-toast';

export const Login = () => {
  const { user } = useAuthStore();
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      navigate('/dashboard', { replace: true });
    }
  }, [user, navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    setLoading(false);

    if (error) {
      toast.error('Error signing in: ' + error.message);
    } else {
      toast.success('Successfully logged in!');
      navigate('/dashboard');
    }
  };

  const handleGoogleLogin = async () => {
    setGoogleLoading(true);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/dashboard`,
        flowType: 'implicit'
      }
    });

    if (error) {
      toast.error('Error with Google login: ' + error.message);
      setGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-primary tech-grid-horizontal py-12 px-4 sm:px-6 lg:px-8 selection:bg-accent selection:text-black">
      <div className="max-w-[400px] w-full glass-card p-10 rounded-2xl relative">
        <div className="absolute inset-0 bg-radial-glow opacity-50 rounded-2xl pointer-events-none"></div>
        
        <div className="relative z-10">
          <div className="text-center mb-10">
            <Link to="/" className="inline-block font-display font-bold text-2xl tracking-tight mb-6 transition-opacity hover:opacity-80">
              <span className="text-white">Rig</span><span className="text-accent">fy</span>
            </Link>
            <h2 className="text-2xl font-display font-semibold text-white">{t('login.welcome')}</h2>
            <p className="text-white/40 text-sm mt-2 font-light">{t('login.subtitle')}</p>
          </div>
          
          <form className="space-y-5" onSubmit={handleLogin}>
            <div>
              <label className="block text-xs font-medium text-white/60 mb-1.5 uppercase tracking-wider">{t('login.email')}</label>
              <input 
                type="email" 
                required 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-primary-light border border-white/10 rounded-lg px-4 py-3 text-white placeholder-white/20 focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/50 transition-all text-sm font-light"
                placeholder="name@company.com"
              />
            </div>
            
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="block text-xs font-medium text-white/60 uppercase tracking-wider">{t('login.password')}</label>
                <a href="#" className="text-xs text-accent hover:text-accent-hover transition-colors">{t('login.forgotPassword')}</a>
              </div>
              <input 
                type="password" 
                required 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-primary-light border border-white/10 rounded-lg px-4 py-3 text-white placeholder-white/20 focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/50 transition-all text-sm font-light"
                placeholder="••••••••"
              />
            </div>

            <button 
              type="submit" 
              disabled={loading || googleLoading}
              className="w-full bg-white hover:bg-surface text-black font-semibold py-3 px-4 rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed mt-2"
            >
              {loading ? t('common.loading') : t('login.signIn')}
            </button>
          </form>

          <div className="mt-6 flex items-center justify-between">
            <span className="border-b border-white/10 w-1/5 lg:w-1/4"></span>
            <span className="text-xs text-center text-white/40 uppercase tracking-wider">{t('login.orContinueWith')}</span>
            <span className="border-b border-white/10 w-1/5 lg:w-1/4"></span>
          </div>

          <div className="mt-6">
            <button
              onClick={handleGoogleLogin}
              disabled={loading || googleLoading}
              className="w-full flex items-center justify-center gap-3 bg-primary-light hover:bg-white/[0.05] border border-white/10 text-white font-medium py-3 px-4 rounded-lg transition-all duration-200 disabled:opacity-50"
            >
              {googleLoading ? (
                <span className="text-sm">{t('common.loading')}</span>
              ) : (
                <>
                  <svg className="w-5 h-5" viewBox="0 0 24 24">
                    <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                    <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                    <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                    <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                  </svg>
                  <span className="text-sm">{t('login.google')}</span>
                </>
              )}
            </button>
          </div>

          <p className="mt-8 text-center text-sm text-white/40 font-light">
            {t('login.noAccount')}{' '}
            <Link to="/cadastro" className="font-medium text-accent hover:text-accent-hover transition-colors">
              {t('login.signUp')}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
