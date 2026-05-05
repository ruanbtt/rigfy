import { useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuthStore } from '../store/authStore';

export const useAuth = () => {
  const { setUser, clearUser } = useAuthStore();

  useEffect(() => {
    let isMounted = true;

    const initializeAuth = async () => {
      try {
        // getSession() automaticamente espera pela resolução de tokens na URL
        const { data: { session }, error } = await supabase.auth.getSession();
        
        if (!isMounted) return;

        if (error) {
          console.error("Auth error:", error);
          clearUser();
          return;
        }

        if (session) {
          setUser(session.user, session);
        } else {
          clearUser();
        }
      } catch (err) {
        console.error("Unexpected auth error:", err);
        if (isMounted) clearUser();
      }
    };

    initializeAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!isMounted) return;
      
      console.log("Auth Event:", event, session ? "Session: YES" : "Session: NO");

      if (session) {
        setUser(session.user, session);
      } else if (event === 'SIGNED_OUT') {
        clearUser();
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, [setUser, clearUser]);
};
