import { Link, NavLink, Outlet } from 'react-router-dom'
import { appSidebarLink } from '@/lib/appUi'
import { useDisplayName } from '@/lib/displayName'
import { useAuthStore } from '@/stores/authStore'

function TopNav() {
  const isAdmin = useAuthStore((s) => s.role === 'ADMIN')
  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `${appSidebarLink(isActive)} shrink-0 whitespace-nowrap`

  return (
    <nav
      className="flex min-w-0 flex-1 items-center gap-0.5 overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      aria-label="主导航"
    >
      <NavLink to="/books" className={linkClass}>
        书架
      </NavLink>
      {!isAdmin && (
        <NavLink to="/borrows/mine" className={linkClass}>
          我的借阅
        </NavLink>
      )}
      {isAdmin && (
        <>
          <NavLink to="/admin/books" end className={linkClass}>
            图书管理
          </NavLink>
          <NavLink to="/admin/borrows" className={linkClass}>
            全部借阅
          </NavLink>
          <NavLink to="/admin/books/deleted" className={linkClass}>
            已删图书
          </NavLink>
        </>
      )}
    </nav>
  )
}

export function AppShell() {
  const displayName = useDisplayName()
  const logout = useAuthStore((s) => s.logout)

  return (
    <div className="theme-app flex min-h-dvh flex-col bg-black">
      <header
        className="sticky top-0 z-30 shrink-0 border-b border-zinc-800 bg-black/95 backdrop-blur-sm"
        style={{ paddingTop: 'var(--safe-top)' }}
      >
        <div className="flex h-14 items-center gap-3 px-4 sm:gap-4 sm:px-6">
          <Link to="/books" className="flex shrink-0 items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-amber-600 text-xs font-bold text-white">
              图
            </span>
            <span className="hidden font-semibold tracking-tight text-zinc-100 sm:inline">
              图书馆
            </span>
          </Link>

          <TopNav />

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            {displayName && (
              <span className="hidden max-w-[7rem] truncate text-sm text-zinc-400 md:inline">
                {displayName}
              </span>
            )}
            <button
              type="button"
              onClick={logout}
              className="rounded-md px-2.5 py-1.5 text-sm text-zinc-400 transition-colors hover:bg-zinc-900 hover:text-zinc-100"
            >
              退出
            </button>
          </div>
        </div>
      </header>

      <main className="flex min-h-0 flex-1 flex-col overflow-auto bg-black">
        <Outlet />
      </main>
    </div>
  )
}
