import { NavLink } from 'react-router-dom'
import { useAuthStore } from '@/stores/authStore'

const linkClass = ({ isActive }: { isActive: boolean }) =>
  [
    'rounded-md px-3 py-2 text-sm font-medium transition-colors min-h-10 inline-flex items-center',
    isActive
      ? 'bg-zinc-100 text-zinc-900'
      : 'text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900',
  ].join(' ')

const mobileLinkClass = ({ isActive }: { isActive: boolean }) =>
  [
    'block rounded-md px-3 py-2.5 text-sm font-medium min-h-10',
    isActive
      ? 'bg-zinc-100 text-zinc-900'
      : 'text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900',
  ].join(' ')

interface NavItemsProps {
  onNavigate?: () => void
  mobile?: boolean
}

export function NavItems({ onNavigate, mobile = false }: NavItemsProps) {
  const isAdmin = useAuthStore((s) => s.role === 'ADMIN')
  const cls = mobile ? mobileLinkClass : linkClass

  return (
    <>
      <NavLink to="/books" className={cls} onClick={onNavigate}>
        书架
      </NavLink>
      {!isAdmin && (
        <NavLink to="/borrows/mine" className={cls} onClick={onNavigate}>
          我的借阅
        </NavLink>
      )}
      {isAdmin && (
        <>
          <NavLink to="/admin/books" end className={cls} onClick={onNavigate}>
            图书管理
          </NavLink>
          <NavLink to="/admin/borrows" className={cls} onClick={onNavigate}>
            全部借阅
          </NavLink>
          <NavLink to="/admin/books/deleted" className={cls} onClick={onNavigate}>
            已删图书
          </NavLink>
        </>
      )}
    </>
  )
}
