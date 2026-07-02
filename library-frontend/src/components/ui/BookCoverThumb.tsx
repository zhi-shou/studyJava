import { bookCoverUrl } from '@/lib/bookCover'

interface BookCoverThumbProps {
  bookId: number
  title: string
  hasCover?: boolean
}

export function BookCoverThumb({ bookId, title, hasCover = false }: BookCoverThumbProps) {
  if (!hasCover) {
    return (
      <div
        className="flex h-14 w-10 shrink-0 items-center justify-center rounded-md border border-dashed border-amber-900/15 bg-amber-900/[0.04] text-[10px] text-amber-950/35"
        title="无封面"
      >
        无
      </div>
    )
  }

  return (
    <img
      src={bookCoverUrl(bookId)}
      alt={`《${title}》封面`}
      className="h-14 w-10 shrink-0 rounded-md object-cover ring-1 ring-amber-900/15 shadow-sm"
      loading="lazy"
    />
  )
}
