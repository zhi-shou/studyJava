import type { CatalogRow } from '@/hooks/useLibraryCatalog'
import type { Book } from '@/types/api'
import { CategoryShelfRow } from '@/components/library/CategoryShelfRow'
import type { BookSpineMode } from '@/components/library/BookSpine'
import { accentForCategory } from '@/lib/categoryTheme'

interface BookshelfWallProps {
  row: CatalogRow
  mode: BookSpineMode
  activeBorrowBookIds: Set<number>
  onBookClick: (book: Book) => void
}

export function BookshelfWall({
  row,
  mode,
  activeBorrowBookIds,
  onBookClick,
}: BookshelfWallProps) {
  const accent = accentForCategory(row.category.name)

  return (
    <div className="relative min-h-[280px] overflow-hidden rounded-md border border-amber-900/10 bg-linear-to-b from-[#2a2218]/80 to-[#1a1510]/90 px-4 py-6 shadow-[0_8px_30px_rgba(30,25,15,0.12)] sm:px-6">
      <div
        className="pointer-events-none absolute inset-0 rounded-lg opacity-30"
        aria-hidden
        style={{
          backgroundImage:
            'repeating-linear-gradient(90deg, transparent, transparent 48px, rgba(0,0,0,0.15) 48px, rgba(0,0,0,0.15) 49px)',
        }}
      />

      <div className="relative mb-5 flex items-baseline justify-between gap-3">
        <div>
          <h2 className={`inline-flex rounded-md border px-2.5 py-1 text-sm font-medium ${accent}`}>
            {row.category.name}区
          </h2>
        </div>
        <span className="text-xs text-slate-500">{row.books.length} 本藏书</span>
      </div>

      <div className="relative overflow-x-auto overflow-y-visible">
        <CategoryShelfRow
          category={row.category}
          books={row.books}
          mode={mode}
          activeBorrowBookIds={activeBorrowBookIds}
          onBookClick={onBookClick}
        />
      </div>
    </div>
  )
}
