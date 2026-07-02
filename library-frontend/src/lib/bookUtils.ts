import type { Book } from '@/types/api'

export const DEFAULT_BORROW_DAYS = 30
export const MIN_BORROW_DAYS = 1
export const MAX_BORROW_DAYS = 365
export const DEFAULT_BOOK_STOCK = 10

export function bookStock(book: { stock?: number | null }): number {
  return book.stock ?? 0
}

export function isOutOfStock(book: { stock?: number | null }): boolean {
  return bookStock(book) <= 0
}

export function clampBorrowDays(days: number): number {
  return Math.min(MAX_BORROW_DAYS, Math.max(MIN_BORROW_DAYS, Math.floor(days)))
}

export function filterBooksByKeyword(books: Book[], query: string): Book[] {
  const q = query.trim().toLowerCase()
  if (!q) return books
  return books.filter(
    (b) =>
      b.title.toLowerCase().includes(q) ||
      b.author.toLowerCase().includes(q) ||
      (b.isbn ?? '').toLowerCase().includes(q),
  )
}
