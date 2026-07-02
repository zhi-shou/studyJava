import { useMutation, useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  DEFAULT_REVIEW_PAGE_SIZE,
  approveAdminReview,
  deleteAdminReview,
  fetchAdminReviewsPage,
  setAdminReviewHidden,
  type AdminBookReview,
  type ReviewVisibilityFilter,
} from '@/api/adminReviews'
import { AdminEmpty, AdminError, AdminLoading, AdminToast } from '@/components/admin/AdminFeedback'
import { AdminListPanel } from '@/components/admin/AdminPanel'
import { AdminPageShell } from '@/components/admin/AdminPageShell'
import { AdminSegmented } from '@/components/admin/AdminSegmented'
import { ReviewModerationDialog } from '@/components/admin/ReviewModerationDialog'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { Pagination } from '@/components/ui/Pagination'
import { adminInput, adminTableHead, adminTableRow } from '@/lib/adminUi'
import { ApiError } from '@/types/api'

const VISIBILITY_TABS: { value: ReviewVisibilityFilter; label: string }[] = [
  { value: 'all', label: '全部' },
  { value: 'pending', label: '待审核' },
  { value: 'visible', label: '已展示' },
  { value: 'hidden', label: '已隐藏' },
]

const STATUS_LABELS: Record<AdminBookReview['status'], string> = {
  pending: '待审核',
  visible: '已展示',
  hidden: '已隐藏',
}

function StarText({ rating }: { rating: number }) {
  return <span className="text-amber-700">{rating} 星</span>
}

