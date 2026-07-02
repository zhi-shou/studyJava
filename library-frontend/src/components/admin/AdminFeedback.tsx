import type { ReactNode } from 'react'
import { adminCard, adminSecondaryBtn } from '@/lib/adminUi'

export function AdminToast({ message }: { message: string }) {
  return (
    <p
      className="rounded-md border border-emerald-700/15 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
      role="status"
    >
      {message}
    </p>
  )
}

export function AdminLoading({ embedded = false }: { embedded?: boolean }) {
  const body = (
    <p className="text-sm text-amber-950/50" aria-busy="true">
      加载中…
    </p>
  )

  if (embedded) {
    return <div className="flex items-center justify-center px-4 py-14">{body}</div>
  }

  return (
    <div className={`${adminCard} flex items-center justify-center px-6 py-16`}>{body}</div>
  )
}

export function AdminError({
  onRetry,
  embedded = false,
}: {
  onRetry: () => void
  embedded?: boolean
}) {
  const body = (
    <>
      <p className="text-sm text-red-700/90">加载失败，请稍后重试</p>
      <button type="button" onClick={onRetry} className={`${adminSecondaryBtn} mt-3`}>
        重试
      </button>
    </>
  )

  if (embedded) {
    return <div className="px-4 py-10 text-center">{body}</div>
  }

  return <div className={`${adminCard} p-8 text-center`}>{body}</div>
}

export function AdminEmpty({
  message,
  embedded = false,
}: {
  message: ReactNode
  embedded?: boolean
}) {
  if (embedded) {
    return (
      <div className="px-4 py-14 text-center">
        <div className="text-sm text-amber-950/45">{message}</div>
      </div>
    )
  }

  return (
    <div className={`${adminCard} px-6 py-16 text-center`}>
      <div className="text-sm text-amber-950/45">{message}</div>
    </div>
  )
}
