import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  fetchAdminNotificationsPage,
  fetchAdminUnreadCount,
} from '@/api/adminNotifications'
import { AdminToast } from '@/components/admin/AdminFeedback'
import { ReviewModerationDialog } from '@/components/admin/ReviewModerationDialog'

export function AdminNotificationBell() {
  const queryClient = useQueryClient()
  const [open, setOpen] = useState(false)
  const [toast, setToast] = useState('')
  const [moderationReviewId, setModerationReviewId] = useState<number | null>(null)
  const [moderationNotificationId, setModerationNotificationId] = useState<number | null>(null)
  const panelRef = useRef<HTMLDivElement>(null)

  const unreadQuery = useQuery({
    queryKey: ['admin', 'notifications', 'unread-count'],
    queryFn: fetchAdminUnreadCount,
    staleTime: 0,
    refetchInterval: 10_000,
    refetchIntervalInBackground: true,
    refetchOnWindowFocus: true,
  })

  useEffect(() => {
    const onFocus = () => {
      void queryClient.invalidateQueries({ queryKey: ['admin', 'notifications'] })
    }
    window.addEventListener('focus', onFocus)
    return () => window.removeEventListener('focus', onFocus)
  }, [queryClient])

  const listQuery = useQuery({
    queryKey: ['admin', 'notifications', 'list'],
    queryFn: () => fetchAdminNotificationsPage(1, 8),
    enabled: open,
    staleTime: 0,
    refetchInterval: open ? 10_000 : false,
    refetchIntervalInBackground: true,
  })

  useEffect(() => {
    if (!open) return
    const onPointerDown = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', onPointerDown)
    return () => document.removeEventListener('mousedown', onPointerDown)
  }, [open])

  const unread = unreadQuery.data ?? 0
  const notifications = listQuery.data?.list ?? []

  const showToast = (message: string) => {
    setToast(message)
    setTimeout(() => setToast(''), 3000)
  }

  const openModeration = (reviewId: number, notificationId: number) => {
    setOpen(false)
    setModerationReviewId(reviewId)
    setModerationNotificationId(notificationId)
    void queryClient.invalidateQueries({ queryKey: ['admin', 'notifications', 'unread-count'] })
  }

  return (
    <>
      {toast && <AdminToast message={toast} />}

      <div ref={panelRef} className="relative">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="relative inline-flex min-h-9 min-w-9 items-center justify-center rounded-md text-neutral-600 transition-colors hover:bg-amber-900/5 hover:text-neutral-900"
          aria-label={`消息通知${unread > 0 ? `，${unread} 条未读` : ''}`}
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M15 17H9l-1 2h8l-1-2Z" strokeLinecap="round" strokeLinejoin="round" />
            <path
              d="M18 8a6 6 0 1 0-12 0c0 7-2 7-2 7h16s-2 0-2-7Z"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          {unread > 0 && (
            <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-semibold text-white">
              {unread > 99 ? '99+' : unread}
            </span>
          )}
        </button>

        {open && (
          <div className="absolute right-0 top-full z-50 mt-2 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-xl border border-amber-900/10 bg-[#faf7f2] shadow-xl">
            <div className="border-b border-amber-900/10 px-4 py-3">
              <p className="text-sm font-semibold text-neutral-900">消息</p>
              <p className="mt-0.5 text-xs text-neutral-500">新评论待审核时会提醒</p>
            </div>
            <div className="max-h-80 overflow-y-auto">
              {listQuery.isLoading && (
                <p className="px-4 py-6 text-center text-sm text-neutral-500">加载中…</p>
              )}
              {!listQuery.isLoading && notifications.length === 0 && (
                <p className="px-4 py-6 text-center text-sm text-neutral-500">暂无消息</p>
              )}
              {notifications.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => openModeration(item.reviewId, item.id)}
                  className={`block w-full border-b border-amber-900/5 px-4 py-3 text-left transition-colors hover:bg-amber-900/5 ${
                    !item.read ? 'bg-amber-50/80' : ''
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-medium text-neutral-900">{item.title}</p>
                    {!item.read && (
                      <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-red-500" aria-hidden />
                    )}
                  </div>
                  {item.summary && (
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-neutral-600">
                      {item.summary}
                    </p>
                  )}
                  <p className="mt-1 text-[11px] text-neutral-400">{item.createdAt}</p>
                </button>
              ))}
            </div>
            <div className="border-t border-amber-900/10 px-4 py-2.5">
              <Link
                to="/admin/reviews?visibility=pending"
                onClick={() => setOpen(false)}
                className="text-xs font-medium text-amber-900 hover:underline"
              >
                查看全部待审核评论 →
              </Link>
            </div>
          </div>
        )}
      </div>

      <ReviewModerationDialog
        open={moderationReviewId != null}
        reviewId={moderationReviewId}
        notificationId={moderationNotificationId}
        onClose={() => {
          setModerationReviewId(null)
          setModerationNotificationId(null)
        }}
        onDone={showToast}
      />
    </>
  )
}
