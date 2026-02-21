import { create } from "zustand";

export const useThemeStore = create((set) => ({
  theme: localStorage.getItem("zedchat-theme") || "coffee",
  setTheme: (theme) => {
    localStorage.setItem("zedchat-theme", theme);
    set({ theme });
  },
}));
