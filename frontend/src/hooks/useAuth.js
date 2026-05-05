import { useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuthStore } from '../store/authStore';

export const useAuth = () => {
  const { setUser, clearUser } = useAuthStore();

  useEffect(() => {
    let isMounted = true;
    
    // Obter sessão inicial
    supabase.auth.getSession().then(({ data: { session }, error }) => {
      if (!isMounted) return;
      if (error) {
        console.error('Error fetching session:', error);
        clearUser();
        return;
      }
      if (session) {
        setUser(session.user, session);
      } else {
        // Evita cancelar o loading prematuramente se o Supabase ainda estiver processando o token da URL
        if (!window.location.hash.includes('access_token=')) {
          clearUser();
        }
      }
    });

    // Escutar mudanças de autenticação
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!isMounted) return;
      if (session) {
        setUser(session.user, session);
      } else {
        clearUser();
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, [setUser, clearUser]);
};
