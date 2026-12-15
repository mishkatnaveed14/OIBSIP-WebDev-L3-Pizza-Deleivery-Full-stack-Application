import { create } from "zustand";
const syncHtmlClass = (theme) => {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  if (theme === "dark") {
    root.classList.add("dark");
  } else {
    root.classList.remove("dark");
  }
};
const useThemeStore = create((set) => ({
  theme: "light",
  backendReachable: null,
  demoCatalogMode: false,
  toggleTheme: () => set((state) => {
    const next = state.theme === "light" ? "dark" : "light";
    syncHtmlClass(next);
    return { theme: next };
  }),
  setTheme: (theme) => {
    syncHtmlClass(theme);
    set({ theme });
  },
  setBackendReachable: (backendReachable) => set({ backendReachable }),
  setDemoCatalogMode: (demoCatalogMode) => set({ demoCatalogMode })
}));
export {
  useThemeStore
};
