import { Link, NavLink } from 'react-router-dom'
import { AdminNotificationBell } from '@/components/admin/AdminNotificationBell'
import { useDisplayName } from '@/lib/displayName'
import { headerBg, warmBorder } from '@/lib/theme'
import { useAuthStore } from '@/stores/authStore'

const linkClass =
  'inline-flex min-h-9 items-center rounded-md px-3 text-sm font-medium text-neutral-600 transition-colors hover:bg-amber-900/5 hover:text-neutral-900'

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  [
    linkClass,
    isActive ? 'bg-amber-900/8 text-neutral-900 ring-1 ring-amber-900/10' : '',
  ].join(' ')

export function ImmersiveHeader() {
  const displayName = useDisplayName()
  const isAdmin = useAuthStore((s) => s.role === 'ADMIN')
  const logout = useAuthStore((s) => s.logout)

  return (
    <header
      className={`sticky top-0 z-30 border-b ${warmBorder} ${headerBg} backdrop-blur-md`}
      style={{ paddingTop: 'var(--safe-top)' }}
    >
      <div className="flex h-14 items-center justify-between gap-3 px-4 sm:px-6">
        <Link to="/books" className="text-base font-semibold tracking-wide text-neutral-900 sm:text-lg">
          夜间图书馆
        </Link>

        <div className="flex items-center gap-2 sm:gap-3">
          {displayName && (
            <Link
              to="/profile"
              className="hidden max-w-[7rem] truncate text-sm text-neutral-500 hover:text-neutral-800 sm:inline"
            >
              {displayName}
            </Link>
          )}
          {!isAdmin && (
            <>
              <NavLink to="/books" className={navLinkClass}>
                书架
              </NavLink>
              <NavLink to="/borrows/mine" className={navLinkClass}>
                我的借阅
              </NavLink>
            </>
          )}
          {isAdmin && (
            <>
              <AdminNotificationBell />
              <Link to="/admin/books/deleted" className={`${linkClass} hidden sm:inline-flex`}>
                已删图书
              </Link>
              <Link to="/admin/borrows" className={linkClass}>
                全部借阅
              </Link>
              <Link to="/admin/books" className={linkClass}>
                管理图书
              </Link>
            </>
          )}
          <button type="button" onClick={logout} className={linkClass}>
            退出
          </button>
        </div>
      </div>
    </header>
  )
}
