import { useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { DEFAULT_BORROW_PAGE_SIZE, fetchMyBorrowsPage } from '@/api/borrows'
import { AdminEmpty, AdminError, AdminLoading } from '@/components/admin/AdminFeedback'
import { AdminListPanel } from '@/components/admin/AdminPanel'
import { AdminPageShell } from '@/components/admin/AdminPageShell'
import { AdminSegmented } from '@/components/admin/AdminSegmented'
import { BookCoverThumb } from '@/components/ui/BookCoverThumb'
import { Pagination } from '@/components/ui/Pagination'
import { useDisplayName } from '@/lib/displayName'
import { calcReturnCountdownDays, isActiveBorrow, returnCountdownClass } from '@/lib/borrowUtils'
import { adminInput, adminTableHead, adminTableRow } from '@/lib/adminUi'
import { queryKeys } from '@/lib/queryClient'
import { useAuthStore } from '@/stores/authStore'
import type { BorrowStatusFilter } from '@/types/api'

const STATUS_TABS: { value: BorrowStatusFilter; label: string }[] = [
  { value: 'all', label: '全部' },
  { value: 'active', label: '借阅中' },
  { value: 'returned', label: '已归还' },
]

export function MyBorrowsPage() {
  const userId = useAuthStore((s) => s.userId)
  const displayName = useDisplayName()

  const [query, setQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [status, setStatus] = useState<BorrowStatusFilter>('all')
  const [page, setPage] = useState(1)

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query)
      setPage(1)
    }, 300)
    return () => clearTimeout(timer)
  }, [query])

  const pageParams = {
    page,
    size: DEFAULT_BORROW_PAGE_SIZE,
    status,
    keyword: debouncedQuery || undefined,
  }

  const { data, isLoading, isError, refetch, isFetching } = useQuery({
    queryKey: queryKeys.borrows.minePage(userId, pageParams),
    queryFn: () => fetchMyBorrowsPage(pageParams),
    staleTime: 0,
  })

  const { data: activeSummary } = useQuery({
    queryKey: queryKeys.borrows.minePage(userId, { status: 'active', page: 1, size: 1 }),
    queryFn: () => fetchMyBorrowsPage({ status: 'active', page: 1, size: 1 }),
    staleTime: 30_000,
  })

  const pageRecords = data?.list ?? []
  const total = data?.total ?? 0
  const totalPages = data?.totalPages ?? 0
  const activeTotal = activeSummary?.total ?? 0

  const handleStatusChange = (next: BorrowStatusFilter) => {
    setStatus(next)
    setPage(1)
  }

  const emptyMessage =
    total === 0 && !debouncedQuery && status === 'all' ? (
      <>
        还没有借阅记录，
        <Link to="/books" className="font-medium text-amber-800 underline-offset-2 hover:underline">
          去书架看看
        </Link>
      </>
    ) : (
      '没有匹配的记录'
    )

  return (
    <div className="relative mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      <AdminPageShell
        title="我的借阅"
        description={
          <>
            {displayName ? `${displayName} · ` : null}
            共 {total} 条记录
            {activeTotal > 0 ? (
              <>
                ，当前{' '}
                <span className="rounded bg-amber-100 px-1.5 py-0.5 font-semibold tabular-nums text-amber-800">
                  {activeTotal}
                </span>{' '}
                本在借
              </>
            ) : null}
            {activeTotal > 0 ? (
              <span className="mt-1 block text-neutral-500">还书请联系管理员办理</span>
            ) : null}
          </>
        }
      >
        <AdminListPanel
          toolbar={
            <>
              <AdminSegmented value={status} options={STATUS_TABS} onChange={handleStatusChange} />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="搜索书名或记录 ID…"
                className={`${adminInput} sm:ml-auto sm:max-w-xs`}
              />
            </>
          }
          footer={
            !isLoading && !isError && pageRecords.length > 0 ? (
              <Pagination
                variant="admin"
                page={page}
                totalPages={Math.max(1, totalPages)}
                total={total}
                disabled={isFetching}
                onPageChange={setPage}
              />
            ) : undefined
          }
        >
          {isLoading && <AdminLoading embedded />}

          {isError && <AdminError embedded onRetry={() => void refetch()} />}

          {!isLoading && !isError && pageRecords.length === 0 && (
            <AdminEmpty embedded message={emptyMessage} />
          )}

          {!isLoading && !isError && pageRecords.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className={adminTableHead}>
                  <tr>
                    <th className="px-4 py-2.5">封面</th>
                    <th className="px-4 py-2.5">书名</th>
                    <th className="px-4 py-2.5">天数</th>
                    <th className="px-4 py-2.5">借出</th>
                    <th className="px-4 py-2.5">归还倒计时</th>
                    <th className="px-4 py-2.5">归还</th>
                    <th className="px-4 py-2.5">状态</th>
                  </tr>
                </thead>
                <tbody>
                  {pageRecords.map((record) => {
                    const active = isActiveBorrow(record)
                    const countdown =
                      active && record.borrowDays != null
                        ? calcReturnCountdownDays(record.borrowDate, record.borrowDays)
                        : null
                    return (
                      <tr key={record.id} className={adminTableRow}>
                        <td className="px-4 py-2.5">
                          <BookCoverThumb
                            bookId={record.bookId}
                            title={record.title}
                            hasCover={record.hasCover}
                          />
                        </td>
                        <td className="px-4 py-2.5 font-medium text-amber-950">{record.title}</td>
                        <td className="px-4 py-2.5 tabular-nums text-amber-950/70">
                          {record.borrowDays != null ? `${record.borrowDays} 天` : '—'}
                        </td>
                        <td className="px-4 py-2.5 text-amber-950/55">{record.borrowDate}</td>
                        <td className="px-4 py-2.5">
                          {countdown != null ? (
                            <span className={returnCountdownClass(countdown)}>
                              {countdown} 天
                            </span>
                          ) : (
                            <span className="text-amber-950/30">—</span>
                          )}
                        </td>
                        <td className="px-4 py-2.5 text-amber-950/55">{record.returnDate ?? '—'}</td>
                        <td className="px-4 py-2.5">
                          <span
                            className={`inline-flex rounded px-2 py-0.5 text-xs font-medium ${
                              active
                                ? 'bg-amber-500/15 text-amber-800 ring-1 ring-amber-600/15'
                                : 'bg-amber-950/5 text-amber-950/50'
                            }`}
                          >
                            {active ? '借阅中' : '已归还'}
                          </span>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </AdminListPanel>
      </AdminPageShell>
    </div>
  )
}
