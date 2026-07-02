import { Toast } from '@/components/ui/Toast'
import { useGlobalErrorStore } from '@/stores/globalErrorStore'

export function GlobalErrorToast() {
  const message = useGlobalErrorStore((s) => s.message)
  const clear = useGlobalErrorStore((s) => s.clear)

  if (!message) return null

  return <Toast message={message} variant="error" onDismiss={clear} duration={4000} />
}
