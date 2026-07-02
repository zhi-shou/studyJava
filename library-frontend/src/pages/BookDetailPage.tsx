import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { fetchBook } from '@/api/books'
import { BookReviewsSection } from '@/components/library/BookReviewsSection'
import { BorrowConfirmDialog } from '@/components/library/BorrowConfirmDialog'
import { StockBadgeForBook } from '@/components/library/StockBadge'
import { Toast } from '@/components/ui/Toast'
import { useLibraryCatalog } from '@/hooks/useLibraryCatalog'
import { bookCoverUrl } from '@/lib/bookCover'
import { isOutOfStock } from '@/lib/bookUtils'
import { adminPrimaryBtn, adminSecondaryBtn } from '@/lib/adminUi'
import { queryKeys } from '@/lib/queryClient'
import { useAuthStore } from '@/stores/authStore'

export function BookDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const bookId = Number(id)
  const isAdmin = useAuthStore((s) => s.role === 'ADMIN')
  const isReader = useAuthStore((s) => s.role === 'READER' && s.readerId != null)

  const [confirmOpen, setConfirmOpen] = useState(false)
  const [toast, setToast] = useState<{ message: string; variant: 'success' | 'error' } | null>(
    null,
  )

  const { activeBorrowBookIds } = useLibraryCatalog()

  const bookQuery = useQuery({
    queryKey: queryKeys.books.detail(bookId),
    queryFn: () => fetchBook(bookId),
    enabled: Number.isFinite(bookId) && bookId > 0,
  })

  const book = bookQuery.data
  const alreadyBorrowed = book != null && activeBorrowBookIds.has(book.id)
  const canBorrow = isReader && book != null && !isOutOfStock(book) && !alreadyBorrowed

  if (!Number.isFinite(bookId) || bookId <= 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <p className="text-neutral-600">无效的图书 ID</p>
        <Link to="/books" className="mt-4 inline-block text-amber-800 hover:underline">
          返回书架
        </Link>
      </div>
    )
  }

  return (
    <div className="relative mx-auto w-full max-w-3xl px-4 py-6 sm:px-6 sm:py-8">
      <Link to="/books" className="text-sm text-neutral-500 hover:text-neutral-800">
        ← 返回书架
      </Link>

      {bookQuery.isLoading && (
        <p className="mt-8 text-sm text-neutral-500" aria-busy="true">
          加载中…
        </p>
      )}

      {bookQuery.isError && (
        <div className="mt-8 rounded-md border border-red-200 bg-red-50 p-6 text-center">
          <p className="text-sm text-red-800">图书不存在或加载失败</p>
          <button type="button" onClick={() => navigate('/books')} className={`${adminSecondaryBtn} mt-4`}>
            返回书架
          </button>
        </div>
      )}

      {book && (
        <div className="mt-6 overflow-hidden rounded-md border border-amber-900/10 bg-[#faf7f2] shadow-[0_8px_30px_rgba(30,25,15,0.06)]">
          <div className="flex flex-col gap-6 p-6 sm:flex-row">
            <div className="mx-auto shrink-0 sm:mx-0">
              {book.hasCover ? (
                <img
                  src={bookCoverUrl(book.id)}
                  alt={book.title}
                  className="h-48 w-36 rounded-md border border-amber-900/10 object-cover shadow-sm"
                />
              ) : (
                <div className="flex h-48 w-36 items-center justify-center rounded-md border border-dashed border-amber-900/15 bg-white text-xs text-neutral-400">
                  暂无封面
                </div>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <h1 className="text-xl font-semibold text-neutral-900">《{book.title}》</h1>
                <StockBadgeForBook book={book} className="!text-xs" />
              </div>
              <p className="mt-2 text-sm text-neutral-600">作者：{book.author}</p>
              {book.isbn && (
                <p className="mt-1 text-sm text-neutral-500">ISBN：{book.isbn}</p>
              )}
              {book.publisher && (
                <p className="mt-1 text-sm text-neutral-500">出版社：{book.publisher}</p>
              )}
              <p className="mt-1 text-sm text-neutral-500">
                分类：{book.categoryName ?? '未分类'}
              </p>
              <p className="mt-1 text-sm text-neutral-500">ID：{book.id}</p>

              {alreadyBorrowed && isReader && (
                <p className="mt-4 text-sm text-amber-800">你正在借阅这本书</p>
              )}

              <div className="mt-6 flex flex-wrap gap-3">
                {canBorrow && (
                  <button type="button" onClick={() => setConfirmOpen(true)} className={adminPrimaryBtn}>
                    借阅此书
                  </button>
                )}
                {isAdmin && (
                  <Link to="/admin/books" className={adminSecondaryBtn}>
                    前往管理
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {book && <BookReviewsSection bookId={book.id} />}

      {book && isReader && (
        <BorrowConfirmDialog
          book={book}
          open={confirmOpen}
          onClose={() => setConfirmOpen(false)}
          onSuccess={(message) => {
            setToast({ message, variant: 'success' })
            setConfirmOpen(false)
          }}
          alreadyBorrowed={alreadyBorrowed}
        />
      )}

      {toast && (
        <Toast message={toast.message} variant={toast.variant} onDismiss={() => setToast(null)} />
      )}
    </div>
  )
}
