import type { BorrowRecord } from '@/types/api'

export function isActiveBorrow(record: BorrowRecord): boolean {
  return record.returnDate == null
}

/** 本地日期零点，避免时分秒影响天数差 */
function startOfLocalDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

/**
 * 归还倒计时（天）= 应还日 - 今天。
 * 应还日 = 借出日 + 借阅天数。
 * 正数表示还剩几天，0 表示今日到期，负数表示已逾期。
 */
export function calcReturnCountdownDays(
  borrowDate: string,
  borrowDays: number | null | undefined,
): number | null {
  if (borrowDays == null || borrowDays <= 0) return null

  const borrowedAt = new Date(borrowDate.includes('T') ? borrowDate : borrowDate.replace(' ', 'T'))
  if (Number.isNaN(borrowedAt.getTime())) return null

  const dueDate = startOfLocalDay(borrowedAt)
  dueDate.setDate(dueDate.getDate() + borrowDays)

  const today = startOfLocalDay(new Date())
  const msPerDay = 86_400_000
  return Math.round((dueDate.getTime() - today.getTime()) / msPerDay)
}

export function returnCountdownClass(days: number): string {
  if (days <= 0) return 'font-semibold tabular-nums text-red-600'
  if (days <= 3) return 'font-semibold tabular-nums text-orange-600'
  return 'tabular-nums text-amber-950/70'
}

export function filterBorrows(
  records: BorrowRecord[],
  query: string,
  status: 'all' | 'active' | 'returned',
): BorrowRecord[] {
  const q = query.trim().toLowerCase()
  return records.filter((record) => {
    if (status === 'active' && !isActiveBorrow(record)) return false
    if (status === 'returned' && isActiveBorrow(record)) return false
    if (!q) return true
    return (
      record.title.toLowerCase().includes(q) ||
      record.name.toLowerCase().includes(q) ||
      String(record.id).includes(q)
    )
  })
}
