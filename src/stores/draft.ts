import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { empty, type Quote } from "../validations/quote";
export const useDraft = create(
  persist<{ data: Quote; save: (data: Quote) => void }>(
    (set) => ({ data: empty, save: (data) => set({ data }) }),
    {
      name: "kraf-borrador",
      storage: createJSONStorage(() => sessionStorage),
      partialize: (s) => ({ ...s, data: { ...s.data, idea: "" } }),
    },
  ),
);
