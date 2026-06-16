import { STATUS_META, type SubmissionStatus } from '@/lib/status'
import { cn } from '@/lib/cn'

export function StatusBadge({
  status,
  className,
}: {
  status: SubmissionStatus
  className?: string
}) {
  const m = STATUS_META[status]
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1',
        m.bg,
        m.text,
        m.ring,
        className,
      )}
    >
      <span className={cn('h-1.5 w-1.5 rounded-full', m.dot)} />
      {m.label}
    </span>
  )
}
