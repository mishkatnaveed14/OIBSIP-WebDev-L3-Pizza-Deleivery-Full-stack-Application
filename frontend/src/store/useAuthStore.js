import { create } from "zustand";
const useAuthStore = create((set) => ({
  user: null,
  token: null,
  isLoading: false,
  setAuth: (user, token) => set({ user, token }),
  setUser: (user) => set({ user }),
  setLoading: (isLoading) => set({ isLoading }),
  logout: () => set({ user: null, token: null })
}));
export {
  useAuthStore
};
