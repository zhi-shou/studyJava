import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useDisplayName } from '@/lib/displayName'
import { useAuthStore } from '@/stores/authStore'
import { NavItems } from '@/components/layout/NavItems'
import { MobileNav } from '@/components/layout/MobileNav'

export function AppHeader() {
  const [menuOpen, setMenuOpen] = useState(false)
  const displayName = useDisplayName()
  const logout = useAuthStore((s) => s.logout)

  return (
    <>
      <header
        className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur"
        style={{ paddingTop: 'var(--safe-top)' }}
      >
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100 lg:hidden"
              aria-label="打开菜单"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(true)}
            >
              <span className="text-xl leading-none">☰</span>
            </button>
            <Link to="/books" className="text-lg font-semibold text-slate-900">
              图书馆
            </Link>
          </div>

          <nav className="hidden items-center gap-1 lg:flex">
            <NavItems />
          </nav>

          <div className="flex items-center gap-2">
            {displayName && (
              <span className="hidden max-w-[8rem] truncate text-sm text-slate-600 sm:inline">
                {displayName}
              </span>
            )}
            <button
              type="button"
              onClick={logout}
              className="inline-flex min-h-11 items-center rounded-lg px-3 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              退出
            </button>
          </div>
        </div>
      </header>

      <MobileNav open={menuOpen} onClose={() => setMenuOpen(false)} />
    </>
  )
}
