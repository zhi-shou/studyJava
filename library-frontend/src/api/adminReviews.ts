import { apiClient, getData } from '@/api/client'
import type { ApiResponse, PageResult } from '@/types/api'

export type AdminReviewStatus = 'pending' | 'visible' | 'hidden'

export interface AdminBookReview {
  id: number
  bookId: number
  bookTitle: string
  readerId: number
  readerName: string
  rating: number
  content: string | null
  createdAt: string
  hidden: boolean
  publicVisible: boolean
  status: AdminReviewStatus
}

export type ReviewVisibilityFilter = 'all' | AdminReviewStatus

export interface AdminReviewPageParams {
  page?: number
  size?: number
  keyword?: string
  visibility?: ReviewVisibilityFilter
}

export const DEFAULT_REVIEW_PAGE_SIZE = 10

export async function fetchAdminReviewsPage(
  params: AdminReviewPageParams = {},
): Promise<PageResult<AdminBookReview>> {
  return getData(
    apiClient.get<ApiResponse<PageResult<AdminBookReview>>>('/admin/reviews/page', {
      params: {
        page: params.page ?? 1,
        size: params.size ?? DEFAULT_REVIEW_PAGE_SIZE,
        keyword: params.keyword || undefined,
        visibility: params.visibility && params.visibility !== 'all' ? params.visibility : undefined,
      },
    }),
  )
}

export async function fetchAdminReview(id: number): Promise<AdminBookReview> {
  return getData(apiClient.get<ApiResponse<AdminBookReview>>(`/admin/reviews/${id}`))
}

export async function approveAdminReview(id: number): Promise<void> {
  await getData(apiClient.put<ApiResponse<null>>(`/admin/reviews/${id}/approve`))
}

export async function setAdminReviewHidden(id: number, hidden: boolean): Promise<void> {
  await getData(apiClient.put<ApiResponse<null>>(`/admin/reviews/${id}/hidden`, { hidden }))
}

export async function deleteAdminReview(id: number): Promise<void> {
  await getData(apiClient.delete<ApiResponse<null>>(`/admin/reviews/${id}`))
}
