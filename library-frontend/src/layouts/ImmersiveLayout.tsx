import { Outlet } from 'react-router-dom'
import { ImmersiveHeader } from '@/components/library/ImmersiveHeader'

export function ImmersiveLayout() {
  return (
    <div className="relative flex min-h-dvh flex-col bg-[#f5f0e8] text-neutral-900">
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden
        style={{
          background:
            'radial-gradient(circle at 50% -10%, rgba(255,220,150,0.38) 0%, rgba(255,220,150,0.08) 32%, transparent 58%)',
        }}
      />
      <ImmersiveHeader />
      <main className="relative flex-1">
        <Outlet />
      </main>
    </div>
  )
}
