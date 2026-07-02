import { useEffect, useMemo, useState } from 'react'
import { Modal } from '@/components/ui/Modal'
import { BorrowDaysField } from '@/components/library/BorrowDaysField'
import { StockBadgeForBook } from '@/components/library/StockBadge'
import { borrowErrorMessage, useBorrowMutation } from '@/hooks/useBorrowMutation'
import { DEFAULT_BORROW_DAYS, isOutOfStock } from '@/lib/bookUtils'
import type { Book } from '@/types/api'

interface BorrowDeskModalProps {
  open: boolean
  onClose: () => void
  books: Book[]
  activeBorrowBookIds: Set<number>
  onSuccess: (message: string) => void
}

function filterBooks(books: Book[], query: string): Book[] {
  const q = query.trim().toLowerCase()
  if (!q) return []
  return books.filter(
    (b) =>
      b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q),
  )
}

export function BorrowDeskModal({
  open,
  onClose,
  books,
  activeBorrowBookIds,
  onSuccess,
}: BorrowDeskModalProps) {
  const [query, setQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [selected, setSelected] = useState<Book | null>(null)
  const [borrowDays, setBorrowDays] = useState(DEFAULT_BORROW_DAYS)
  const [error, setError] = useState('')
  const mutation = useBorrowMutation()

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query), 200)
    return () => clearTimeout(timer)
  }, [query])

  useEffect(() => {
    if (!open) {
      setQuery('')
      setDebouncedQuery('')
      setSelected(null)
      setBorrowDays(DEFAULT_BORROW_DAYS)
      setError('')
    }
  }, [open])

  const results = useMemo(
    () => filterBooks(books, debouncedQuery),
    [books, debouncedQuery],
  )

  const handleClose = () => {
    if (mutation.isPending) return
    onClose()
  }

  const selectedBorrowed = selected != null && activeBorrowBookIds.has(selected.id)
  const selectedOutOfStock = selected != null && isOutOfStock(selected)
  const canBorrow = selected && !selectedBorrowed && !selectedOutOfStock

  const handleBorrow = async () => {
    if (!canBorrow) return
    setError('')
    try {
      const message = await mutation.mutateAsync({
        bookId: selected.id,
        borrowDays,
      })
      onSuccess(message)
      handleClose()
    } catch (err) {
      setError(borrowErrorMessage(err))
    }
  }

  return (
    <Modal open={open} onClose={handleClose} title="借阅台" warm>
      <div className="space-y-4">
        <input
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setSelected(null)
            setError('')
          }}
          placeholder="输入书名或作者…"
          autoFocus
          className="min-h-11 w-full rounded-xl border border-neutral-300 bg-white px-3.5 text-sm text-neutral-900 outline-none transition-[border-color,box-shadow] placeholder:text-neutral-400 focus:border-amber-500/80 focus:shadow-[0_0_0_3px_rgba(217,169,69,0.15)]"
        />

        <div className="max-h-56 overflow-y-auto rounded-xl border border-amber-900/10 bg-white/50">
          {debouncedQuery.trim() === '' ? (
            <p className="px-4 py-6 text-center text-sm text-neutral-500">
              输入关键词搜索藏书
            </p>
          ) : results.length === 0 ? (
            <p className="px-4 py-6 text-center text-sm text-neutral-500">
              没有找到这本书，请去架子上找找？
            </p>
          ) : (
            <ul className="divide-y divide-amber-900/5">
              {results.map((book) => {
                const borrowed = activeBorrowBookIds.has(book.id)
                const noStock = isOutOfStock(book)
                const isSelected = selected?.id === book.id
                return (
                  <li key={book.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setSelected(book)
                        setError('')
                      }}
                      className={`flex w-full items-start justify-between gap-2 px-4 py-3 text-left transition-colors ${
                        isSelected ? 'bg-amber-100/80' : 'hover:bg-amber-50/80'
                      } ${borrowed || noStock ? 'opacity-70' : ''}`}
                    >
                      <div className="min-w-0 flex-1">
                        <span className="text-sm font-medium text-neutral-900">
                          《{book.title}》
                          {borrowed && (
                            <span className="ml-2 text-xs font-normal text-amber-700">
                              已借
                            </span>
                          )}
                        </span>
                        <span className="mt-0.5 block text-xs text-neutral-500">
                          {book.author}
                          {book.categoryName ? ` · ${book.categoryName}` : ''}
                        </span>
                      </div>
                      <StockBadgeForBook book={book} />
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </div>

        {selected && (
          <BorrowDaysField
            value={borrowDays}
            onChange={setBorrowDays}
            disabled={mutation.isPending || selectedBorrowed || selectedOutOfStock}
          />
        )}

        {selectedOutOfStock && (
          <p className="text-sm text-red-700" role="alert">
            所选图书暂无库存
          </p>
        )}

        {error && (
          <p className="text-sm text-red-700" role="alert">
            {error}
          </p>
        )}

        <button
          type="button"
          onClick={() => void handleBorrow()}
          disabled={!canBorrow || mutation.isPending}
          className="min-h-11 w-full rounded-xl bg-emerald-800 px-4 text-sm font-medium text-white transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {mutation.isPending ? '借阅中…' : '借阅选中图书'}
        </button>
      </div>
    </Modal>
  )
}
