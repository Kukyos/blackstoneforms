import { useCallback, useEffect, useState } from 'react'
import { Delete } from 'lucide-react'
import { cn } from '@/lib/cn'

interface Props {
  length?: 4 | 6
  onComplete: (pin: string) => void
  /** Bumping this clears the entry — useful to reset after a failed unlock. */
  resetKey?: number
  disabled?: boolean
}

export function PinPad({ length = 4, onComplete, resetKey = 0, disabled }: Props) {
  const [value, setValue] = useState('')

  useEffect(() => setValue(''), [resetKey])

  const push = useCallback(
    (d: string) => {
      if (disabled) return
      setValue((v) => {
        if (v.length >= length) return v
        const next = v + d
        if (next.length === length) {
          // defer so state updates first
          queueMicrotask(() => onComplete(next))
        }
        return next
      })
    },
    [disabled, length, onComplete],
  )

  const back = useCallback(() => {
    if (disabled) return
    setValue((v) => v.slice(0, -1))
  }, [disabled])

  // Hardware keyboard for tablets with keyboards attached
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') push(e.key)
      else if (e.key === 'Backspace') back()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [push, back])

  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'back'] as const

  return (
    <div className="mx-auto w-full max-w-xs">
      <div className="mb-7 flex justify-center gap-3" aria-label="PIN entry">
        {Array.from({ length }).map((_, i) => (
          <div
            key={i}
            className={cn(
              'h-3.5 w-3.5 rounded-full ring-1 ring-ink-300 transition-colors',
              i < value.length ? 'bg-ink-900 ring-ink-900' : 'bg-white',
            )}
          />
        ))}
      </div>
      <div className="grid grid-cols-3 gap-3">
        {keys.map((k, i) => {
          if (k === '') return <div key={i} />
          if (k === 'back') {
            return (
              <button
                key={i}
                type="button"
                aria-label="Delete"
                onClick={back}
                disabled={disabled}
                className="flex h-16 items-center justify-center rounded-2xl text-ink-700 hover:bg-ink-100 active:bg-ink-200 disabled:opacity-40"
              >
                <Delete className="h-5 w-5" />
              </button>
            )
          }
          return (
            <button
              key={i}
              type="button"
              onClick={() => push(k)}
              disabled={disabled}
              className="h-16 rounded-2xl bg-white text-2xl font-semibold text-ink-900 shadow-card ring-1 ring-ink-100 hover:bg-ink-50 active:bg-ink-100 disabled:opacity-40"
            >
              {k}
            </button>
          )
        })}
      </div>
    </div>
  )
}
