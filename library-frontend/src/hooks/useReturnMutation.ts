import { useMutation, useQueryClient } from '@tanstack/react-query'
import { returnBook } from '@/api/borrows'
import { queryKeys } from '@/lib/queryClient'
import { ApiError } from '@/types/api'

export function useReturnMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: returnBook,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.borrows.all })
      void queryClient.invalidateQueries({ queryKey: ['borrows', 'page'] })
      void queryClient.invalidateQueries({ queryKey: ['borrows', 'mine'] })
      void queryClient.invalidateQueries({ queryKey: queryKeys.books.all })
    },
  })
}

export function returnErrorMessage(err: unknown): string {
  if (err instanceof ApiError) return err.message
  return '还书失败，请稍后重试'
}
