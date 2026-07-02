import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useMemo, useState } from 'react'
import {
  DEFAULT_BORROW_PAGE_SIZE,
  fetchAllBorrowsForExport,
  fetchBorrowsPage,
  returnBooksBatch,
} from '@/api/borrows'
import { AdminEmpty, AdminError, AdminLoading, AdminToast } from '@/components/admin/AdminFeedback'
import { AdminPageShell } from '@/components/admin/AdminPageShell'
import { AdminListPanel } from '@/components/admin/AdminPanel'
import { AdminSegmented } from '@/components/admin/AdminSegmented'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { BookCoverThumb } from '@/components/ui/BookCoverThumb'
import { Pagination } from '@/components/ui/Pagination'
import { returnErrorMessage, useReturnMutation } from '@/hooks/useReturnMutation'
import { calcReturnCountdownDays, isActiveBorrow, returnCountdownClass } from '@/lib/borrowUtils'
import { downloadCsv } from '@/lib/exportCsv'
import { adminGhostBtn, adminInput, adminPrimaryBtn, adminTableHead, adminTableRow } from '@/lib/adminUi'
import { queryKeys } from '@/lib/queryClient'
import type { BorrowRecord, BorrowSortFilter, BorrowStatusFilter } from '@/types/api'

const STATUS_TABS: { value: BorrowStatusFilter; label: string }[] = [
  { value: 'all', label: '全部' },
  { value: 'active', label: '借阅中' },
  { value: 'due_soon', label: '即将到期' },
  { value: 'overdue', label: '已逾期' },
  { value: 'returned', label: '已归还' },
]

const SORT_TABS: { value: BorrowSortFilter; label: string }[] = [
  { value: 'latest', label: '最新借出' },
  { value: 'dueAsc', label: '应还日↑' },
]

