import {
  clampBorrowDays,
  DEFAULT_BORROW_DAYS,
  MAX_BORROW_DAYS,
  MIN_BORROW_DAYS,
} from '@/lib/bookUtils'

interface BorrowDaysFieldProps {
  value: number
  onChange: (days: number) => void
  disabled?: boolean
}

export function BorrowDaysField({ value, onChange, disabled }: BorrowDaysFieldProps) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm text-neutral-700">借阅天数</span>
      <div className="flex items-center gap-3">
        <input
          type="number"
          min={MIN_BORROW_DAYS}
          max={MAX_BORROW_DAYS}
          value={value}
          disabled={disabled}
          onChange={(e) => {
            const raw = Number(e.target.value)
            onChange(Number.isFinite(raw) ? clampBorrowDays(raw) : DEFAULT_BORROW_DAYS)
          }}
          className="min-h-11 w-24 rounded-xl border border-neutral-300 bg-white px-3.5 text-sm text-neutral-900 outline-none focus:border-amber-500/80 disabled:opacity-60"
        />
        <span className="text-xs text-neutral-500">{MIN_BORROW_DAYS}–{MAX_BORROW_DAYS} 天</span>
      </div>
    </label>
  )
}
