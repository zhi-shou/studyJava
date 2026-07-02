import type { ReactNode } from 'react'

interface AdminPageShellProps {
  title: string
  description?: ReactNode
  actions?: ReactNode
  children: ReactNode
}

export function AdminPageShell({ title, description, actions, children }: AdminPageShellProps) {
  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-amber-800/55">
            管理台
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-neutral-900">{title}</h1>
          {description != null && (
            <div className="mt-2 text-sm leading-relaxed text-neutral-500">{description}</div>
          )}
        </div>
        {actions != null && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </header>
      {children}
    </div>
  )
}
