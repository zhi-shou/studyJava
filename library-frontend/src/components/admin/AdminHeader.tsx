import { Link, NavLink } from 'react-router-dom'
import { AdminNotificationBell } from '@/components/admin/AdminNotificationBell'
import { useDisplayName } from '@/lib/displayName'
import { useAuthStore } from '@/stores/authStore'

const tabClass = ({ isActive }: { isActive: boolean }) =>
  [
    'inline-flex min-h-9 items-center rounded-md px-3 text-sm font-medium transition-colors',
    isActive
      ? 'bg-amber-900/8 text-amber-950 ring-1 ring-amber-900/10'
      : 'text-neutral-600 hover:bg-amber-900/5 hover:text-neutral-900',
  ].join(' ')

export function AdminHeader() {
  const displayName = useDisplayName()
  const logout = useAuthStore((s) => s.logout)

  return (
    <header
      className="sticky top-0 z-40 border-b border-amber-900/10 bg-[#faf7f2]/95 backdrop-blur-md"
      style={{ paddingTop: 'var(--safe-top)' }}
    >
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-4 sm:gap-6">
          <Link
            to="/books"
            className="shrink-0 text-sm font-semibold tracking-wide text-neutral-900 sm:text-base"
          >
            夜间图书馆
          </Link>
          <span className="hidden h-4 w-px bg-amber-900/15 sm:block" aria-hidden />
          <nav className="hidden items-center gap-1 lg:flex">
            <NavLink to="/admin/books" end className={tabClass}>
              图书管理
            </NavLink>
            <NavLink to="/admin/borrows" className={tabClass}>
              全部借阅
            </NavLink>
            <NavLink to="/admin/categories" className={tabClass}>
              分类管理
            </NavLink>
            <NavLink to="/admin/users" className={tabClass}>
              用户管理
            </NavLink>
            <NavLink to="/admin/reviews" className={tabClass}>
              评论管理
            </NavLink>
            <NavLink to="/admin/audit" className={tabClass}>
              审计日志
            </NavLink>
            <NavLink to="/admin/books/deleted" className={tabClass}>
              已删图书
            </NavLink>
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <AdminNotificationBell />
          {displayName && (
            <Link
              to="/profile"
              className="hidden max-w-[8rem] truncate text-sm text-neutral-500 hover:text-neutral-800 sm:inline"
            >
              {displayName}
            </Link>
          )}
          <Link
            to="/books"
            className="hidden min-h-9 items-center rounded-md px-3 text-sm text-neutral-600 transition-colors hover:bg-amber-900/5 hover:text-neutral-900 sm:inline-flex"
          >
            书架
          </Link>
          <button
            type="button"
            onClick={logout}
            className="inline-flex min-h-9 items-center rounded-md px-3 text-sm text-neutral-600 transition-colors hover:bg-amber-900/5 hover:text-neutral-900"
          >
            退出
          </button>
        </div>
      </div>

      <nav className="flex gap-1 overflow-x-auto border-t border-amber-900/10 px-4 py-2 lg:hidden">
        <NavLink to="/admin/books" end className={tabClass}>
          图书
        </NavLink>
        <NavLink to="/admin/borrows" className={tabClass}>
          借阅
        </NavLink>
        <NavLink to="/admin/categories" className={tabClass}>
          分类
        </NavLink>
        <NavLink to="/admin/users" className={tabClass}>
          用户
        </NavLink>
        <NavLink to="/admin/reviews" className={tabClass}>
          评论
        </NavLink>
        <NavLink to="/admin/audit" className={tabClass}>
          审计
        </NavLink>
        <NavLink to="/admin/books/deleted" className={tabClass}>
          已删
        </NavLink>
      </nav>
    </header>
  )
}
