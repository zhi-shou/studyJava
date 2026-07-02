import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { logoutSession } from '@/api/auth'
import { clearCategoriesCache } from '@/lib/categoriesCache'
import { resolveDisplayName } from '@/lib/displayName'
import { queryClient } from '@/lib/queryClient'
import type { LoginResponse } from '@/types/api'

interface AuthState {
  token: string | null
  refreshToken: string | null
  userId: number | null
  username: string | null
  displayName: string | null
  role: 'ADMIN' | 'READER' | null
  readerId: number | null
  setAuth: (response: LoginResponse) => void
  updateTokens: (token: string, refreshToken?: string) => void
  setDisplayName: (displayName: string) => void
  logout: () => void
  isAuthenticated: () => boolean
  isAdmin: () => boolean
  isReader: () => boolean
}

const initialState = {
  token: null,
  refreshToken: null,
  userId: null,
  username: null,
  displayName: null,
  role: null as AuthState['role'],
  readerId: null,
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      ...initialState,
      setAuth: (response) =>
        set({
          token: response.token,
          refreshToken: response.refreshToken,
          userId: response.userId,
          username: response.username,
          displayName:
            response.displayName ??
            resolveDisplayName({
              displayName: null,
              username: response.username,
              role: response.role,
            }),
          role: response.role,
          readerId: response.readerId,
        }),
      updateTokens: (token, refreshToken) =>
        set((state) => ({
          token,
          refreshToken: refreshToken ?? state.refreshToken,
        })),
      setDisplayName: (displayName) => set({ displayName }),
      logout: () => {
        const refreshToken = get().refreshToken
        void logoutSession(refreshToken)
        set({ ...initialState })
        clearCategoriesCache()
        queryClient.clear()
      },
      isAuthenticated: () => !!get().token,
      isAdmin: () => get().role === 'ADMIN',
      isReader: () => get().role === 'READER' && get().readerId != null,
    }),
    {
      name: 'library-auth',
      partialize: (state) => ({
        token: state.token,
        refreshToken: state.refreshToken,
        userId: state.userId,
        username: state.username,
        displayName: state.displayName,
        role: state.role,
        readerId: state.readerId,
      }),
    },
  ),
)
