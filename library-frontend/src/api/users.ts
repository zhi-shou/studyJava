import { apiClient, getData } from '@/api/client'
import type {
  AdminCreateUserRequest,
  AdminResetPasswordRequest,
  AdminUpdateUserRequest,
  AdminUser,
  ApiResponse,
  PageResult,
  UserPageParams,
} from '@/types/api'

export const DEFAULT_USER_PAGE_SIZE = 10

export async function fetchUsersPage(
  params: UserPageParams = {},
): Promise<PageResult<AdminUser>> {
  return getData(
    apiClient.get<ApiResponse<PageResult<AdminUser>>>('/admin/users/page', {
      params: {
        page: params.page ?? 1,
        size: params.size ?? DEFAULT_USER_PAGE_SIZE,
      },
    }),
  )
}

export async function createAdminUser(request: AdminCreateUserRequest): Promise<string> {
  return getData(apiClient.post<ApiResponse<string>>('/admin/users', request))
}

export async function resetAdminUserPassword(
  userId: number,
  request: AdminResetPasswordRequest,
): Promise<string> {
  return getData(
    apiClient.post<ApiResponse<string>>(`/admin/users/${userId}/reset-password`, request),
  )
}

export async function updateAdminUser(
  userId: number,
  request: AdminUpdateUserRequest,
): Promise<string> {
  return getData(apiClient.put<ApiResponse<string>>(`/admin/users/${userId}`, request))
}
