import { apiClient, getData } from '@/api/client'
import type { ApiResponse } from '@/types/api'

export interface BookReview {
  id: number
  bookId: number
  readerId: number
  readerName: string
  rating: number
  content: string | null
  createdAt: string
}

export interface BookReviewPage {
  list: BookReview[]
  averageRating: number
  total: number
}

export interface CreateBookReviewRequest {
  rating: number
  content?: string
}

export async function fetchBookReviews(bookId: number): Promise<BookReviewPage> {
  return getData(apiClient.get<ApiResponse<BookReviewPage>>(`/book/${bookId}/reviews`))
}

export async function fetchMyBookReview(bookId: number): Promise<BookReview | null> {
  return getData(apiClient.get<ApiResponse<BookReview | null>>(`/book/${bookId}/reviews/mine`))
}

export async function upsertBookReview(
  bookId: number,
  request: CreateBookReviewRequest,
): Promise<BookReview> {
  return getData(
    apiClient.post<ApiResponse<BookReview>>(`/book/${bookId}/reviews`, request),
  )
}
