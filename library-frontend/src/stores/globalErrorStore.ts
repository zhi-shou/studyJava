import { create } from 'zustand'

interface GlobalErrorState {
  message: string | null
  show: (message: string) => void
  clear: () => void
}

export const useGlobalErrorStore = create<GlobalErrorState>((set) => ({
  message: null,
  show: (message) => set({ message }),
  clear: () => set({ message: null }),
}))
