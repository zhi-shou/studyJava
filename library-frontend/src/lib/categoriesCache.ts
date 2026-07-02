import { fetchCategories as fetchCategoriesApi } from '@/api/categories'
import type { Category } from '@/types/api'

const STORAGE_KEY = 'library-categories'

export function readCategoriesCache(): Category[] | undefined {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    if (!raw) return undefined
    return JSON.parse(raw) as Category[]
  } catch {
    return undefined
  }
}

export function writeCategoriesCache(categories: Category[]) {
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(categories))
}

export function clearCategoriesCache() {
  sessionStorage.removeItem(STORAGE_KEY)
}

/** 优先读 session 缓存，未命中时请求接口并写入缓存 */
export async function fetchCategoriesCached(): Promise<Category[]> {
  const cached = readCategoriesCache()
  if (cached) return cached
  const data = await fetchCategoriesApi()
  writeCategoriesCache(data)
  return data
}
