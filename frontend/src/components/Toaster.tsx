import { useToastStore } from '../lib/toast'

const colors = {
  success: 'bg-emerald-600',
  error: 'bg-red-600',
  info: 'bg-slate-700',
} as const

export default function Toaster() {
  const toasts = useToastStore((s) => s.toasts)
  return (
    <div className="fixed bottom-4 right-4 z-50 flex max-w-sm flex-col gap-2" role="status" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`${colors[t.type]} rounded-lg px-4 py-2 text-sm text-white shadow-lg`}>
          {t.message}
        </div>
      ))}
    </div>
  )
}
