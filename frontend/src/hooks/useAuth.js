import { useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuthStore } from '../store/authStore';

export const useAuth = () => {
  const { setUser, clearUser } = useAuthStore();

  useEffect(() => {
    let isMounted = true;
    
    // Verificar sessão atual inicial
    const checkInitialSession = async () => {
      // Pequeno delay para evitar o erro de "issued in the future"
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      try {
        const { data: { session }, error } = await supabase.auth.getSession();
        if (!isMounted) return;
        
        if (session) {
          console.log("Session found in getSession");
          setUser(session.user, session);
        } else {
          if (error) console.error("Error getting initial session:", error);
          
          // Se não houver sessão e não houver token pendente (hash ou query), limpa o estado
          const hasToken = window.location.hash.includes('access_token=') || 
                           window.location.search.includes('code=');
                           
          if (!hasToken) {
            clearUser();
          }
        }
      } catch (err) {
        console.error("Unexpected error in checkInitialSession:", err);
        if (isMounted) clearUser();
      }
    };

    checkInitialSession();

    // Fallback: Se em 3 segundos ainda estiver carregando mas tiver token, tenta forçar
    const fallbackTimeout = setTimeout(async () => {
      if (!isMounted) return;
      const { user, loading } = useAuthStore.getState();
      const hasToken = window.location.hash.includes('access_token=') || 
                       window.location.search.includes('code=');
      
      if (loading && !user && hasToken) {
        console.log("Fallback logic triggered - checking session again...");
        const { data: { session } } = await supabase.auth.getSession();
        if (session) {
          setUser(session.user, session);
        } else {
          console.error("Auth fallback: No session found, clearing loading state.");
          clearUser();
        }
      }
    }, 5000);

    // Escutar mudanças de autenticação
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!isMounted) return;
      
      console.log("Auth Event:", event, session ? "Session: YES" : "Session: NO");

      if (session) {
        setUser(session.user, session);
      } else if (event === 'SIGNED_OUT') {
        clearUser();
      } else if (event === 'INITIAL_SESSION') {
        const hasHashToken = window.location.hash.includes('access_token=');
        const hasCodeParam = window.location.search.includes('code=');
        if (!hasHashToken && !hasCodeParam) {
          clearUser();
        }
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
      clearTimeout(fallbackTimeout);
    };
  }, [setUser, clearUser]);
};
