import { cn } from '@/lib/cn'

export function Brand({ className }: { className?: string }) {
  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-ink-900">
        <svg viewBox="0 0 32 32" className="h-5 w-5">
          <path
            d="M9 7h7a5 5 0 0 1 0 10H9zm0 12h8a5 5 0 0 1 0 10H9z"
            fill="none"
            stroke="#D4A24C"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <div className="leading-tight">
        <div className="font-display text-base font-bold tracking-tight text-ink-900">
          Blackstone
        </div>
        <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-gold-500">
          FormFill Assist
        </div>
      </div>
    </div>
  )
}
