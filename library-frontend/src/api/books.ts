import { apiClient, getData } from '@/api/client'
import type {
  ApiResponse,
  Book,
  BookCreateRequest,
  BookPageParams,
  BookUpdateRequest,
  DeletedBook,
  DeletedBookPageParams,
  PageResult,
} from '@/types/api'

export const DEFAULT_BOOK_PAGE_SIZE = 10

export async function fetchBooks(categoryId?: number): Promise<Book[]> {
  return getData(
    apiClient.get<ApiResponse<Book[]>>('/books', {
      params: categoryId != null ? { categoryId } : undefined,
    }),
  )
}

export async function fetchBooksPage(
  params: BookPageParams = {},
): Promise<PageResult<Book>> {
  return getData(
    apiClient.get<ApiResponse<PageResult<Book>>>('/books/page', {
      params: {
        page: params.page ?? 1,
        size: params.size ?? DEFAULT_BOOK_PAGE_SIZE,
        categoryId: params.categoryId,
        keyword: params.keyword?.trim() || undefined,
        lowStock: params.lowStock || undefined,
        stockMax: params.stockMax,
      },
    }),
  )
}

export async function fetchNextBookId(): Promise<number> {
  return getData(apiClient.get<ApiResponse<number>>('/books/next-id'))
}

export async function fetchBook(id: number): Promise<Book> {
  return getData(apiClient.get<ApiResponse<Book>>(`/book/${id}`))
}

export async function createBook(request: BookCreateRequest): Promise<string> {
  return getData(apiClient.post<ApiResponse<string>>('/book', request))
}

export async function uploadBookCover(id: number, file: File): Promise<string> {
  const formData = new FormData()
  formData.append('cover', file)
  return getData(
    apiClient.post<ApiResponse<string>>(`/book/${id}/cover`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  )
}

export async function updateBook(
  id: number,
  request: BookUpdateRequest,
): Promise<string> {
  return getData(apiClient.put<ApiResponse<string>>(`/book/${id}`, request))
}

export async function deleteBook(id: number): Promise<string> {
  return getData(apiClient.delete<ApiResponse<string>>(`/book/${id}`))
}

export async function fetchDeletedBooksPage(
  params: DeletedBookPageParams = {},
): Promise<PageResult<DeletedBook>> {
  return getData(
    apiClient.get<ApiResponse<PageResult<DeletedBook>>>('/books/deleted/page', {
      params: {
        page: params.page ?? 1,
        size: params.size ?? DEFAULT_BOOK_PAGE_SIZE,
        keyword: params.keyword?.trim() || undefined,
      },
    }),
  )
}

export async function fetchDeletedBooks(): Promise<DeletedBook[]> {
  return getData(apiClient.get<ApiResponse<DeletedBook[]>>('/books/deleted'))
}

export async function restoreBook(id: number): Promise<string> {
  return getData(apiClient.post<ApiResponse<string>>(`/book/${id}/restore`))
}
