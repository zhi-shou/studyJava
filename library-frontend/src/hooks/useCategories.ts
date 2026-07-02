import { useQuery } from '@tanstack/react-query'
import { fetchCategoriesCached, readCategoriesCache } from '@/lib/categoriesCache'
import { queryKeys, sessionCategoriesQueryOptions } from '@/lib/queryClient'

export function useCategories(enabled = true) {
  return useQuery({
    queryKey: queryKeys.categories.all,
    queryFn: fetchCategoriesCached,
    initialData: () => readCategoriesCache(),
    enabled,
    ...sessionCategoriesQueryOptions,
  })
}
