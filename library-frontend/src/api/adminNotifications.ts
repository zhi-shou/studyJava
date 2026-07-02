import { apiClient, getData } from '@/api/client'
import type { ApiResponse, PageResult } from '@/types/api'

export interface AdminNotification {
  id: number
  type: string
  reviewId: number
  title: string
  summary: string | null
  read: boolean
  createdAt: string
}

export async function fetchAdminUnreadCount(): Promise<number> {
  return getData(apiClient.get<ApiResponse<number>>('/admin/notifications/unread-count'))
}

export async function fetchAdminNotificationsPage(
  page = 1,
  size = 10,
): Promise<PageResult<AdminNotification>> {
  return getData(
    apiClient.get<ApiResponse<PageResult<AdminNotification>>>('/admin/notifications/page', {
      params: { page, size },
    }),
  )
}

export async function markAdminNotificationRead(id: number): Promise<void> {
  await getData(apiClient.put<ApiResponse<null>>(`/admin/notifications/${id}/read`))
}
