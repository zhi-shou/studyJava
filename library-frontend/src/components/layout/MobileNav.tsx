import { NavItems } from '@/components/layout/NavItems'

interface MobileNavProps {
  open: boolean
  onClose: () => void
}

export function MobileNav({ open, onClose }: MobileNavProps) {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <button
        type="button"
        aria-label="关闭菜单"
        className="absolute inset-0 bg-slate-900/40"
        onClick={onClose}
      />
      <nav
        className="absolute right-0 top-0 flex h-full w-[min(100%,20rem)] flex-col gap-2 bg-white p-4 shadow-xl"
        style={{ paddingTop: 'calc(1rem + var(--safe-top))' }}
      >
        <div className="mb-2 flex items-center justify-between">
          <span className="text-lg font-semibold text-slate-900">菜单</span>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100"
            aria-label="关闭"
          >
            ✕
          </button>
        </div>
        <div className="flex flex-col gap-1">
          <NavItems mobile onNavigate={onClose} />
        </div>
      </nav>
    </div>
  )
}
