import { Check } from 'lucide-react'
import type { FieldOption } from '@/lib/db/types'
import { cn } from '@/lib/cn'

interface SingleProps {
  value: string | null
  options: FieldOption[]
  onChange: (v: string) => void
  invalid?: boolean
  disabled?: boolean
}

export function ChipRow({ value, options, onChange, invalid, disabled }: SingleProps) {
  return (
    <div
      role="radiogroup"
      className={cn('flex flex-wrap gap-2', invalid && 'rounded-xl ring-1 ring-red-300 p-1')}
    >
      {options.map((opt) => {
        const active = value === opt.value
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={active}
            disabled={disabled}
            onClick={() => onChange(opt.value)}
            className={cn(
              'inline-flex h-11 items-center gap-1.5 rounded-xl px-3.5 text-sm font-semibold ring-1 transition-colors',
              active
                ? 'bg-ink-900 text-white ring-ink-900'
                : 'bg-white text-ink-700 ring-ink-200 hover:bg-ink-50 active:bg-ink-100',
              disabled && 'opacity-50',
            )}
          >
            {active && <Check className="h-3.5 w-3.5" />}
            {opt.label}
          </button>
        )
      })}
    </div>
  )
}

interface MultiProps {
  value: string[]
  options: FieldOption[]
  onChange: (v: string[]) => void
  invalid?: boolean
  disabled?: boolean
}

export function MultiChipRow({ value, options, onChange, invalid, disabled }: MultiProps) {
  function toggle(v: string) {
    if (value.includes(v)) onChange(value.filter((x) => x !== v))
    else onChange([...value, v])
  }
  return (
    <div className={cn('flex flex-wrap gap-2', invalid && 'rounded-xl ring-1 ring-red-300 p-1')}>
      {options.map((opt) => {
        const active = value.includes(opt.value)
        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={active}
            disabled={disabled}
            onClick={() => toggle(opt.value)}
            className={cn(
              'inline-flex h-11 items-center gap-1.5 rounded-xl px-3.5 text-sm font-semibold ring-1 transition-colors',
              active
                ? 'bg-ink-900 text-white ring-ink-900'
                : 'bg-white text-ink-700 ring-ink-200 hover:bg-ink-50 active:bg-ink-100',
              disabled && 'opacity-50',
            )}
          >
            {active && <Check className="h-3.5 w-3.5" />}
            {opt.label}
          </button>
        )
      })}
    </div>
  )
}
