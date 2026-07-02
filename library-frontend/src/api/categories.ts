import { apiClient, getData } from '@/api/client'
import type {
  ApiResponse,
  Category,
  CategoryCreateRequest,
  CategoryUpdateRequest,
} from '@/types/api'

export async function fetchCategories(): Promise<Category[]> {
  return getData(apiClient.get<ApiResponse<Category[]>>('/categories'))
}

export async function createCategory(
  request: CategoryCreateRequest,
): Promise<string> {
  return getData(apiClient.post<ApiResponse<string>>('/category', request))
}

export async function updateCategory(
  id: number,
  request: CategoryUpdateRequest,
): Promise<string> {
  return getData(
    apiClient.put<ApiResponse<string>>(`/category/${id}`, request),
  )
}

export async function deleteCategory(id: number): Promise<string> {
  return getData(apiClient.delete<ApiResponse<string>>(`/category/${id}`))
}
