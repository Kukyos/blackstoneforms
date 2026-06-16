import { forwardRef } from 'react'
import type { TextareaHTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

interface Props extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean
}

export const Textarea = forwardRef<HTMLTextAreaElement, Props>(function Textarea(
  { invalid, className, rows = 4, ...rest },
  ref,
) {
  return (
    <textarea
      ref={ref}
      rows={rows}
      className={cn(
        'block w-full rounded-xl border bg-white px-4 py-3 text-ink-900',
        'placeholder:text-ink-300 resize-y',
        'focus:outline-none focus:ring-2 focus:ring-gold-300 focus:border-gold-300',
        invalid
          ? 'border-red-400 focus:ring-red-300 focus:border-red-300'
          : 'border-ink-200',
        className,
      )}
      {...rest}
    />
  )
})
