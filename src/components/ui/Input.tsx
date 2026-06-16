import { forwardRef } from 'react'
import type { InputHTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean
}

export const Input = forwardRef<HTMLInputElement, Props>(function Input(
  { invalid, className, ...rest },
  ref,
) {
  return (
    <input
      ref={ref}
      className={cn(
        'block w-full rounded-xl border bg-white px-4 py-3 text-ink-900',
        'placeholder:text-ink-300',
        'focus:outline-none focus:ring-2 focus:ring-gold-300 focus:border-gold-300',
        'disabled:bg-ink-50 disabled:text-ink-400',
        invalid
          ? 'border-red-400 focus:ring-red-300 focus:border-red-300'
          : 'border-ink-200',
        className,
      )}
      {...rest}
    />
  )
})