export function AdminReviewsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const initialVisibility = (searchParams.get('visibility') as ReviewVisibilityFilter) || 'all'

  const [query, setQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [page, setPage] = useState(1)
  const [visibility, setVisibility] = useState<ReviewVisibilityFilter>(
    VISIBILITY_TABS.some((t) => t.value === initialVisibility) ? initialVisibility : 'all',
  )
  const [toast, setToast] = useState('')
  const [deleteTarget, setDeleteTarget] = useState<AdminBookReview | null>(null)
  const [moderationReviewId, setModerationReviewId] = useState<number | null>(null)

  const reviewIdParam = searchParams.get('reviewId')

  useEffect(() => {
    if (!reviewIdParam) return
    const id = Number(reviewIdParam)
    if (Number.isFinite(id) && id > 0) {
      setModerationReviewId(id)
    }
  }, [reviewIdParam])

  const closeModeration = () => {
    setModerationReviewId(null)
    if (reviewIdParam) {
      searchParams.delete('reviewId')
      setSearchParams(searchParams, { replace: true })
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query)
      setPage(1)
    }, 300)
    return () => clearTimeout(timer)
  }, [query])

  const showToast = (message: string) => {
    setToast(message)
    setTimeout(() => setToast(''), 3000)
  }

  const { data, isLoading, isError, refetch, isFetching } = useQuery({
    queryKey: ['admin', 'reviews', page, debouncedQuery, visibility],
    queryFn: () =>
      fetchAdminReviewsPage({
        page,
        size: DEFAULT_REVIEW_PAGE_SIZE,
        keyword: debouncedQuery || undefined,
        visibility,
      }),
    staleTime: 0,
  })

  const approveMutation = useMutation({
    mutationFn: approveAdminReview,
    onSuccess: () => {
      showToast('已展示给全体读者')
      void refetch()
    },
    onError: (err) => showToast(err instanceof ApiError ? err.message : '操作失败'),
  })

  const hideMutation = useMutation({
    mutationFn: ({ id, hidden }: { id: number; hidden: boolean }) => setAdminReviewHidden(id, hidden),
    onSuccess: (_, { hidden }) => {
      showToast(hidden ? '已隐藏评论' : '已恢复展示')
      void refetch()
    },
    onError: (err) => showToast(err instanceof ApiError ? err.message : '操作失败'),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: number) => deleteAdminReview(id),
    onSuccess: () => {
      showToast('评论已删除')
      setDeleteTarget(null)
      void refetch()
    },
    onError: (err) => {
      showToast(err instanceof ApiError ? err.message : '删除失败')
      setDeleteTarget(null)
    },
  })

  const reviews = data?.list ?? []
  const total = data?.total ?? 0
  const totalPages = data?.totalPages ?? 0

  return (
    <AdminPageShell
      title="评论管理"
      description="新评论默认待审核，通过后全体读者可见；支持隐藏与删除"
    >
      {toast && <AdminToast message={toast} />}

      <AdminListPanel
        toolbar={
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <AdminSegmented
              value={visibility}
              options={VISIBILITY_TABS}
              onChange={(v) => {
                setVisibility(v)
                setPage(1)
                if (v === 'all') {
                  searchParams.delete('visibility')
                } else {
                  searchParams.set('visibility', v)
                }
                setSearchParams(searchParams, { replace: true })
              }}
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜索书名、读者、评论内容…"
              className={`${adminInput} max-w-md`}
            />
          </div>
        }
        footer={
          !isLoading && !isError && reviews.length > 0 ? (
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
        {!isLoading && !isError && reviews.length === 0 && (
          <AdminEmpty embedded message="暂无评论" />
        )}
        {!isLoading && !isError && reviews.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[920px] text-left text-sm">
              <thead className={adminTableHead}>
                <tr>
                  <th className="px-4 py-2.5">时间</th>
                  <th className="px-4 py-2.5">图书</th>
                  <th className="px-4 py-2.5">读者</th>
                  <th className="px-4 py-2.5">评分</th>
                  <th className="px-4 py-2.5">评论</th>
                  <th className="px-4 py-2.5">状态</th>
                  <th className="px-4 py-2.5">操作</th>
                </tr>
              </thead>
              <tbody>
                {reviews.map((review) => (
                  <tr key={review.id} className={adminTableRow}>
                    <td className="px-4 py-2.5 whitespace-nowrap text-amber-950/55">
                      {review.createdAt}
                    </td>
                    <td className="px-4 py-2.5">
                      <Link
                        to={`/books/${review.bookId}`}
                        className="font-medium text-amber-900 hover:underline"
                      >
                        {review.bookTitle}
                      </Link>
                    </td>
                    <td className="px-4 py-2.5 text-amber-950/80">{review.readerName}</td>
                    <td className="px-4 py-2.5">
                      <StarText rating={review.rating} />
                    </td>
                    <td className="max-w-xs px-4 py-2.5 text-amber-950/70">
                      {review.content?.trim() ? (
                        <span className="line-clamp-2">{review.content}</span>
                      ) : (
                        <span className="text-amber-950/35">—</span>
                      )}
                    </td>
                    <td className="px-4 py-2.5">
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs ${
                          review.status === 'pending'
                            ? 'bg-amber-100 text-amber-900'
                            : review.status === 'visible'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-neutral-200 text-neutral-600'
                        }`}
                      >
                        {STATUS_LABELS[review.status]}
                      </span>
                    </td>
                    <td className="px-4 py-2.5">
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setModerationReviewId(review.id)
                            searchParams.set('reviewId', String(review.id))
                            setSearchParams(searchParams, { replace: true })
                          }}
                          className="rounded-md border border-amber-900/15 px-2.5 py-1 text-xs text-amber-950/80 hover:bg-amber-900/5"
                        >
                          处理
                        </button>
                        {review.status === 'pending' && (
                          <button
                            type="button"
                            disabled={approveMutation.isPending}
                            onClick={() => approveMutation.mutate(review.id)}
                            className="rounded-md border border-emerald-200 px-2.5 py-1 text-xs text-emerald-800 hover:bg-emerald-50 disabled:opacity-60"
                          >
                            展示
                          </button>
                        )}
                        {review.status === 'visible' && (
                          <button
                            type="button"
                            disabled={hideMutation.isPending}
                            onClick={() => hideMutation.mutate({ id: review.id, hidden: true })}
                            className="rounded-md border border-amber-900/15 px-2.5 py-1 text-xs text-amber-950/80 hover:bg-amber-900/5 disabled:opacity-60"
                          >
                            隐藏
                          </button>
                        )}
                        {review.status === 'hidden' && (
                          <button
                            type="button"
                            disabled={hideMutation.isPending}
                            onClick={() => hideMutation.mutate({ id: review.id, hidden: false })}
                            className="rounded-md border border-amber-900/15 px-2.5 py-1 text-xs text-amber-950/80 hover:bg-amber-900/5 disabled:opacity-60"
                          >
                            恢复
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(review)}
                          className="rounded-md border border-red-200 px-2.5 py-1 text-xs text-red-700 hover:bg-red-50"
                        >
                          删除
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </AdminListPanel>

      <ReviewModerationDialog
        open={moderationReviewId != null}
        reviewId={moderationReviewId}
        onClose={closeModeration}
        onDone={showToast}
      />

      <ConfirmDialog
        open={deleteTarget != null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteMutation.mutate(deleteTarget.id)
        }}
        title="删除评论"
        description={
          deleteTarget ? (
            <p>
              确定永久删除{' '}
              <span className="font-medium text-neutral-900">{deleteTarget.readerName}</span> 对《
              {deleteTarget.bookTitle}》的评论吗？此操作不可恢复。
            </p>
          ) : (
            ''
          )
        }
        confirmLabel="删除"
        danger
        loading={deleteMutation.isPending}
      />
    </AdminPageShell>
  )
}
