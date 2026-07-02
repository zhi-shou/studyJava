import { useAuthStore } from '@/stores/authStore'

type AuthDisplayFields = {
  displayName: string | null
  username: string | null
  role: 'ADMIN' | 'READER' | null
}

export function resolveDisplayName({
  displayName,
  username,
  role,
}: AuthDisplayFields): string | null {
  if (displayName) return displayName
  if (role === 'ADMIN') return '管理员'
  return username
}

export function useDisplayName(): string | null {
  return useAuthStore((s) =>
    resolveDisplayName({
      displayName: s.displayName,
      username: s.username,
      role: s.role,
    }),
  )
}
