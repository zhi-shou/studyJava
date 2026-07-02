import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { fetchBooks } from '@/api/books'
import { fetchMyBorrows } from '@/api/borrows'
import { useCategories } from '@/hooks/useCategories'
import { catalogQueryOptions, queryKeys } from '@/lib/queryClient'
import type { Book, Category } from '@/types/api'
import { useAuthStore } from '@/stores/authStore'

export interface CatalogRow {
  category: Category
  books: Book[]
}

const UNCategorized: Category = {
  id: -1,
  name: '未分类',
  sortOrder: 9999,
}

export function groupBooksByCategory(
  categories: Category[],
  books: Book[],
): CatalogRow[] {
  const sorted = [...categories].sort((a, b) => a.sortOrder - b.sortOrder)
  const categoryMap = new Map(sorted.map((c) => [c.id, c]))
  const buckets = new Map<number, Book[]>()

  for (const cat of sorted) {
    buckets.set(cat.id, [])
  }
  buckets.set(UNCategorized.id, [])

  for (const book of books) {
    const key =
      book.categoryId != null && categoryMap.has(book.categoryId)
        ? book.categoryId
        : UNCategorized.id
    buckets.get(key)!.push(book)
  }

  const rows: CatalogRow[] = sorted
    .filter((cat) => (buckets.get(cat.id)?.length ?? 0) > 0)
    .map((cat) => ({ category: cat, books: buckets.get(cat.id)! }))

  const uncategorized = buckets.get(UNCategorized.id)!
  if (uncategorized.length > 0) {
    rows.push({ category: UNCategorized, books: uncategorized })
  }

  return rows
}

function buildActiveBorrowBookIds(
  books: Book[],
  borrows: { title: string; returnDate: string | null }[],
): Set<number> {
  const activeTitles = new Set(
    borrows.filter((b) => b.returnDate == null).map((b) => b.title),
  )
  const ids = new Set<number>()
  for (const book of books) {
    if (activeTitles.has(book.title)) {
      ids.add(book.id)
    }
  }
  return ids
}

export function useLibraryCatalog() {
  const userId = useAuthStore((s) => s.userId)
  const isReader = useAuthStore((s) => s.role === 'READER' && s.readerId != null)

  const categoriesQuery = useCategories()

  const booksQuery = useQuery({
    queryKey: queryKeys.books.all,
    queryFn: () => fetchBooks(),
    ...catalogQueryOptions,
  })

  const borrowsQuery = useQuery({
    queryKey: queryKeys.borrows.mine(userId),
    queryFn: fetchMyBorrows,
    enabled: isReader && userId != null,
    ...catalogQueryOptions,
  })

  const rows = useMemo(() => {
    if (!categoriesQuery.data || !booksQuery.data) return []
    return groupBooksByCategory(categoriesQuery.data, booksQuery.data)
  }, [categoriesQuery.data, booksQuery.data])

  const allBooks = booksQuery.data ?? []

  const activeBorrowBookIds = useMemo(() => {
    if (!borrowsQuery.data || !booksQuery.data) return new Set<number>()
    return buildActiveBorrowBookIds(booksQuery.data, borrowsQuery.data)
  }, [borrowsQuery.data, booksQuery.data])

  const isLoading = categoriesQuery.isLoading || booksQuery.isLoading
  const isError = categoriesQuery.isError || booksQuery.isError
  const error = categoriesQuery.error ?? booksQuery.error

  const refetch = () => {
    void categoriesQuery.refetch()
    void booksQuery.refetch()
    if (isReader) void borrowsQuery.refetch()
  }

  return {
    rows,
    allBooks,
    activeBorrowBookIds,
    isLoading,
    isError,
    error,
    refetch,
    isReader,
  }
}
