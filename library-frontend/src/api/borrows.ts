import { apiClient, getData } from '@/api/client'
import type {
  ApiResponse,
  BorrowCreateRequest,
  BorrowPageParams,
  BorrowPageResult,
  BorrowRecord,
  BorrowReturnBatchRequest,
  BorrowReturnRequest,
  PageResult,
} from '@/types/api'

export const DEFAULT_BORROW_PAGE_SIZE = 10
export const MAX_BORROW_EXPORT_SIZE = 100

export async function fetchMyBorrowsPage(
  params: BorrowPageParams = {},
): Promise<PageResult<BorrowRecord>> {
  return getData(
    apiClient.get<ApiResponse<PageResult<BorrowRecord>>>('/borrows/mine/page', {
      params: {
        page: params.page ?? 1,
        size: params.size ?? DEFAULT_BORROW_PAGE_SIZE,
        status: params.status ?? 'all',
        keyword: params.keyword || undefined,
      },
    }),
  )
}

export async function fetchMyBorrows(): Promise<BorrowRecord[]> {
  return getData(apiClient.get<ApiResponse<BorrowRecord[]>>('/borrows/mine'))
}

export async function fetchAllBorrows(): Promise<BorrowRecord[]> {
  return getData(apiClient.get<ApiResponse<BorrowRecord[]>>('/borrows'))
}

export async function fetchBorrowsPage(
  params: BorrowPageParams = {},
): Promise<BorrowPageResult> {
  return getData(
    apiClient.get<ApiResponse<BorrowPageResult>>('/borrows/page', {
      params: {
        page: params.page ?? 1,
        size: params.size ?? DEFAULT_BORROW_PAGE_SIZE,
        status: params.status ?? 'all',
        keyword: params.keyword || undefined,
        sort: params.sort ?? 'latest',
      },
    }),
  )
}

/** 拉取当前筛选条件下的全部记录（用于 CSV 导出，最多 100 条/页循环） */
export async function fetchAllBorrowsForExport(
  params: Omit<BorrowPageParams, 'page' | 'size'>,
): Promise<BorrowRecord[]> {
  const first = await fetchBorrowsPage({
    ...params,
    page: 1,
    size: MAX_BORROW_EXPORT_SIZE,
  })
  const all = [...first.list]
  for (let p = 2; p <= first.totalPages; p++) {
    const page = await fetchBorrowsPage({
      ...params,
      page: p,
      size: MAX_BORROW_EXPORT_SIZE,
    })
    all.push(...page.list)
  }
  return all
}

export async function borrowBook(request: BorrowCreateRequest): Promise<string> {
  return getData(apiClient.post<ApiResponse<string>>('/borrow', request))
}

export async function returnBook(request: BorrowReturnRequest): Promise<string> {
  return getData(apiClient.post<ApiResponse<string>>('/return', request))
}

export async function returnBooksBatch(request: BorrowReturnBatchRequest): Promise<string> {
  return getData(apiClient.post<ApiResponse<string>>('/return/batch', request))
}
