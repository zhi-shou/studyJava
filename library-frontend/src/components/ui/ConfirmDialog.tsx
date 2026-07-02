import type { ReactNode } from 'react'
import { Modal } from '@/components/ui/Modal'

interface ConfirmDialogProps {
  open: boolean
  onClose: () => void
  onConfirm: () => void
  title: string
  description: ReactNode
  confirmLabel?: string
  cancelLabel?: string
  /** 危险操作（如下架）使用红色确认按钮 */
  danger?: boolean
  loading?: boolean
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = '确认',
  cancelLabel = '取消',
  danger = false,
  loading = false,
}: ConfirmDialogProps) {
  const handleClose = () => {
    if (loading) return
    onClose()
  }

  return (
    <Modal open={open} onClose={handleClose} title={title} warm>
      <div className="space-y-4">
        <div className="text-sm leading-relaxed text-neutral-700">{description}</div>

        <div className="flex gap-3 pt-1">
          <button
            type="button"
            onClick={handleClose}
            disabled={loading}
            className="min-h-11 flex-1 rounded-xl border border-neutral-300 bg-white px-4 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-50 disabled:opacity-60"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={`min-h-11 flex-1 rounded-xl px-4 text-sm font-medium text-white transition-colors disabled:opacity-60 ${
              danger
                ? 'bg-red-700 hover:bg-red-600'
                : 'bg-emerald-800 hover:bg-emerald-700'
            }`}
          >
            {loading ? '处理中…' : confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  )
}
