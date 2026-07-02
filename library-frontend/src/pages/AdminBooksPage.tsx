import { useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { DEFAULT_BOOK_PAGE_SIZE, fetchBooksPage } from '@/api/books'
import { AdminBookCreateDialog } from '@/components/admin/AdminBookCreateDialog'
import { AdminEmpty, AdminError, AdminLoading, AdminToast } from '@/components/admin/AdminFeedback'
import { AdminPageShell } from '@/components/admin/AdminPageShell'
import { AdminListPanel } from '@/components/admin/AdminPanel'
import { AdminBookActionDialog } from '@/components/library/AdminBookActionDialog'
import { BookCoverThumb } from '@/components/ui/BookCoverThumb'
import { Pagination } from '@/components/ui/Pagination'
import { Select } from '@/components/ui/Select'
import { useCategories } from '@/hooks/useCategories'
import {
  adminGhostBtn,
  adminInput,
  adminPrimaryBtn,
  adminTableHead,
  adminTableRow,
} from '@/lib/adminUi'
import { queryKeys } from '@/lib/queryClient'

export function AdminBooksPage() {
  const [query, setQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<number | 'all'>('all')
  const [lowStockOnly, setLowStockOnly] = useState(false)
  const [page, setPage] = useState(1)
  const [toast, setToast] = useState('')
  const [createOpen, setCreateOpen] = useState(false)
  const [editBookId, setEditBookId] = useState<number | null>(null)

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query)
      setPage(1)
    }, 300)
    return () => clearTimeout(timer)
  }, [query])

  const pageParams = {
    page,
    size: DEFAULT_BOOK_PAGE_SIZE,
    categoryId: categoryFilter === 'all' ? undefined : categoryFilter,
    keyword: debouncedQuery || undefined,
    lowStock: lowStockOnly || undefined,
    stockMax: 3,
  }

  const booksQuery = useQuery({
    queryKey: queryKeys.books.page(pageParams),
    queryFn: () => fetchBooksPage(pageParams),
    staleTime: 0,
  })

  const categoriesQuery = useCategories()
  const books = booksQuery.data?.list ?? []
  const total = booksQuery.data?.total ?? 0
  const totalPages = booksQuery.data?.totalPages ?? 0
  const categories = categoriesQuery.data ?? []
  const isLoading = booksQuery.isLoading || categoriesQuery.isLoading
  const isError = booksQuery.isError || categoriesQuery.isError

  const showToast = (message: string) => {
    setToast(message)
    setTimeout(() => setToast(''), 3000)
  }

  return (
    <AdminPageShell
      title="图书管理"
      description={`共 ${total} 本在架图书 · 上架、编辑与库存维护`}
      actions={
        <button type="button" onClick={() => setCreateOpen(true)} className={adminPrimaryBtn}>
          新增图书
        </button>
      }
    >
      {toast && <AdminToast message={toast} />}

      <AdminListPanel
        toolbar={
          <>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜索书名、作者、分类或 ID…"
              className={`${adminInput} sm:flex-1`}
            />
            <Select
              variant="warm"
              value={categoryFilter === 'all' ? 'all' : String(categoryFilter)}
              onChange={(v) => {
                setCategoryFilter(v === 'all' ? 'all' : Number(v))
                setPage(1)
              }}
              options={[
                { value: 'all', label: '全部分类' },
                ...categories.map((cat) => ({ value: String(cat.id), label: cat.name })),
              ]}
              className="sm:w-40"
            />
            <label className="inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-md border border-amber-900/12 bg-white px-3 text-sm text-amber-950/80">
              <input
                type="checkbox"
                checked={lowStockOnly}
                onChange={(e) => {
                  setLowStockOnly(e.target.checked)
                  setPage(1)
                }}
                className="rounded border-amber-900/20"
              />
              低库存 ≤3
            </label>
          </>
        }
        footer={
          !isLoading && !isError && books.length > 0 ? (
            <Pagination
              variant="admin"
              page={page}
              totalPages={totalPages}
              total={total}
              disabled={booksQuery.isFetching}
              onPageChange={setPage}
            />
          ) : undefined
        }
      >
        {isLoading && <AdminLoading embedded />}

        {isError && <AdminError embedded onRetry={() => void booksQuery.refetch()} />}

        {!isLoading && !isError && books.length === 0 && (
          <AdminEmpty
            embedded
            message={
              total === 0 && !debouncedQuery && categoryFilter === 'all'
                ? '暂无图书，点击「新增图书」开始上架'
                : '没有匹配的图书'
            }
          />
        )}

        {!isLoading && !isError && books.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className={adminTableHead}>
                <tr>
                  <th className="px-4 py-2.5">ID</th>
                  <th className="px-4 py-2.5">封面</th>
                  <th className="px-4 py-2.5">书名</th>
                  <th className="px-4 py-2.5">作者</th>
                  <th className="px-4 py-2.5">ISBN</th>
                  <th className="px-4 py-2.5">出版社</th>
                  <th className="px-4 py-2.5">分类</th>
                  <th className="px-4 py-2.5">库存</th>
                  <th className="px-4 py-2.5">操作</th>
                </tr>
              </thead>
              <tbody>
                {books.map((book) => (
                  <tr key={book.id} className={adminTableRow}>
                    <td className="px-4 py-2.5 tabular-nums text-amber-950/70">{book.id}</td>
                    <td className="px-4 py-2.5">
                      <BookCoverThumb
                        bookId={book.id}
                        title={book.title}
                        hasCover={book.hasCover}
                      />
                    </td>
                    <td className="px-4 py-2.5 font-medium text-amber-950">{book.title}</td>
                    <td className="px-4 py-2.5 text-amber-950/70">{book.author}</td>
                    <td className="px-4 py-2.5 text-amber-950/55">{book.isbn ?? '—'}</td>
                    <td className="px-4 py-2.5 text-amber-950/55">{book.publisher ?? '—'}</td>
                    <td className="px-4 py-2.5 text-amber-950/70">
                      {book.categoryName ?? '未分类'}
                    </td>
                    <td className="px-4 py-2.5 tabular-nums text-amber-950/70">
                      <span className={(book.stock ?? 0) <= 3 ? 'font-semibold text-orange-700' : ''}>
                        {book.stock ?? 0}
                      </span>
                    </td>
                    <td className="px-4 py-2.5">
                      <button
                        type="button"
                        onClick={() => setEditBookId(book.id)}
                        className={adminGhostBtn}
                      >
                        编辑
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </AdminListPanel>

      <AdminBookCreateDialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onSuccess={showToast}
      />

      <AdminBookActionDialog
        bookId={editBookId}
        open={editBookId != null}
        onClose={() => setEditBookId(null)}
        onSuccess={showToast}
      />
    </AdminPageShell>
  )
}
