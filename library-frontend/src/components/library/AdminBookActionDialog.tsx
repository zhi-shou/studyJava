import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { fetchBook } from '@/api/books'
import { Modal } from '@/components/ui/Modal'
import { CoverImageUpload } from '@/components/ui/CoverImageUpload'
import { Select } from '@/components/ui/Select'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { StockBadgeForBook } from '@/components/library/StockBadge'
import { adminErrorMessage, useAdminBookMutation } from '@/hooks/useAdminBookMutation'
import { useCategories } from '@/hooks/useCategories'
import { bookStock } from '@/lib/bookUtils'
import { queryKeys } from '@/lib/queryClient'

interface AdminBookActionDialogProps {
  bookId: number | null
  open: boolean
  onClose: () => void
  onSuccess: (message: string) => void
}

export function AdminBookActionDialog({
  bookId,
  open,
  onClose,
  onSuccess,
}: AdminBookActionDialogProps) {
  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const [isbn, setIsbn] = useState('')
  const [publisher, setPublisher] = useState('')
  const [categoryId, setCategoryId] = useState<number | null>(null)
  const [stock, setStock] = useState(0)
  const [cover, setCover] = useState<File | null>(null)
  const [error, setError] = useState('')
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false)
  const [checkingDelete, setCheckingDelete] = useState(false)
  const { updateMutation, deleteMutation } = useAdminBookMutation()
  const busy = updateMutation.isPending || deleteMutation.isPending || checkingDelete

  const {
    data: book,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: bookId != null ? queryKeys.books.detail(bookId) : ['books', 'detail', 'none'],
    queryFn: () => fetchBook(bookId!),
    enabled: open && bookId != null,
    staleTime: 0,
  })

  const { data: categories = [] } = useCategories(open)

  useEffect(() => {
    if (book) {
      setTitle(book.title)
      setAuthor(book.author)
      setIsbn(book.isbn ?? '')
      setPublisher(book.publisher ?? '')
      setCategoryId(book.categoryId)
      setStock(bookStock(book))
      setCover(null)
      setError('')
    }
  }, [book])

  useEffect(() => {
    if (!open) {
      setDeleteConfirmOpen(false)
      setError('')
    }
  }, [open])

  const handleClose = () => {
    if (busy || deleteConfirmOpen) return
    setError('')
    onClose()
  }

  const handleSave = async () => {
    if (!book) return
    if (stock < 0) {
      setError('库存不能为负数')
      return
    }
    setError('')
    try {
      const message = await updateMutation.mutateAsync({
        id: book.id,
        title: title.trim(),
        author: author.trim(),
        isbn: isbn.trim() || undefined,
        publisher: publisher.trim() || undefined,
        categoryId,
        stock,
        cover,
      })
      onSuccess(message)
      handleClose()
    } catch (err) {
      setError(adminErrorMessage(err))
    }
  }

  const handleDeleteClick = async () => {
    if (!bookId) return
    setError('')
    setCheckingDelete(true)
    try {
      const latest = await fetchBook(bookId)
      void refetch()
      const activeCount = latest.activeBorrowCount ?? 0
      if (activeCount > 0) {
        setError(`该书尚有 ${activeCount} 笔未归还借阅，无法下架`)
        return
      }
      setDeleteConfirmOpen(true)
    } catch (err) {
      setError(adminErrorMessage(err))
    } finally {
      setCheckingDelete(false)
    }
  }

  const handleDeleteConfirm = async () => {
    if (!book) return
    setError('')
    try {
      const message = await deleteMutation.mutateAsync(book.id)
      setDeleteConfirmOpen(false)
      onSuccess(message)
      setError('')
      onClose()
    } catch (err) {
      setError(adminErrorMessage(err))
      setDeleteConfirmOpen(false)
    }
  }

  if (!open || bookId == null) return null

  const formDisabled = isLoading || isError || busy
  const activeBorrowCount = book?.activeBorrowCount ?? 0
  const hasActiveBorrows = activeBorrowCount > 0

  return (
    <>
      <Modal
        open={open}
        onClose={handleClose}
        title="图书管理"
        warm
        footer={
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => void handleDeleteClick()}
              disabled={formDisabled || !book || hasActiveBorrows}
              title={hasActiveBorrows ? '存在未归还借阅，无法下架' : undefined}
              className="min-h-11 rounded-xl border border-red-300 bg-white px-4 text-sm font-medium text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {checkingDelete ? '检查中…' : '下架'}
            </button>
            <button
              type="button"
              onClick={handleClose}
              disabled={busy}
              className="min-h-11 flex-1 rounded-xl border border-neutral-300 bg-white px-4 text-sm font-medium text-neutral-700 hover:bg-neutral-50 disabled:opacity-60"
            >
              取消
            </button>
            <button
              type="button"
              onClick={() => void handleSave()}
              disabled={formDisabled || !book || !title.trim() || !author.trim()}
              className="min-h-11 flex-1 rounded-xl bg-emerald-800 px-4 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              {updateMutation.isPending ? '保存中…' : '保存'}
            </button>
          </div>
        }
      >
        <div className="space-y-4">
          {isLoading && (
            <p className="text-sm text-neutral-500" aria-busy="true">
              加载图书信息…
            </p>
          )}

          {isError && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-center">
              <p className="text-sm text-red-700">加载图书信息失败</p>
              <button
                type="button"
                onClick={() => void refetch()}
                className="mt-3 min-h-10 rounded-lg bg-white px-4 text-sm font-medium text-neutral-700 ring-1 ring-neutral-200"
              >
                重试
              </button>
            </div>
          )}

          {book && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-900/10 bg-white/60 p-4 text-xs text-neutral-500">
                <span>
                  ID {book.id}
                  {book.categoryName ? ` · ${book.categoryName}` : ''}
                </span>
                <StockBadgeForBook book={book} className="!text-xs" />
              </div>

              <label className="block space-y-1.5">
                <span className="text-sm text-neutral-700">书名</span>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  disabled={formDisabled}
                  className="min-h-11 w-full rounded-xl border border-neutral-300 bg-white px-3.5 text-sm text-neutral-900 outline-none focus:border-amber-500/80 disabled:opacity-60"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-sm text-neutral-700">作者</span>
                <input
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  disabled={formDisabled}
                  className="min-h-11 w-full rounded-xl border border-neutral-300 bg-white px-3.5 text-sm text-neutral-900 outline-none focus:border-amber-500/80 disabled:opacity-60"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-sm text-neutral-700">ISBN</span>
                <input
                  value={isbn}
                  onChange={(e) => setIsbn(e.target.value)}
                  disabled={formDisabled}
                  className="min-h-11 w-full rounded-xl border border-neutral-300 bg-white px-3.5 text-sm text-neutral-900 outline-none focus:border-amber-500/80 disabled:opacity-60"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-sm text-neutral-700">出版社</span>
                <input
                  value={publisher}
                  onChange={(e) => setPublisher(e.target.value)}
                  disabled={formDisabled}
                  className="min-h-11 w-full rounded-xl border border-neutral-300 bg-white px-3.5 text-sm text-neutral-900 outline-none focus:border-amber-500/80 disabled:opacity-60"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-sm text-neutral-700">分类</span>
                <Select
                  variant="warm"
                  value={categoryId == null ? '' : String(categoryId)}
                  onChange={(v) => setCategoryId(v === '' ? null : Number(v))}
                  disabled={formDisabled || categories.length === 0}
                  placeholder="未分类"
                  options={[
                    { value: '', label: '未分类' },
                    ...categories.map((cat) => ({
                      value: String(cat.id),
                      label: cat.name,
                    })),
                  ]}
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-sm text-neutral-700">库存</span>
                <input
                  type="number"
                  min={0}
                  value={stock}
                  onChange={(e) => setStock(Math.max(0, Number(e.target.value) || 0))}
                  disabled={formDisabled}
                  className="min-h-11 w-full rounded-xl border border-neutral-300 bg-white px-3.5 text-sm text-neutral-900 outline-none focus:border-amber-500/80 disabled:opacity-60"
                />
              </label>

              <CoverImageUpload
                value={cover}
                onChange={setCover}
                existingBookId={book.id}
                hasExistingCover={book.hasCover}
                disabled={formDisabled}
              />

              {hasActiveBorrows && (
                <p className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-sm text-amber-900">
                  该书尚有 {activeBorrowCount} 笔未归还借阅，需全部归还后才能下架。
                </p>
              )}
            </>
          )}

          {error && (
            <p className="text-sm text-red-700" role="alert">
              {error}
            </p>
          )}
        </div>
      </Modal>

      <ConfirmDialog
        open={deleteConfirmOpen}
        onClose={() => setDeleteConfirmOpen(false)}
        onConfirm={() => void handleDeleteConfirm()}
        title="确认下架"
        description={
          book ? (
            <>
              确定下架《<span className="font-medium text-neutral-900">{book.title}</span>》吗？
              <span className="mt-2 block text-neutral-600">
                图书将移入「已删图书」列表，可稍后恢复。
              </span>
            </>
          ) : null
        }
        confirmLabel="确认下架"
        danger
        loading={deleteMutation.isPending}
      />
    </>
  )
}
