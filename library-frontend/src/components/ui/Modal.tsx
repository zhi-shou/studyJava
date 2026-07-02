import { useEffect, useId, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

interface ModalProps {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
  /** 固定在弹窗底部的操作区（不随内容滚动） */
  footer?: ReactNode
  warm?: boolean
}

export function Modal({ open, onClose, title, children, footer, warm = false }: ModalProps) {
  const titleId = useId()
  const panelRef = useRef<HTMLDivElement>(null)
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose

  useEffect(() => {
    if (!open) return

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current()
    }
    document.addEventListener('keydown', onKeyDown)
    document.body.style.overflow = 'hidden'

    // 仅在弹窗打开时聚焦内容区输入框，避免重渲染时抢焦点到关闭按钮
    const input = panelRef.current?.querySelector<HTMLElement>(
      '[data-modal-body] input, [data-modal-body] textarea, [data-modal-body] select',
    )
    input?.focus()

    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = ''
    }
  }, [open])

  if (!open) return null

  return createPortal(
    <div className="fixed inset-0 z-[100] overflow-y-auto overscroll-contain" role="presentation">
      <div
        className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm"
        aria-hidden
        onMouseDown={onClose}
      />

      <div
        className="pointer-events-none relative flex min-h-full items-center justify-center p-3 sm:p-4"
        style={{
          paddingTop: 'max(0.75rem, var(--safe-top, 0px))',
          paddingBottom: 'max(0.75rem, var(--safe-bottom, 0px))',
        }}
      >
        <div
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          className={`pointer-events-auto relative z-10 my-auto flex max-h-[min(90dvh,calc(100dvh-1.5rem))] w-full max-w-md flex-col overflow-hidden rounded-2xl border shadow-2xl ${
            warm
              ? 'border-amber-500/30 bg-[#f5f0e8] shadow-[0_0_60px_rgba(217,169,69,0.2)]'
              : 'border-slate-600/50 bg-slate-900'
          }`}
        >
          {warm && (
            <div
              className="pointer-events-none absolute -top-20 left-1/2 h-40 w-40 -translate-x-1/2 rounded-full bg-amber-400/25 blur-3xl"
              aria-hidden
            />
          )}

          <div
            className={`relative shrink-0 border-b px-5 py-4 ${
              warm ? 'border-amber-900/10' : 'border-slate-700/60'
            }`}
          >
            <h2
              id={titleId}
              className={`pr-10 text-lg font-semibold ${warm ? 'text-neutral-900' : 'text-slate-100'}`}
            >
              {title}
            </h2>
            <button
              type="button"
              onClick={onClose}
              className={`absolute right-3 top-3 inline-flex min-h-10 min-w-10 items-center justify-center rounded-lg text-xl leading-none transition-colors ${
                warm
                  ? 'text-neutral-500 hover:bg-amber-900/5 hover:text-neutral-800'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
              }`}
              aria-label="关闭"
            >
              ×
            </button>
          </div>

          <div
            data-modal-body
            className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4"
          >
            {children}
          </div>

          {footer ? (
            <div
              className={`shrink-0 border-t px-5 py-4 ${
                warm ? 'border-amber-900/10 bg-[#f5f0e8]/95' : 'border-slate-700/60 bg-slate-900/95'
              }`}
            >
              {footer}
            </div>
          ) : null}
        </div>
      </div>
    </div>,
    document.body,
  )
}
