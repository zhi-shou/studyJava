import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { fetchNextBookId } from '@/api/books'
import { Modal } from '@/components/ui/Modal'
import { CoverImageUpload } from '@/components/ui/CoverImageUpload'
import { Select } from '@/components/ui/Select'
import { adminErrorMessage, useAdminBookMutation } from '@/hooks/useAdminBookMutation'
import { useCategories } from '@/hooks/useCategories'
import { DEFAULT_BOOK_STOCK } from '@/lib/bookUtils'
import { queryKeys } from '@/lib/queryClient'

interface AdminBookCreateDialogProps {
  open: boolean
  onClose: () => void
  onSuccess: (message: string) => void
}

const inputClass =
  'min-h-11 w-full rounded-xl border border-neutral-300 bg-white px-3.5 text-sm text-neutral-900 outline-none focus:border-amber-500/80 disabled:opacity-60'

export function AdminBookCreateDialog({
  open,
  onClose,
  onSuccess,
}: AdminBookCreateDialogProps) {
  const [id, setId] = useState('1')
  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const [isbn, setIsbn] = useState('')
  const [publisher, setPublisher] = useState('')
  const [categoryId, setCategoryId] = useState<number | ''>('')
  const [stock, setStock] = useState(DEFAULT_BOOK_STOCK)
  const [cover, setCover] = useState<File | null>(null)
  const [error, setError] = useState('')
  const { createMutation } = useAdminBookMutation()

  const { data: categories = [] } = useCategories(open)
  const { data: suggestedId = 1 } = useQuery({
    queryKey: queryKeys.books.nextId,
    queryFn: fetchNextBookId,
    enabled: open,
    staleTime: 0,
  })

  useEffect(() => {
    if (!open) return
    setId(String(suggestedId))
    setTitle('')
    setAuthor('')
    setIsbn('')
    setPublisher('')
    setStock(DEFAULT_BOOK_STOCK)
    setCover(null)
    setError('')
  }, [open, suggestedId])

  useEffect(() => {
    if (open && categories.length > 0) {
      setCategoryId((prev) => (prev === '' ? categories[0]!.id : prev))
    }
  }, [open, categories])

  const handleClose = () => {
    if (createMutation.isPending) return
    onClose()
  }

  const handleSubmit = async () => {
    const bookId = Number(id)
    if (!Number.isInteger(bookId) || bookId <= 0) {
      setError('图书 ID 须为正整数')
      return
    }
    if (!title.trim() || !author.trim()) {
      setError('书名和作者不能为空')
      return
    }
    if (stock < 0) {
      setError('库存不能为负数')
      return
    }

    setError('')
    try {
      const message = await createMutation.mutateAsync({
        id: bookId,
        title: title.trim(),
        author: author.trim(),
        isbn: isbn.trim() || undefined,
        publisher: publisher.trim() || undefined,
        categoryId: categoryId === '' ? null : categoryId,
        stock,
        cover,
      })
      onSuccess(message)
      handleClose()
    } catch (err) {
      setError(adminErrorMessage(err))
    }
  }

  if (!open) return null

  return (
    <Modal open={open} onClose={handleClose} title="新增图书" warm>
      <div className="space-y-4">
        <label className="block space-y-1.5">
          <span className="text-sm text-neutral-700">图书 ID</span>
          <input
            type="number"
            min={1}
            value={id}
            onChange={(e) => setId(e.target.value)}
            disabled={createMutation.isPending}
            className={inputClass}
          />
        </label>

        <label className="block space-y-1.5">
          <span className="text-sm text-neutral-700">书名</span>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            disabled={createMutation.isPending}
            className={inputClass}
          />
        </label>

        <label className="block space-y-1.5">
          <span className="text-sm text-neutral-700">作者</span>
          <input
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            disabled={createMutation.isPending}
            className={inputClass}
          />
        </label>

        <label className="block space-y-1.5">
          <span className="text-sm text-neutral-700">ISBN（可选）</span>
          <input
            value={isbn}
            onChange={(e) => setIsbn(e.target.value)}
            disabled={createMutation.isPending}
            className={inputClass}
          />
        </label>

        <label className="block space-y-1.5">
          <span className="text-sm text-neutral-700">出版社（可选）</span>
          <input
            value={publisher}
            onChange={(e) => setPublisher(e.target.value)}
            disabled={createMutation.isPending}
            className={inputClass}
          />
        </label>

        <label className="block space-y-1.5">
          <span className="text-sm text-neutral-700">分类</span>
          <Select
            variant="warm"
            value={categoryId === '' ? '' : String(categoryId)}
            onChange={(v) => setCategoryId(v === '' ? '' : Number(v))}
            disabled={createMutation.isPending || categories.length === 0}
            placeholder="暂无分类"
            options={
              categories.length === 0
                ? []
                : categories.map((cat) => ({ value: String(cat.id), label: cat.name }))
            }
          />
        </label>

        <label className="block space-y-1.5">
          <span className="text-sm text-neutral-700">库存</span>
          <input
            type="number"
            min={0}
            value={stock}
            onChange={(e) => setStock(Math.max(0, Number(e.target.value) || 0))}
            disabled={createMutation.isPending}
            className={inputClass}
          />
        </label>

        <CoverImageUpload
          value={cover}
          onChange={setCover}
          disabled={createMutation.isPending}
        />

        {error && (
          <p className="text-sm text-red-700" role="alert">
            {error}
          </p>
        )}

        <div className="flex gap-3 pt-1">
          <button
            type="button"
            onClick={handleClose}
            disabled={createMutation.isPending}
            className="min-h-11 flex-1 rounded-xl border border-neutral-300 bg-white px-4 text-sm font-medium text-neutral-700 hover:bg-neutral-50 disabled:opacity-60"
          >
            取消
          </button>
          <button
            type="button"
            onClick={() => void handleSubmit()}
            disabled={
              createMutation.isPending ||
              !title.trim() ||
              !author.trim() ||
              categories.length === 0
            }
            className="min-h-11 flex-1 rounded-xl bg-emerald-800 px-4 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-60"
          >
            {createMutation.isPending ? '提交中…' : '确认新增'}
          </button>
        </div>
      </div>
    </Modal>
  )
}
