import { useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuthStore } from '../store/authStore';

export const useAuth = () => {
  const { setUser, clearUser } = useAuthStore();

  useEffect(() => {
    let isMounted = true;
    
    // Identificar se a página atual carregou como um retorno do Google
    const hasHashToken = window.location.hash.includes('access_token=');
    const hasCodeParam = window.location.search.includes('code=');
    const isOAuthCallback = hasHashToken || hasCodeParam;
    
    console.log("[Auth] Mount - URL Hash:", window.location.hash);
    console.log("[Auth] Mount - URL Search:", window.location.search);
    console.log("[Auth] isOAuthCallback?", isOAuthCallback);

    const initializeAuth = async () => {
      try {
        const { data: { session }, error } = await supabase.auth.getSession();
        console.log("[Auth] getSession result:", session ? "TEM SESSÃO" : "SESSÃO NULA", error || "");
        
        if (!isMounted) return;

        if (session) {
          setUser(session.user, session);
        } else if (!isOAuthCallback) {
          // Só limpa o usuário se NÃO estivermos no meio de um callback do Google
          console.log("[Auth] Sem sessão e não é callback. Limpando usuário.");
          clearUser();
        } else {
           console.log("[Auth] É callback! Ignorando clearUser e aguardando Supabase resolver...");
        }
      } catch (err) {
        console.error("Unexpected auth error:", err);
        if (isMounted && !isOAuthCallback) clearUser();
      }
    };

    initializeAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!isMounted) return;
      
      console.log("[Auth] Evento Disparado:", event, session ? "Sessão Válida" : "Sem Sessão");

      if (session) {
        setUser(session.user, session);
      } else if (event === 'SIGNED_OUT') {
        console.log("[Auth] Recebeu SIGNED_OUT, limpando usuário...");
        clearUser();
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, [setUser, clearUser]);
};
