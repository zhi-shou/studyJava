import { Outlet } from 'react-router-dom'

/** 认证页全屏容器；具体布局由 LoginPage 等子页面负责 */
export function AuthLayout() {
  return (
    <div
      className="min-h-dvh"
      style={{
        paddingTop: 'var(--safe-top)',
        paddingBottom: 'var(--safe-bottom)',
      }}
    >
      <Outlet />
    </div>
  )
}
