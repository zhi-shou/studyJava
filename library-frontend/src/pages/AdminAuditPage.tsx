import { useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { DEFAULT_AUDIT_PAGE_SIZE, fetchAuditPage } from '@/api/audit'
import { AdminEmpty, AdminError, AdminLoading } from '@/components/admin/AdminFeedback'
import { AdminListPanel } from '@/components/admin/AdminPanel'
import { AdminPageShell } from '@/components/admin/AdminPageShell'
import { Pagination } from '@/components/ui/Pagination'
import { adminInput, adminTableHead, adminTableRow } from '@/lib/adminUi'

const ACTION_LABELS: Record<string, string> = {
  DELETE_BOOK: '删除图书',
  RETURN_BOOK: '还书',
  RESET_PASSWORD: '重置密码',
  DELETE_REVIEW: '删除评论',
  APPROVE_REVIEW: '展示评论',
  HIDE_REVIEW: '隐藏评论',
  UNHIDE_REVIEW: '恢复评论',
}

export function AdminAuditPage() {
  const [query, setQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [page, setPage] = useState(1)

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query)
      setPage(1)
    }, 300)
    return () => clearTimeout(timer)
  }, [query])

  const { data, isLoading, isError, refetch, isFetching } = useQuery({
    queryKey: ['admin', 'audit', page, debouncedQuery],
    queryFn: () =>
      fetchAuditPage({
        page,
        size: DEFAULT_AUDIT_PAGE_SIZE,
        keyword: debouncedQuery || undefined,
      }),
    staleTime: 0,
  })

  const logs = data?.list ?? []
  const total = data?.total ?? 0
  const totalPages = data?.totalPages ?? 0

  return (
    <AdminPageShell
      title="审计日志"
      description="记录删书、还书、重置密码等敏感操作"
    >
      <AdminListPanel
        toolbar={
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索操作人、动作、详情…"
            className={`${adminInput} max-w-md`}
          />
        }
        footer={
          !isLoading && !isError && logs.length > 0 ? (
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
        {!isLoading && !isError && logs.length === 0 && (
          <AdminEmpty embedded message="暂无审计记录" />
        )}
        {!isLoading && !isError && logs.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className={adminTableHead}>
                <tr>
                  <th className="px-4 py-2.5">时间</th>
                  <th className="px-4 py-2.5">操作人</th>
                  <th className="px-4 py-2.5">动作</th>
                  <th className="px-4 py-2.5">对象</th>
                  <th className="px-4 py-2.5">详情</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log.id} className={adminTableRow}>
                    <td className="px-4 py-2.5 whitespace-nowrap text-amber-950/55">
                      {log.createdAt}
                    </td>
                    <td className="px-4 py-2.5 font-medium text-amber-950">{log.username}</td>
                    <td className="px-4 py-2.5 text-amber-950/80">
                      {ACTION_LABELS[log.action] ?? log.action}
                    </td>
                    <td className="px-4 py-2.5 text-amber-950/70">
                      {log.targetType ?? '—'}
                      {log.targetId != null ? ` #${log.targetId}` : ''}
                    </td>
                    <td className="px-4 py-2.5 text-amber-950/70">{log.detail ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </AdminListPanel>
    </AdminPageShell>
  )
}
