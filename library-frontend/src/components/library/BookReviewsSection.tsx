import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useState, type FormEvent } from 'react'
import { fetchBookReviews, fetchMyBookReview, upsertBookReview } from '@/api/reviews'
import { adminInput, adminPrimaryBtn, adminSecondaryBtn } from '@/lib/adminUi'
import { ApiError } from '@/types/api'
import { useAuthStore } from '@/stores/authStore'

interface BookReviewsSectionProps {
  bookId: number
}

function StarRating({
  value,
  onChange,
  readonly = false,
}: {
  value: number
  onChange?: (rating: number) => void
  readonly?: boolean
}) {
  return (
    <div className="flex gap-1" role={readonly ? 'img' : 'group'} aria-label={`${value} 星`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={readonly}
          onClick={() => onChange?.(star)}
          className={`text-lg leading-none ${readonly ? 'cursor-default' : 'cursor-pointer hover:scale-110'} ${
            star <= value ? 'text-amber-500' : 'text-amber-900/20'
          }`}
          aria-label={`${star} 星`}
        >
          ★
        </button>
      ))}
    </div>
  )
}

export function BookReviewsSection({ bookId }: BookReviewsSectionProps) {
  const readerId = useAuthStore((s) => s.readerId)
  const isReader = useAuthStore((s) => s.role === 'READER' && s.readerId != null)
  const queryClient = useQueryClient()

  const [rating, setRating] = useState(5)
  const [content, setContent] = useState('')
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)

  const reviewsQuery = useQuery({
    queryKey: ['books', bookId, 'reviews', readerId ?? 'guest'],
    queryFn: () => fetchBookReviews(bookId),
  })

  const myReviewQuery = useQuery({
    queryKey: ['books', bookId, 'reviews', 'mine'],
    queryFn: () => fetchMyBookReview(bookId),
    enabled: isReader,
  })

  useEffect(() => {
    const mine = myReviewQuery.data
    if (mine) {
      setRating(mine.rating)
      setContent(mine.content ?? '')
    }
  }, [myReviewQuery.data])

  const mutation = useMutation({
    mutationFn: () => upsertBookReview(bookId, { rating, content: content.trim() || undefined }),
    onSuccess: () => {
      setError('')
      setShowForm(false)
      void queryClient.invalidateQueries({ queryKey: ['books', bookId, 'reviews'] })
      void queryClient.invalidateQueries({ queryKey: ['books', bookId, 'reviews', 'mine'] })
    },
    onError: (err) => {
      setError(err instanceof ApiError ? err.message : '发表失败')
    },
  })

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    mutation.mutate()
  }

  const page = reviewsQuery.data
  const reviews = page?.list ?? []

  return (
    <div className="mt-6 overflow-hidden rounded-md border border-amber-900/10 bg-[#faf7f2] p-5 shadow-[0_8px_30px_rgba(30,25,15,0.06)]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-neutral-900">读者评论</h2>
          {page && page.total > 0 && (
            <p className="mt-1 text-sm text-neutral-500">
              共 {page.total} 条 · 平均 {page.averageRating.toFixed(1)} 星
            </p>
          )}
        </div>
        {isReader && (
          <button
            type="button"
            onClick={() => setShowForm((v) => !v)}
            className={adminSecondaryBtn}
          >
            {myReviewQuery.data ? '修改我的评论' : '写评论'}
          </button>
        )}
      </div>

      {showForm && isReader && (
        <form onSubmit={handleSubmit} className="mt-4 space-y-3 rounded-md border border-amber-900/10 bg-white/60 p-4">
          <div>
            <span className="mb-1.5 block text-sm text-neutral-600">评分</span>
            <StarRating value={rating} onChange={setRating} />
          </div>
          <div>
            <label htmlFor="review-content" className="mb-1.5 block text-sm text-neutral-600">
              评论（选填）
            </label>
            <textarea
              id="review-content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={3}
              maxLength={512}
              placeholder="分享你的阅读感受…"
              className={`${adminInput} min-h-[5rem] resize-y`}
            />
          </div>
          {error && (
            <p className="text-sm text-red-700" role="alert">
              {error}
            </p>
          )}
          <div className="flex gap-3">
            <button type="button" onClick={() => setShowForm(false)} className={adminSecondaryBtn}>
              取消
            </button>
            <button type="submit" disabled={mutation.isPending} className={adminPrimaryBtn}>
              {mutation.isPending ? '提交中…' : '提交评论'}
            </button>
          </div>
        </form>
      )}

      {reviewsQuery.isLoading && (
        <p className="mt-4 text-sm text-neutral-500">加载评论…</p>
      )}

      {!reviewsQuery.isLoading && reviews.length === 0 && (
        <p className="mt-4 text-sm text-neutral-500">还没有评论，来做第一个吧</p>
      )}

      <ul className="mt-4 space-y-3">
        {reviews.map((review) => (
          <li
            key={review.id}
            className="rounded-md border border-amber-900/8 bg-white/50 px-4 py-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-medium text-neutral-900">{review.readerName}</span>
              <StarRating value={review.rating} readonly />
            </div>
            {review.content && (
              <p className="mt-2 text-sm leading-relaxed text-neutral-700">{review.content}</p>
            )}
            <p className="mt-2 text-xs text-neutral-400">{review.createdAt}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}
