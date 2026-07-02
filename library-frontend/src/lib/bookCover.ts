const baseURL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080'

export const MAX_COVER_BYTES = 1024 * 1024

export const ALLOWED_COVER_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
] as const

export function bookCoverUrl(bookId: number): string {
  return `${baseURL}/book/${bookId}/cover`
}

export function validateCoverFile(file: File): string | null {
  if (!ALLOWED_COVER_TYPES.includes(file.type as (typeof ALLOWED_COVER_TYPES)[number])) {
    return '仅支持 JPG、PNG、WebP、GIF 格式'
  }
  if (file.size > MAX_COVER_BYTES) {
    return '封面图片不能超过 1MB'
  }
  return null
}
