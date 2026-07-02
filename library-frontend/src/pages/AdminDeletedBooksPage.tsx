import { useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { DEFAULT_BOOK_PAGE_SIZE, fetchDeletedBooksPage } from '@/api/books'
import { AdminEmpty, AdminError, AdminLoading, AdminToast } from '@/components/admin/AdminFeedback'
import { AdminPageShell } from '@/components/admin/AdminPageShell'
import { AdminListPanel } from '@/components/admin/AdminPanel'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { BookCoverThumb } from '@/components/ui/BookCoverThumb'
import { Pagination } from '@/components/ui/Pagination'
import { adminErrorMessage, useAdminBookMutation } from '@/hooks/useAdminBookMutation'
import { adminInput, adminPrimaryBtn, adminTableHead, adminTableRow } from '@/lib/adminUi'
import { queryKeys } from '@/lib/queryClient'

export function AdminDeletedBooksPage() {
  const [query, setQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [page, setPage] = useState(1)
  const [toast, setToast] = useState('')
  const [restoreTarget, setRestoreTarget] = useState<{ id: number; title: string } | null>(null)
  const { restoreMutation } = useAdminBookMutation()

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
    keyword: debouncedQuery || undefined,
  }

  const { data, isLoading, isError, refetch, isFetching } = useQuery({
    queryKey: queryKeys.books.deletedPage(pageParams),
    queryFn: () => fetchDeletedBooksPage(pageParams),
    staleTime: 0,
  })

  const books = data?.list ?? []
  const total = data?.total ?? 0
  const totalPages = data?.totalPages ?? 0

  const handleRestoreConfirm = async () => {
    if (!restoreTarget) return
    try {
      const message = await restoreMutation.mutateAsync(restoreTarget.id)
      setRestoreTarget(null)
      setToast(message)
      setTimeout(() => setToast(''), 3000)
    } catch (err) {
      setToast(adminErrorMessage(err))
      setRestoreTarget(null)
    }
  }

  return (
    <AdminPageShell
      title="已删图书"
      description={`回收站共 ${total} 本 · 可恢复至书架继续借阅`}
    >
      {toast && <AdminToast message={toast} />}

      <AdminListPanel
        toolbar={
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索书名、作者或 ID…"
            className={`${adminInput} sm:max-w-sm`}
          />
        }
        footer={
          !isLoading && !isError && books.length > 0 ? (
            <Pagination
              variant="admin"
              page={page}
              totalPages={totalPages}
              total={total}
              disabled={isFetching}
              onPageChange={setPage}
            />
          ) : undefined
        }
      >
        {isLoading && <AdminLoading embedded />}

        {isError && <AdminError embedded onRetry={() => void refetch()} />}

        {!isLoading && !isError && books.length === 0 && (
          <AdminEmpty
            embedded
            message={total === 0 && !debouncedQuery ? '暂无已删图书' : '没有匹配的图书'}
          />
        )}

        {!isLoading && !isError && books.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className={adminTableHead}>
                <tr>
                  <th className="px-4 py-2.5">ID</th>
                  <th className="px-4 py-2.5">封面</th>
                  <th className="px-4 py-2.5">书名</th>
                  <th className="px-4 py-2.5">作者</th>
                  <th className="px-4 py-2.5">库存</th>
                  <th className="px-4 py-2.5">下架时间</th>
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
                    <td className="px-4 py-2.5 tabular-nums text-amber-950/70">{book.stock}</td>
                    <td className="px-4 py-2.5 text-amber-950/55">{book.deletedAt}</td>
                    <td className="px-4 py-2.5">
                      <button
                        type="button"
                        disabled={restoreMutation.isPending}
                        onClick={() => setRestoreTarget({ id: book.id, title: book.title })}
                        className={`${adminPrimaryBtn} !min-h-8 !px-2.5 !text-xs`}
                      >
                        恢复
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </AdminListPanel>

      <ConfirmDialog
        open={restoreTarget != null}
        onClose={() => setRestoreTarget(null)}
        onConfirm={() => void handleRestoreConfirm()}
        title="确认恢复"
        description={
          restoreTarget ? (
            <>
              确定恢复《
              <span className="font-medium text-neutral-900">{restoreTarget.title}</span>
              》到书架吗？
            </>
          ) : null
        }
        confirmLabel="确认恢复"
        loading={restoreMutation.isPending}
      />
    </AdminPageShell>
  )
}
