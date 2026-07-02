import { apiClient, getData } from '@/api/client'
import type { ApiResponse, PageResult } from '@/types/api'

export interface AuditLog {
  id: number
  userId: number
  username: string
  action: string
  targetType: string | null
  targetId: number | null
  detail: string | null
  createdAt: string
}

export interface AuditPageParams {
  page?: number
  size?: number
  keyword?: string
}

export const DEFAULT_AUDIT_PAGE_SIZE = 10

export async function fetchAuditPage(
  params: AuditPageParams = {},
): Promise<PageResult<AuditLog>> {
  return getData(
    apiClient.get<ApiResponse<PageResult<AuditLog>>>('/admin/audit/page', {
      params: {
        page: params.page ?? 1,
        size: params.size ?? DEFAULT_AUDIT_PAGE_SIZE,
        keyword: params.keyword || undefined,
      },
    }),
  )
}
