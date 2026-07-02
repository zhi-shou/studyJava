import { apiClient, getData } from '@/api/client'
import type { ApiResponse, Book } from '@/types/api'

export async function fetchBookRank(top = 10): Promise<Book[]> {
  return getData(
    apiClient.get<ApiResponse<Book[]>>('/books/rank', {
      params: { top },
    }),
  )
}
