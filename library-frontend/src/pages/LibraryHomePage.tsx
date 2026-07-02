import { useCallback, useEffect, useMemo, useState } from 'react'
import { AdminBookActionDialog } from '@/components/library/AdminBookActionDialog'
import { AdminDeskModal } from '@/components/library/AdminDeskModal'
import { BookshelfWall } from '@/components/library/BookshelfWall'
import { BorrowConfirmDialog } from '@/components/library/BorrowConfirmDialog'
import { BorrowDeskModal } from '@/components/library/BorrowDeskModal'
import { CategoryZoneTabs } from '@/components/library/CategoryZoneTabs'
import { FrontDesk } from '@/components/library/FrontDesk'
import { HotBooksPanel } from '@/components/library/HotBooksPanel'
import { LibrarySpotlight } from '@/components/library/LibrarySpotlight'
import { ShelfSkeleton } from '@/components/library/ShelfSkeleton'
import { Toast } from '@/components/ui/Toast'
import { groupBooksByCategory, useLibraryCatalog } from '@/hooks/useLibraryCatalog'
import { useCategories } from '@/hooks/useCategories'
import { filterBooksByKeyword } from '@/lib/bookUtils'
import { useAuthStore } from '@/stores/authStore'
import type { Book } from '@/types/api'
import type { BookSpineMode } from '@/components/library/BookSpine'

interface ToastState {
  message: string
  variant: 'success' | 'error'
}

export function LibraryHomePage() {
  const isAdmin = useAuthStore((s) => s.role === 'ADMIN')
  const {
    rows: catalogRows,
    allBooks,
    activeBorrowBookIds,
    isLoading,
    isError,
    refetch,
    isReader,
  } = useLibraryCatalog()
  const { data: categories = [] } = useCategories()

  const mode: BookSpineMode = isAdmin ? 'admin' : 'reader'
  const [searchQuery, setSearchQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [activeCategoryId, setActiveCategoryId] = useState<number | null>(null)
  const [deskOpen, setDeskOpen] = useState(false)
  const [confirmBook, setConfirmBook] = useState<Book | null>(null)
  const [adminBookId, setAdminBookId] = useState<number | null>(null)
  const [toast, setToast] = useState<ToastState | null>(null)

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(searchQuery), 300)
    return () => clearTimeout(timer)
  }, [searchQuery])

  const filteredBooks = useMemo(
    () => filterBooksByKeyword(allBooks, debouncedQuery),
    [allBooks, debouncedQuery],
  )

  const rows = useMemo(() => {
    if (categories.length === 0) return catalogRows
    return groupBooksByCategory(categories, filteredBooks)
  }, [categories, filteredBooks, catalogRows])

  useEffect(() => {
    if (rows.length === 0) return
    if (activeCategoryId == null || !rows.some((r) => r.category.id === activeCategoryId)) {
      setActiveCategoryId(rows[0]!.category.id)
    }
  }, [rows, activeCategoryId])

  const activeRow = rows.find((r) => r.category.id === activeCategoryId) ?? rows[0]
  const isSearching = debouncedQuery.trim().length > 0

  const showSuccess = useCallback((message: string) => {
    setToast({ message, variant: 'success' })
  }, [])

  const handleBookClick = (book: Book) => {
    if (isAdmin) {
      setAdminBookId(book.id)
      return
    }
    if (isReader) {
      setConfirmBook(book)
    }
  }

  const shelfProps = {
    mode,
    activeBorrowBookIds,
    onBookClick: handleBookClick,
  }

  return (
    <div className="relative flex min-h-[calc(100dvh-3.5rem)] flex-col pb-28 lg:pb-8">
      {!isLoading && !isError && (
        <CategoryZoneTabs
          rows={rows}
          activeId={activeCategoryId ?? rows[0]?.category.id ?? -1}
          onChange={setActiveCategoryId}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />
      )}

      {isLoading && <ShelfSkeleton />}

      {isError && (
        <div className="mx-4 mt-8 rounded-md border border-red-200 bg-red-50 p-6 text-center sm:mx-8">
          <p className="text-sm text-red-800">书架加载失败，请检查网络后重试</p>
          <button
            type="button"
            onClick={refetch}
            className="mt-4 min-h-9 rounded-md border border-amber-900/15 bg-white px-4 text-sm font-medium text-neutral-700 hover:bg-amber-50"
          >
            重新加载
          </button>
        </div>
      )}

      {!isLoading && !isError && rows.length === 0 && isSearching && (
        <div className="flex flex-1 flex-col items-center justify-center px-4 py-24 text-center">
          <p className="text-lg font-medium text-neutral-800">没有匹配的图书</p>
          <p className="mt-2 text-sm text-neutral-500">试试其他关键词</p>
        </div>
      )}

      {!isLoading && !isError && rows.length === 0 && !isSearching && (
        <div className="flex flex-1 flex-col items-center justify-center px-4 py-24 text-center">
          <div className="mb-6 h-24 w-24 rounded-full bg-amber-200/40 blur-2xl" aria-hidden />
          <p className="text-lg font-medium text-neutral-800">书架还是空的</p>
          <p className="mt-2 text-sm text-neutral-500">
            {isAdmin ? '请前往管理页上架新书' : '等待管理员上架新书'}
          </p>
        </div>
      )}

      {!isLoading && !isError && activeRow && (
        <LibrarySpotlight className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:py-8">
          <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_260px] lg:items-start lg:gap-5">
            <div className="min-w-0 overflow-hidden">
              <BookshelfWall row={activeRow} {...shelfProps} />
            </div>

            <div className="relative hidden shrink-0 flex-col gap-4 lg:flex lg:w-[260px]">
              <HotBooksPanel />
              <div className="relative min-h-[20rem] overflow-hidden rounded-md border border-amber-900/10 bg-[#faf7f2] shadow-[0_8px_30px_rgba(30,25,15,0.06)]">
                <div
                  className="pointer-events-none absolute inset-y-0 left-0 w-px bg-linear-to-b from-transparent via-amber-900/10 to-transparent"
                  aria-hidden
                />
                <FrontDesk mode={mode} placement="inline" onClick={() => setDeskOpen(true)} />
              </div>
            </div>
          </div>
        </LibrarySpotlight>
      )}

      <FrontDesk mode={mode} placement="fixed" onClick={() => setDeskOpen(true)} />

      {isAdmin ? (
        <>
          <AdminDeskModal
            open={deskOpen}
            onClose={() => setDeskOpen(false)}
            books={filteredBooks}
            onSelectBook={(book) => setAdminBookId(book.id)}
          />
          <AdminBookActionDialog
            bookId={adminBookId}
            open={adminBookId != null}
            onClose={() => setAdminBookId(null)}
            onSuccess={showSuccess}
          />
        </>
      ) : (
        <>
          <BorrowDeskModal
            open={deskOpen}
            onClose={() => setDeskOpen(false)}
            books={filteredBooks}
            activeBorrowBookIds={activeBorrowBookIds}
            onSuccess={showSuccess}
          />
          <BorrowConfirmDialog
            book={confirmBook}
            open={confirmBook != null}
            onClose={() => setConfirmBook(null)}
            onSuccess={showSuccess}
            alreadyBorrowed={
              confirmBook != null && activeBorrowBookIds.has(confirmBook.id)
            }
          />
        </>
      )}

      {toast && (
        <Toast
          message={toast.message}
          variant={toast.variant}
          onDismiss={() => setToast(null)}
        />
      )}
    </div>
  )
}
