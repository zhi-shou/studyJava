import type { ReactNode } from 'react'
import { adminCard } from '@/lib/adminUi'

interface AdminPanelProps {
  children: ReactNode
  className?: string
}

export function AdminPanel({ children, className = '' }: AdminPanelProps) {
  return <div className={`${adminCard} ${className}`.trim()}>{children}</div>
}

interface AdminListPanelProps {
  toolbar?: ReactNode
  footer?: ReactNode
  children: ReactNode
  className?: string
}

/** 搜索/筛选 + 列表同一块面板，避免上下两块大圆角卡片 */
export function AdminListPanel({ toolbar, footer, children, className = '' }: AdminListPanelProps) {
  return (
    <div className={`${adminCard} ${className}`.trim()}>
      {toolbar != null && (
        <div className="flex flex-col gap-2 border-b border-amber-900/10 bg-amber-900/[0.02] px-4 py-2.5 sm:flex-row sm:items-center sm:gap-3">
          {toolbar}
        </div>
      )}
      <div className="min-h-0">{children}</div>
      {footer != null && (
        <div className="border-t border-amber-900/10 bg-amber-900/[0.02] px-4 py-2.5">{footer}</div>
      )}
    </div>
  )
}
