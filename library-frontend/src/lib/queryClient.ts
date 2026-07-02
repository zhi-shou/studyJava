import { QueryClient } from '@tanstack/react-query'
import { fetchCategoriesCached } from '@/lib/categoriesCache'
import type { BookPageParams, BorrowPageParams, DeletedBookPageParams } from '@/types/api'

/** 首页书单：每次进入页面都重新请求 */
export const catalogQueryOptions = {
  staleTime: 0,
  refetchOnMount: 'always' as const,
}

/** 分类：登录后请求一次，会话内复用（见 categoriesCache + useCategories） */
export const sessionCategoriesQueryOptions = {
  staleTime: Infinity,
  gcTime: Infinity,
  refetchOnMount: false,
  refetchOnWindowFocus: false,
  refetchOnReconnect: false,
} as const

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 0,
    },
  },
})

export const queryKeys = {
  books: {
    all: ['books'] as const,
    page: (params: BookPageParams) => ['books', 'page', params] as const,
    nextId: ['books', 'next-id'] as const,
    detail: (id: number) => ['books', id] as const,
    rank: (top: number) => ['books', 'rank', top] as const,
    deletedPage: (params: DeletedBookPageParams) => ['books', 'deleted', 'page', params] as const,
  },
  categories: {
    all: ['categories'] as const,
  },
  borrows: {
    mine: (userId: number | null) => ['borrows', 'mine', userId] as const,
    minePage: (userId: number | null, params: BorrowPageParams) =>
      ['borrows', 'mine', 'page', userId, params] as const,
    all: ['borrows', 'all'] as const,
    page: (params: BorrowPageParams) => ['borrows', 'page', params] as const,
  },
} as const

export function invalidateCatalogQueries() {
  void queryClient.invalidateQueries({ queryKey: queryKeys.books.all })
}

export function prefetchCategories() {
  void queryClient.prefetchQuery({
    queryKey: queryKeys.categories.all,
    queryFn: fetchCategoriesCached,
    ...sessionCategoriesQueryOptions,
  })
}
