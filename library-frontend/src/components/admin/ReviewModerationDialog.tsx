import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import {
  approveAdminReview,
  deleteAdminReview,
  fetchAdminReview,
  setAdminReviewHidden,
} from '@/api/adminReviews'
import { markAdminNotificationRead } from '@/api/adminNotifications'
import { Modal } from '@/components/ui/Modal'
import { adminPrimaryBtn, adminSecondaryBtn } from '@/lib/adminUi'
import { ApiError } from '@/types/api'

interface ReviewModerationDialogProps {
  reviewId: number | null
  notificationId?: number | null
  open: boolean
  onClose: () => void
  onDone?: (message: string) => void
}

function StarText({ rating }: { rating: number }) {
  return (
    <span className="text-amber-600">
      {'★'.repeat(rating)}
      {'☆'.repeat(5 - rating)}
    </span>
  )
}

export function ReviewModerationDialog({
  reviewId,
  notificationId,
  open,
  onClose,
  onDone,
}: ReviewModerationDialogProps) {
  const queryClient = useQueryClient()
  const markedReadRef = useRef<number | null>(null)

  const reviewQuery = useQuery({
    queryKey: ['admin', 'reviews', 'detail', reviewId],
    queryFn: () => fetchAdminReview(reviewId!),
    enabled: open && reviewId != null,
  })

  useEffect(() => {
    if (!open || notificationId == null || markedReadRef.current === notificationId) return
    markedReadRef.current = notificationId
    void markAdminNotificationRead(notificationId).then(() => {
      void queryClient.invalidateQueries({ queryKey: ['admin', 'notifications'] })
    })
  }, [open, notificationId, queryClient])

  useEffect(() => {
    if (!open) markedReadRef.current = null
  }, [open])

  const invalidateAll = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['admin', 'reviews'] }),
      queryClient.invalidateQueries({ queryKey: ['admin', 'notifications'] }),
    ])
  }

  const approveMutation = useMutation({
    mutationFn: approveAdminReview,
    onSuccess: async () => {
      await invalidateAll()
      onDone?.('已展示给全体读者')
      onClose()
    },
    onError: (err) => onDone?.(err instanceof ApiError ? err.message : '操作失败'),
  })

  const hideMutation = useMutation({
    mutationFn: ({ id, hidden }: { id: number; hidden: boolean }) => setAdminReviewHidden(id, hidden),
    onSuccess: async (_, { hidden }) => {
      await invalidateAll()
      onDone?.(hidden ? '已隐藏评论' : '已恢复展示')
      onClose()
    },
    onError: (err) => onDone?.(err instanceof ApiError ? err.message : '操作失败'),
  })

  const deleteMutation = useMutation({
    mutationFn: deleteAdminReview,
    onSuccess: async () => {
      await invalidateAll()
      onDone?.('评论已删除')
      onClose()
    },
    onError: (err) => onDone?.(err instanceof ApiError ? err.message : '删除失败'),
  })

  const review = reviewQuery.data
  const busy = approveMutation.isPending || hideMutation.isPending || deleteMutation.isPending

  return (
    <Modal
      open={open}
      onClose={() => {
        if (!busy) onClose()
      }}
      title="处理评论"
      warm
      footer={
        review ? (
          <div className="flex flex-wrap gap-2">
            {!review.publicVisible && (
              <button
                type="button"
                disabled={busy}
                onClick={() => approveMutation.mutate(review.id)}
                className={adminPrimaryBtn}
              >
                {approveMutation.isPending ? '处理中…' : '展示给读者'}
              </button>
            )}
            {review.publicVisible && review.status === 'visible' && (
              <button
                type="button"
                disabled={busy}
                onClick={() => hideMutation.mutate({ id: review.id, hidden: true })}
                className={adminSecondaryBtn}
              >
                隐藏
              </button>
            )}
            {review.status === 'hidden' && review.publicVisible && (
              <button
                type="button"
                disabled={busy}
                onClick={() => hideMutation.mutate({ id: review.id, hidden: false })}
                className={adminSecondaryBtn}
              >
                恢复展示
              </button>
            )}
            {review.status === 'hidden' && !review.publicVisible && (
              <button
                type="button"
                disabled={busy}
                onClick={() => hideMutation.mutate({ id: review.id, hidden: false })}
                className={adminSecondaryBtn}
              >
                取消隐藏
              </button>
            )}
            {review.status === 'pending' && (
              <button
                type="button"
                disabled={busy}
                onClick={() => hideMutation.mutate({ id: review.id, hidden: true })}
                className={adminSecondaryBtn}
              >
                隐藏
              </button>
            )}
            <button
              type="button"
              disabled={busy}
              onClick={() => deleteMutation.mutate(review.id)}
              className="min-h-11 rounded-xl border border-red-200 px-4 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-60"
            >
              删除
            </button>
          </div>
        ) : undefined
      }
    >
      {reviewQuery.isLoading && <p className="text-sm text-neutral-500">加载评论…</p>}
      {reviewQuery.isError && <p className="text-sm text-red-700">加载失败</p>}
      {review && (
        <div className="space-y-4 text-sm text-neutral-700">
          <div>
            <p className="text-xs uppercase tracking-wide text-neutral-400">图书</p>
            <Link to={`/books/${review.bookId}`} className="font-medium text-amber-900 hover:underline">
              {review.bookTitle}
            </Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <p className="text-xs uppercase tracking-wide text-neutral-400">读者</p>
              <p className="font-medium text-neutral-900">{review.readerName}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-neutral-400">评分</p>
              <StarText rating={review.rating} />
            </div>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-neutral-400">评论</p>
            <p className="mt-1 leading-relaxed whitespace-pre-wrap">
              {review.content?.trim() || '（仅评分，无文字）'}
            </p>
          </div>
          <p className="text-xs text-neutral-400">{review.createdAt}</p>
        </div>
      )}
    </Modal>
  )
}
