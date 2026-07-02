import { useEffect } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { prefetchCategories } from '@/lib/queryClient'
import { useAuthStore } from '@/stores/authStore'

export function ProtectedRoute() {
  const isAuthenticated = useAuthStore((s) => !!s.token)
  const location = useLocation()

  useEffect(() => {
    if (isAuthenticated) prefetchCategories()
  }, [isAuthenticated])

  if (!isAuthenticated) {
    const redirect = encodeURIComponent(location.pathname + location.search)
    return <Navigate to={`/login?redirect=${redirect}`} replace />
  }

  return <Outlet />
}

export function GuestRoute() {
  const isAuthenticated = useAuthStore((s) => !!s.token)

  if (isAuthenticated) {
    return <Navigate to="/books" replace />
  }

  return <Outlet />
}

export function ReaderRoute() {
  const isAdmin = useAuthStore((s) => s.role === 'ADMIN')

  if (isAdmin) {
    return <Navigate to="/books" replace />
  }

  return <Outlet />
}

export function AdminRoute() {
  const isAdmin = useAuthStore((s) => s.role === 'ADMIN')

  if (!isAdmin) {
    return <Navigate to="/books" replace />
  }

  return <Outlet />
}
