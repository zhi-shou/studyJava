import { useRef } from 'react'
import type { Book, Category } from '@/types/api'
import { BookSpine, type BookSpineMode } from '@/components/library/BookSpine'
import { chunkBooks, useBooksPerShelfRow } from '@/hooks/useBooksPerShelfRow'

interface CategoryShelfRowProps {
  category: Category
  books: Book[]
  mode: BookSpineMode
  activeBorrowBookIds: Set<number>
  onBookClick: (book: Book) => void
}

function ShelfTier({
  books,
  categoryName,
  mode,
  activeBorrowBookIds,
  onBookClick,
  tierIndex,
}: {
  books: Book[]
  categoryName: string
  mode: BookSpineMode
  activeBorrowBookIds: Set<number>
  onBookClick: (book: Book) => void
  tierIndex: number
}) {
  return (
    <div className="relative" aria-label={`第 ${tierIndex + 1} 层`}>
      <div className="overflow-x-auto overflow-y-visible">
        <div className="relative z-10 flex min-h-[132px] items-end justify-start gap-[7px] px-0.5">
          {books.map((book, index) => (
            <BookSpine
              key={book.id}
              book={book}
              categoryName={categoryName}
              mode={mode}
              tierIndex={index}
              hoverCardAlign={index >= books.length - 2 ? 'end' : 'center'}
              borrowed={mode === 'reader' && activeBorrowBookIds.has(book.id)}
              onClick={onBookClick}
            />
          ))}
        </div>
      </div>
      {/* 层板：书脊底部与板顶对齐 */}
      <div
        className="relative z-0 -mt-px h-4 w-full rounded-sm bg-linear-to-b from-[#8a6548] via-[#6b4f35] to-[#3d2a1c] shadow-[inset_0_1px_0_rgba(255,255,255,0.15),0_8px_18px_rgba(0,0,0,0.55)] ring-1 ring-black/40"
        aria-hidden
      >
        <div className="absolute inset-x-0 top-0 h-px bg-white/10" aria-hidden />
      </div>
      <div className="h-0.5 w-full bg-black/30" aria-hidden />
    </div>
  )
}

export function CategoryShelfRow({
  category,
  books,
  mode,
  activeBorrowBookIds,
  onBookClick,
}: CategoryShelfRowProps) {
  const containerRef = useRef<HTMLElement>(null)
  const perRow = useBooksPerShelfRow(containerRef)
  const tiers = chunkBooks(books, perRow)

  return (
    <section ref={containerRef} className="w-full" aria-label={`${category.name}书架`}>
      <div className="flex flex-col-reverse gap-6">
        {tiers.map((tierBooks, index) => (
          <ShelfTier
            key={`${category.id}-tier-${index}`}
            tierIndex={index}
            categoryName={category.name}
            books={tierBooks}
            mode={mode}
            activeBorrowBookIds={activeBorrowBookIds}
            onBookClick={onBookClick}
          />
        ))}
      </div>
    </section>
  )
}
