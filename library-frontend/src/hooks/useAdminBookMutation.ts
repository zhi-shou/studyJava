import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createBook, deleteBook, restoreBook, updateBook, uploadBookCover } from '@/api/books'
import { queryKeys } from '@/lib/queryClient'
import { ApiError, type BookCreateRequest } from '@/types/api'

export function useAdminBookMutation() {
  const queryClient = useQueryClient()

  const invalidateBooks = (id?: number) => {
    void queryClient.invalidateQueries({ queryKey: queryKeys.books.all })
    void queryClient.invalidateQueries({ queryKey: ['books', 'page'] })
    void queryClient.invalidateQueries({ queryKey: queryKeys.books.nextId })
    void queryClient.invalidateQueries({ queryKey: ['books', 'deleted'] })
    if (id != null) {
      void queryClient.invalidateQueries({ queryKey: queryKeys.books.detail(id) })
    }
  }

  const createMutation = useMutation({
    mutationFn: async ({
      cover,
      ...request
    }: BookCreateRequest & { cover?: File | null }) => {
      const message = await createBook(request)
      if (cover) {
        await uploadBookCover(request.id, cover)
      }
      return message
    },
    onSuccess: (_data, variables) => invalidateBooks(variables.id),
  })

  const updateMutation = useMutation({
    mutationFn: async ({
      id,
      title,
      author,
      isbn,
      publisher,
      categoryId,
      stock,
      cover,
    }: {
      id: number
      title: string
      author: string
      isbn?: string
      publisher?: string
      categoryId?: number | null
      stock?: number
      cover?: File | null
    }) => {
      const message = await updateBook(id, { title, author, isbn, publisher, categoryId, stock })
      if (cover) {
        await uploadBookCover(id, cover)
      }
      return message
    },
    onSuccess: (_data, variables) => invalidateBooks(variables.id),
  })

  const deleteMutation = useMutation({
    mutationFn: deleteBook,
    onSuccess: (_message, id) => invalidateBooks(id),
  })

  const restoreMutation = useMutation({
    mutationFn: restoreBook,
    onSuccess: (_message, id) => invalidateBooks(id),
  })

  return { createMutation, updateMutation, deleteMutation, restoreMutation }
}

export function adminErrorMessage(err: unknown): string {
  if (err instanceof ApiError) return err.message
  return '操作失败，请稍后重试'
}
