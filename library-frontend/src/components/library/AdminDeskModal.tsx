import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Modal } from '@/components/ui/Modal'
import { StockBadgeForBook } from '@/components/library/StockBadge'
import type { Book } from '@/types/api'

interface AdminDeskModalProps {
  open: boolean
  onClose: () => void
  books: Book[]
  onSelectBook: (book: Book) => void
}

function filterBooks(books: Book[], query: string): Book[] {
  const q = query.trim().toLowerCase()
  if (!q) return []
  return books.filter(
    (b) =>
      b.title.toLowerCase().includes(q) ||
      b.author.toLowerCase().includes(q) ||
      String(b.id).includes(q),
  )
}

export function AdminDeskModal({
  open,
  onClose,
  books,
  onSelectBook,
}: AdminDeskModalProps) {
  const [query, setQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query), 200)
    return () => clearTimeout(timer)
  }, [query])

  useEffect(() => {
    if (!open) {
      setQuery('')
      setDebouncedQuery('')
    }
  }, [open])

  const results = useMemo(
    () => filterBooks(books, debouncedQuery),
    [books, debouncedQuery],
  )

  return (
    <Modal open={open} onClose={onClose} title="管理台" warm>
      <div className="space-y-4">
        <p className="text-sm text-neutral-600">搜索图书进行编辑或下架，或点击书架上的书脊。</p>

        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="输入书名、作者或 ID…"
          autoFocus
          className="min-h-11 w-full rounded-xl border border-neutral-300 bg-white px-3.5 text-sm text-neutral-900 outline-none placeholder:text-neutral-400 focus:border-amber-500/80 focus:shadow-[0_0_0_3px_rgba(217,169,69,0.15)]"
        />

        <div className="max-h-56 overflow-y-auto rounded-xl border border-amber-900/10 bg-white/50">
          {debouncedQuery.trim() === '' ? (
            <p className="px-4 py-6 text-center text-sm text-neutral-500">
              输入关键词检索藏书
            </p>
          ) : results.length === 0 ? (
            <p className="px-4 py-6 text-center text-sm text-neutral-500">未找到匹配的图书</p>
          ) : (
            <ul className="divide-y divide-amber-900/5">
              {results.map((book) => (
                <li key={book.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectBook(book)
                      onClose()
                    }}
                    className="flex w-full flex-col gap-0.5 px-4 py-3 text-left transition-colors hover:bg-amber-50/80"
                  >
                    <div className="flex w-full items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <span className="text-sm font-medium text-neutral-900">
                          《{book.title}》
                          <span className="ml-2 text-xs font-normal text-neutral-400">
                            #{book.id}
                          </span>
                        </span>
                        <span className="mt-0.5 block text-xs text-neutral-500">
                          {book.author}
                          {book.categoryName ? ` · ${book.categoryName}` : ''}
                        </span>
                      </div>
                      <StockBadgeForBook book={book} className="shrink-0 !text-[10px]" />
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <Link
          to="/admin/books/deleted"
          className="block min-h-11 rounded-xl border border-neutral-300 bg-white px-4 py-3 text-center text-sm font-medium text-neutral-700 hover:bg-neutral-50"
        >
          已删图书管理 →
        </Link>
        <Link
          to="/admin/books"
          className="block min-h-11 rounded-xl border border-neutral-300 bg-white px-4 py-3 text-center text-sm font-medium text-neutral-700 hover:bg-neutral-50"
        >
          图书管理 →
        </Link>
      </div>
    </Modal>
  )
}
