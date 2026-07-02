import { useEffect } from 'react'

interface ToastProps {
  message: string
  variant?: 'success' | 'error'
  onDismiss: () => void
  duration?: number
}

export function Toast({
  message,
  variant = 'success',
  onDismiss,
  duration = 3200,
}: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(onDismiss, duration)
    return () => clearTimeout(timer)
  }, [duration, onDismiss, message])

  return (
    <div
      role="status"
      className={`fixed bottom-24 left-1/2 z-[60] max-w-[min(90vw,24rem)] -translate-x-1/2 rounded-xl px-4 py-3 text-sm font-medium shadow-lg ${
        variant === 'success'
          ? 'border border-emerald-500/30 bg-emerald-950/95 text-emerald-100'
          : 'border border-red-500/30 bg-red-950/95 text-red-100'
      }`}
      style={{ paddingBottom: 'max(0.75rem, var(--safe-bottom))' }}
    >
      {message}
    </div>
  )
}
