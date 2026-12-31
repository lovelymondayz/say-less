import { useToastStore } from '../lib/toast'

const colors = {
  success: 'border-success',
  error: 'border-danger',
  info: 'border-border-strong',
} as const

export default function Toaster() {
  const toasts = useToastStore((s) => s.toasts)
  return (
    <div
      className="fixed inset-x-4 bottom-4 z-50 flex flex-col gap-2 sm:left-auto sm:max-w-sm"
      role="status"
      aria-live="polite"
    >
      {toasts.map((t) => (
        <div key={t.id} className={`animate-enter rounded-lg border bg-surface-alt px-4 py-3 text-sm ${colors[t.type]}`}>
          {t.message}
        </div>
      ))}
    </div>
  )
}
