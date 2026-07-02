import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Modal } from '@/components/ui/Modal'
import { BorrowDaysField } from '@/components/library/BorrowDaysField'
import { StockBadgeForBook } from '@/components/library/StockBadge'
import { borrowErrorMessage, useBorrowMutation } from '@/hooks/useBorrowMutation'
import { DEFAULT_BORROW_DAYS, isOutOfStock } from '@/lib/bookUtils'
import type { Book } from '@/types/api'

interface BorrowConfirmDialogProps {
  book: Book | null
  open: boolean
  onClose: () => void
  onSuccess: (message: string) => void
  alreadyBorrowed?: boolean
}

export function BorrowConfirmDialog({
  book,
  open,
  onClose,
  onSuccess,
  alreadyBorrowed = false,
}: BorrowConfirmDialogProps) {
  const [borrowDays, setBorrowDays] = useState(DEFAULT_BORROW_DAYS)
  const [error, setError] = useState('')
  const mutation = useBorrowMutation()

  useEffect(() => {
    if (open) setBorrowDays(DEFAULT_BORROW_DAYS)
  }, [open, book?.id])

  const handleClose = () => {
    if (mutation.isPending) return
    setError('')
    onClose()
  }

  const outOfStock = book != null && isOutOfStock(book)
  const canBorrow = book && !alreadyBorrowed && !outOfStock

  const handleConfirm = async () => {
    if (!canBorrow) return
    setError('')
    try {
      const message = await mutation.mutateAsync({
        bookId: book.id,
        borrowDays,
      })
      onSuccess(message)
      handleClose()
    } catch (err) {
      setError(borrowErrorMessage(err))
    }
  }

  if (!book) return null

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="确认借阅"
      warm
      footer={
        <div className="flex gap-3">
          <button
            type="button"
            onClick={handleClose}
            disabled={mutation.isPending}
            className="min-h-11 flex-1 rounded-xl border border-neutral-300 bg-white px-4 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-50 disabled:opacity-60"
          >
            取消
          </button>
          {canBorrow && (
            <button
              type="button"
              onClick={() => void handleConfirm()}
              disabled={mutation.isPending}
              className="min-h-11 flex-1 rounded-xl bg-emerald-800 px-4 text-sm font-medium text-white transition-colors hover:bg-emerald-700 disabled:opacity-60"
            >
              {mutation.isPending ? '借阅中…' : '确认借阅'}
            </button>
          )}
        </div>
      }
    >
      <div className="space-y-4">
        <div className="rounded-xl border border-amber-900/10 bg-white/60 p-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <p className="text-base font-semibold text-neutral-900">《{book.title}》</p>
            <StockBadgeForBook book={book} className="!text-xs" />
          </div>
          <p className="mt-1 text-sm text-neutral-600">{book.author}</p>
          {book.categoryName && (
            <p className="mt-2 text-xs text-neutral-500">{book.categoryName}</p>
          )}
          <Link
            to={`/books/${book.id}`}
            onClick={handleClose}
            className="mt-3 inline-flex text-sm font-medium text-amber-800 hover:underline"
          >
            查看详情 →
          </Link>
        </div>

        {alreadyBorrowed ? (
          <p className="text-sm text-amber-800" role="alert">
            这本书已在你的借阅中，无需重复借阅。
          </p>
        ) : outOfStock ? (
          <p className="text-sm text-red-700" role="alert">
            该书暂无库存，请选择其他图书。
          </p>
        ) : (
          <>
            <BorrowDaysField
              value={borrowDays}
              onChange={setBorrowDays}
              disabled={mutation.isPending}
            />
            <p className="text-sm text-neutral-600">确认从书架取走这本书吗？</p>
          </>
        )}

        {error && (
          <p className="text-sm text-red-700" role="alert">
            {error}
          </p>
        )}
      </div>
    </Modal>
  )
}