export function AdminAllBorrowsPage() {
  const queryClient = useQueryClient()
  const [query, setQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [status, setStatus] = useState<BorrowStatusFilter>('all')
  const [sort, setSort] = useState<BorrowSortFilter>('latest')
  const [page, setPage] = useState(1)
  const [toast, setToast] = useState('')
  const [returnTarget, setReturnTarget] = useState<BorrowRecord | null>(null)
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set())
  const [batchConfirmOpen, setBatchConfirmOpen] = useState(false)
  const [exporting, setExporting] = useState(false)
  const returnMutation = useReturnMutation()

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query)
      setPage(1)
    }, 300)
    return () => clearTimeout(timer)
  }, [query])

  useEffect(() => {
    setSelectedIds(new Set())
  }, [status, sort, debouncedQuery, page])

  const pageParams = {
    page,
    size: DEFAULT_BORROW_PAGE_SIZE,
    status,
    sort,
    keyword: debouncedQuery || undefined,
  }

  const { data, isLoading, isError, refetch, isFetching } = useQuery({
    queryKey: queryKeys.borrows.page(pageParams),
    queryFn: () => fetchBorrowsPage(pageParams),
    staleTime: 0,
  })

  const records = data?.list ?? []
  const total = data?.total ?? 0
  const totalPages = data?.totalPages ?? 0
  const activeTotal = data?.activeTotal ?? 0

  const activeRecords = useMemo(
    () => records.filter((record) => isActiveBorrow(record)),
    [records],
  )

  const allActiveSelected =
    activeRecords.length > 0 && activeRecords.every((record) => selectedIds.has(record.id))

  const showToast = (message: string) => {
    setToast(message)
    setTimeout(() => setToast(''), 3000)
  }

  const handleStatusChange = (next: BorrowStatusFilter) => {
    setStatus(next)
    setPage(1)
  }

  const handleSortChange = (next: BorrowSortFilter) => {
    setSort(next)
    setPage(1)
  }

  const toggleSelect = (id: number) => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const toggleSelectAllActive = () => {
    if (allActiveSelected) {
      setSelectedIds(new Set())
      return
    }
    setSelectedIds(new Set(activeRecords.map((record) => record.id)))
  }

  const handleReturnConfirm = async () => {
    if (!returnTarget) return
    try {
      const message = await returnMutation.mutateAsync({ borrowId: returnTarget.id })
      setReturnTarget(null)
      showToast(message)
    } catch (err) {
      showToast(returnErrorMessage(err))
      setReturnTarget(null)
    }
  }

  const handleBatchReturn = async () => {
    const ids = [...selectedIds]
    if (ids.length === 0) return
    try {
      const message = await returnBooksBatch({ borrowIds: ids })
      setBatchConfirmOpen(false)
      setSelectedIds(new Set())
      showToast(message)
      void queryClient.invalidateQueries({ queryKey: ['borrows', 'page'] })
      void queryClient.invalidateQueries({ queryKey: queryKeys.books.all })
    } catch (err) {
      showToast(returnErrorMessage(err))
      setBatchConfirmOpen(false)
    }
  }

  const handleExportCsv = async () => {
    setExporting(true)
    try {
      const rows = await fetchAllBorrowsForExport({
        status,
        sort,
        keyword: debouncedQuery || undefined,
      })
      downloadCsv(
        `borrows-${status}-${new Date().toISOString().slice(0, 10)}.csv`,
        ['ID', '书名', '读者', '借阅天数', '借出时间', '归还倒计时(天)', '归还时间', '状态'],
        rows.map((record) => {
          const active = isActiveBorrow(record)
          const countdown =
            active && record.borrowDays != null
              ? calcReturnCountdownDays(record.borrowDate, record.borrowDays)
              : null
          return [
            String(record.id),
            record.title,
            record.name,
            record.borrowDays != null ? String(record.borrowDays) : '',
            record.borrowDate,
            countdown != null ? String(countdown) : '',
            record.returnDate ?? '',
            active ? '借阅中' : '已归还',
          ]
        }),
      )
      showToast(`已导出 ${rows.length} 条记录`)
    } catch {
      showToast('导出失败，请稍后重试')
    } finally {
      setExporting(false)
    }
  }

  return (
    <AdminPageShell
      title="全部借阅"
      description={
        <>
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
        </>
      }
      actions={
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => void handleExportCsv()}
            disabled={exporting || isLoading}
            className={adminGhostBtn}
          >
            {exporting ? '导出中…' : '导出 CSV'}
          </button>
          {selectedIds.size > 0 && (
            <button
              type="button"
              onClick={() => setBatchConfirmOpen(true)}
              className={adminPrimaryBtn}
            >
              批量还书 ({selectedIds.size})
            </button>
          )}
        </div>
      }
    >
      {toast && <AdminToast message={toast} />}

      <AdminListPanel
        toolbar={
          <div className="flex w-full flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
            <AdminSegmented value={status} options={STATUS_TABS} onChange={handleStatusChange} />
            <AdminSegmented value={sort} options={SORT_TABS} onChange={handleSortChange} />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜索书名、读者或记录 ID…"
              className={`${adminInput} sm:ml-auto sm:max-w-xs`}
            />
          </div>
        }
        footer={
          !isLoading && !isError && records.length > 0 ? (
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

        {!isLoading && !isError && records.length === 0 && (
          <AdminEmpty
            embedded
            message={debouncedQuery || status !== 'all' ? '没有匹配的记录' : '暂无借阅记录'}
          />
        )}

        {!isLoading && !isError && records.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[960px] text-left text-sm">
              <thead className={adminTableHead}>
                <tr>
                  <th className="px-4 py-2.5">
                    <input
                      type="checkbox"
                      checked={allActiveSelected}
                      onChange={toggleSelectAllActive}
                      aria-label="全选本页借阅中记录"
                      className="rounded border-amber-900/20"
                    />
                  </th>
                  <th className="px-4 py-2.5">ID</th>
                  <th className="px-4 py-2.5">封面</th>
                  <th className="px-4 py-2.5">书名</th>
                  <th className="px-4 py-2.5">读者</th>
                  <th className="px-4 py-2.5">天数</th>
                  <th className="px-4 py-2.5">借出</th>
                  <th className="px-4 py-2.5">归还倒计时</th>
                  <th className="px-4 py-2.5">归还</th>
                  <th className="px-4 py-2.5">状态</th>
                  <th className="px-4 py-2.5">操作</th>
                </tr>
              </thead>
              <tbody>
                {records.map((record) => {
                  const active = isActiveBorrow(record)
                  const countdown =
                    active && record.borrowDays != null
                      ? calcReturnCountdownDays(record.borrowDate, record.borrowDays)
                      : null
                  return (
                    <tr key={record.id} className={adminTableRow}>
                      <td className="px-4 py-2.5">
                        {active ? (
                          <input
                            type="checkbox"
                            checked={selectedIds.has(record.id)}
                            onChange={() => toggleSelect(record.id)}
                            aria-label={`选择记录 ${record.id}`}
                            className="rounded border-amber-900/20"
                          />
                        ) : (
                          <span className="text-amber-950/20">—</span>
                        )}
                      </td>
                      <td className="px-4 py-2.5 tabular-nums text-amber-950/70">{record.id}</td>
                      <td className="px-4 py-2.5">
                        <BookCoverThumb
                          bookId={record.bookId}
                          title={record.title}
                          hasCover={record.hasCover}
                        />
                      </td>
                      <td className="px-4 py-2.5 font-medium text-amber-950">{record.title}</td>
                      <td className="px-4 py-2.5 text-amber-950/70">{record.name}</td>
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
                      <td className="px-4 py-2.5">
                        {active ? (
                          <button
                            type="button"
                            disabled={returnMutation.isPending}
                            onClick={() => setReturnTarget(record)}
                            className={`${adminPrimaryBtn} !min-h-8 !px-2.5 !text-xs`}
                          >
                            还书
                          </button>
                        ) : (
                          <span className="text-xs text-amber-950/30">—</span>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </AdminListPanel>

      <ConfirmDialog
        open={returnTarget != null}
        onClose={() => setReturnTarget(null)}
        onConfirm={() => void handleReturnConfirm()}
        title="确认还书"
        description={
          returnTarget ? (
            <>
              确定为读者{' '}
              <span className="font-medium text-neutral-900">{returnTarget.name}</span>{' '}
              归还《
              <span className="font-medium text-neutral-900">{returnTarget.title}</span>
              》吗？
              <span className="mt-2 block text-neutral-600">还书后库存将自动加 1。</span>
            </>
          ) : null
        }
        confirmLabel="确认还书"
        loading={returnMutation.isPending}
      />

      <ConfirmDialog
        open={batchConfirmOpen}
        onClose={() => setBatchConfirmOpen(false)}
        onConfirm={() => void handleBatchReturn()}
        title="批量还书"
        description={
          <>
            确认归还选中的{' '}
            <span className="font-medium text-neutral-900">{selectedIds.size}</span>{' '}
            笔借阅记录？已归还或无效记录将自动跳过。
          </>
        }
        confirmLabel="确认批量还书"
        loading={returnMutation.isPending}
      />
    </AdminPageShell>
  )
}
