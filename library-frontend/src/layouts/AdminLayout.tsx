import { Outlet } from 'react-router-dom'
import { AdminHeader } from '@/components/admin/AdminHeader'
import { pageShellClass, warmGlowStyle } from '@/lib/theme'

export function AdminLayout() {
  return (
    <div className={`relative flex min-h-dvh flex-col ${pageShellClass}`}>
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden
        style={warmGlowStyle}
      />

      <AdminHeader />
      <main className="relative mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <Outlet />
      </main>
    </div>
  )
}
