import { useCallback } from 'react'
import { Minus, Plus } from 'lucide-react'
import { cn } from '@/lib/cn'

interface Props {
  value: number | null
  onChange: (v: number) => void
  min?: number | null
  max?: number | null
  step?: number | null
  /** Suggested quick values (chips above the stepper). */
  suggestions?: number[]
  unitLabel?: string | null
  invalid?: boolean
  disabled?: boolean
}

export function Stepper({
  value,
  onChange,
  min = null,
  max = null,
  step = 1,
  suggestions,
  unitLabel,
  invalid,
  disabled,
}: Props) {
  const s = step ?? 1
  const safeValue = value ?? min ?? 0

  const clamp = useCallback(
    (n: number) => {
      let v = n
      if (min != null && v < min) v = min
      if (max != null && v > max) v = max
      return v
    },
    [min, max],
  )

  const dec = () => onChange(clamp(safeValue - s))
  const inc = () => onChange(clamp(safeValue + s))

  const fmt = (n: number) =>
    Number.isInteger(n) || Math.abs(n) >= 1000 ? n.toLocaleString('en-IN') : n.toString()

  return (
    <div>
      <div
        className={cn(
          'flex items-center justify-between rounded-2xl border bg-white px-2 py-1.5',
          invalid ? 'border-red-400' : 'border-ink-200',
          disabled && 'opacity-60',
        )}
      >
        <button
          type="button"
          onClick={dec}
          disabled={disabled || (min != null && safeValue <= min)}
          aria-label="Decrease"
          className="touch flex h-12 w-12 items-center justify-center rounded-xl text-ink-700 hover:bg-ink-100 active:bg-ink-200 disabled:opacity-30"
        >
          <Minus className="h-5 w-5" />
        </button>
        <div className="flex flex-1 items-baseline justify-center gap-2">
          <span className="font-display text-3xl font-bold tabular-nums text-ink-900">
            {value == null ? '—' : fmt(value)}
          </span>
          {unitLabel && (
            <span className="text-xs font-semibold uppercase tracking-wide text-ink-400">
              {unitLabel}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={inc}
          disabled={disabled || (max != null && safeValue >= max)}
          aria-label="Increase"
          className="touch flex h-12 w-12 items-center justify-center rounded-xl text-ink-700 hover:bg-ink-100 active:bg-ink-200 disabled:opacity-30"
        >
          <Plus className="h-5 w-5" />
        </button>
      </div>

      {suggestions && suggestions.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {suggestions.map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => onChange(clamp(n))}
              disabled={disabled}
              className={cn(
                'rounded-full px-3 py-1 text-xs font-semibold ring-1 transition-colors',
                value === n
                  ? 'bg-ink-900 text-white ring-ink-900'
                  : 'bg-white text-ink-600 ring-ink-200 hover:bg-ink-50',
              )}
            >
              {fmt(n)}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
