import { useMutation, useQueryClient } from '@tanstack/react-query'
import { borrowBook } from '@/api/borrows'
import { queryKeys } from '@/lib/queryClient'
import { ApiError } from '@/types/api'

export function useBorrowMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: borrowBook,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['borrows', 'mine'] })
      void queryClient.invalidateQueries({ queryKey: queryKeys.books.all })
    },
  })
}

export function borrowErrorMessage(err: unknown): string {
  if (err instanceof ApiError) return err.message
  return '借书失败，请稍后重试'
}
