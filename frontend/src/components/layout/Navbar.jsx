import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '../../store/authStore';
import { supabase } from '../../lib/supabase';

export const Navbar = () => {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  const toggleLanguage = () => {
    const newLang = i18n.language === 'pt' ? 'en' : 'pt';
    i18n.changeLanguage(newLang);
  };

  return (
    <nav className="fixed w-full z-50 bg-[#080c10]/90 backdrop-blur-md border-b border-white/5">
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        <div className="flex items-center">
          <Link to="/" className="font-display font-bold text-2xl tracking-tight transition-opacity hover:opacity-80">
            <span className="text-white">Rig</span><span className="text-accent">fy</span>
          </Link>
        </div>
        
        <div className="flex items-center gap-6">
          <Link to="/estimar" className="text-white/60 hover:text-white transition-colors duration-200 text-sm font-medium">
            {t('navbar.newEstimate')}
          </Link>
          
          {user ? (
            <>
              <Link to="/dashboard" className="text-white/60 hover:text-white transition-colors duration-200 text-sm font-medium">
                {t('navbar.dashboard')}
              </Link>
              <div className="flex items-center gap-4 ml-2 pl-6 border-l border-white/10">
                <button 
                  onClick={toggleLanguage}
                  className="w-8 h-8 rounded-lg border border-white/10 bg-white/5 text-[10px] font-bold text-white/60 hover:text-white hover:bg-white/10 transition-all flex items-center justify-center"
                >
                  {i18n.language === 'pt' ? 'EN' : 'PT'}
                </button>
                <div className="w-8 h-8 rounded-full border border-white/20 bg-primary-lighter text-white/80 flex items-center justify-center font-display font-bold text-sm">
                  {user.email?.charAt(0).toUpperCase()}
                </div>
                <button onClick={handleLogout} className="text-sm font-medium text-white/40 hover:text-red-400 transition-colors">
                  {t('common.logout')}
                </button>
              </div>
            </>
          ) : (
            <div className="flex items-center gap-4 ml-2 pl-6 border-l border-white/10">
              <button 
                onClick={toggleLanguage}
                className="w-8 h-8 rounded-lg border border-white/10 bg-white/5 text-[10px] font-bold text-white/60 hover:text-white hover:bg-white/10 transition-all flex items-center justify-center mr-2"
              >
                {i18n.language === 'pt' ? 'EN' : 'PT'}
              </button>
              <Link to="/login" className="text-white/60 hover:text-white transition-colors duration-200 text-sm font-medium">
                {t('navbar.login')}
              </Link>
              <Link to="/cadastro" className="bg-accent hover:bg-accent-hover text-black font-semibold px-5 py-2 rounded-[6px] transition-colors duration-200 text-sm">
                {t('navbar.register')}
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};
