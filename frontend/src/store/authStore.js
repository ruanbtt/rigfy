import { create } from 'zustand';

export const useAuthStore = create((set) => ({
  user: null,
  session: null,
  loading: true,
  setLoading: (loading) => set({ loading }),
  setUser: (user, session) => set({ user, session, loading: false }),
  clearUser: () => set({ user: null, session: null, loading: false }),
}));
