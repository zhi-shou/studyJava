import { adminSecondaryBtn } from '@/lib/adminUi'

interface PaginationProps {
  page: number
  totalPages: number
  total: number
  onPageChange: (page: number) => void
  disabled?: boolean
  variant?: 'default' | 'admin'
}

export function Pagination({
  page,
  totalPages,
  total,
  onPageChange,
  disabled = false,
  variant = 'default',
}: PaginationProps) {
  if (totalPages <= 1) return null

  const isAdmin = variant === 'admin'
  const btnClass = isAdmin
    ? `${adminSecondaryBtn} !min-h-9 !px-3 !text-sm`
    : 'min-h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50'
  const metaClass = isAdmin ? 'text-sm text-neutral-500' : 'text-sm text-slate-500'
  const pageClass = isAdmin
    ? 'min-w-[5rem] text-center text-sm tabular-nums text-neutral-600'
    : 'min-w-[5rem] text-center text-sm text-slate-600'

  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <p className={metaClass}>共 {total} 条</p>
      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={disabled || page <= 1}
          onClick={() => onPageChange(page - 1)}
          className={btnClass}
        >
          上一页
        </button>
        <span className={pageClass}>
          {page} / {totalPages}
        </span>
        <button
          type="button"
          disabled={disabled || page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className={btnClass}
        >
          下一页
        </button>
      </div>
    </div>
  )
}
