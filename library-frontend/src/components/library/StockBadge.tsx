import { bookStock, isOutOfStock } from '@/lib/bookUtils'

interface StockBadgeProps {
  stock?: number | null
  className?: string
}

export function StockBadge({ stock, className = '' }: StockBadgeProps) {
  const n = stock ?? 0
  const out = n <= 0

  return (
    <span
      className={`inline-flex items-center rounded-md px-1.5 py-0.5 text-[10px] font-medium ${
        out
          ? 'bg-red-100 text-red-800 ring-1 ring-red-200'
          : n <= 3
            ? 'bg-amber-100 text-amber-800 ring-1 ring-amber-200'
            : 'bg-emerald-100 text-emerald-800 ring-1 ring-emerald-200'
      } ${className}`}
    >
      {out ? '无库存' : `库存 ${n}`}
    </span>
  )
}

export function StockBadgeForBook({
  book,
  className,
}: {
  book: { stock?: number | null }
  className?: string
}) {
  return <StockBadge stock={bookStock(book)} className={className} />
}

export { isOutOfStock }
