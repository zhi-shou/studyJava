import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { fetchBookRank } from '@/api/rank'
import { BookCoverThumb } from '@/components/ui/BookCoverThumb'
import { queryKeys } from '@/lib/queryClient'

export function HotBooksPanel() {
  const { data: books = [], isLoading } = useQuery({
    queryKey: queryKeys.books.rank(5),
    queryFn: () => fetchBookRank(5),
    staleTime: 60_000,
  })

  if (isLoading) {
    return (
      <div className="rounded-md border border-amber-900/10 bg-[#faf7f2] p-4">
        <p className="text-sm text-neutral-500">加载热门图书…</p>
      </div>
    )
  }

  if (books.length === 0) {
    return null
  }

  return (
    <section className="rounded-md border border-amber-900/10 bg-[#faf7f2] p-4">
      <h2 className="mb-3 text-sm font-semibold text-neutral-800">热门借阅</h2>
      <ul className="space-y-2">
        {books.map((book, index) => (
          <li key={book.id}>
            <Link
              to={`/books/${book.id}`}
              className="flex items-center gap-3 rounded-md p-2 transition-colors hover:bg-amber-900/5"
            >
              <span className="w-5 shrink-0 text-center text-xs font-semibold tabular-nums text-amber-800">
                {index + 1}
              </span>
              <BookCoverThumb bookId={book.id} title={book.title} hasCover={book.hasCover} />
              <span className="min-w-0 flex-1 truncate text-sm text-neutral-800">{book.title}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
