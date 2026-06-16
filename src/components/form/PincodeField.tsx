import { useEffect, useState } from 'react'
import { CheckCircle2, MapPin } from 'lucide-react'
import { Input } from '@/components/ui/Input'
import { lookupPincode, type PostalArea } from '@/lib/pincode'

interface Props {
  value: string
  onChange: (v: string) => void
  onAreaResolved?: (area: PostalArea | null) => void
  invalid?: boolean
  disabled?: boolean
}

export function PincodeField({ value, onChange, onAreaResolved, invalid, disabled }: Props) {
  const [area, setArea] = useState<PostalArea | null>(null)
  const [status, setStatus] = useState<'idle' | 'looking' | 'not_found' | 'found'>('idle')

  useEffect(() => {
    let active = true
    if (!/^\d{6}$/.test(value)) {
      setArea(null)
      setStatus('idle')
      onAreaResolved?.(null)
      return
    }
    setStatus('looking')
    lookupPincode(value).then((res) => {
      if (!active) return
      setArea(res)
      setStatus(res ? 'found' : 'not_found')
      onAreaResolved?.(res)
    })
    return () => {
      active = false
    }
  }, [value, onAreaResolved])

  return (
    <div>
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value.replace(/\D/g, '').slice(0, 6))}
        inputMode="numeric"
        pattern="\d{6}"
        maxLength={6}
        placeholder="600125"
        invalid={invalid}
        disabled={disabled}
      />
      {status === 'looking' && (
        <p className="mt-2 flex items-center gap-1.5 text-xs text-ink-400">
          <MapPin className="h-3.5 w-3.5" />
          Looking up area…
        </p>
      )}
      {status === 'found' && area && (
        <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-emerald-700">
          <CheckCircle2 className="h-3.5 w-3.5" />
          {area.name}, {area.district}, {area.state}
        </p>
      )}
      {status === 'not_found' && (
        <p className="mt-2 flex items-center gap-1.5 text-xs text-amber-700">
          <MapPin className="h-3.5 w-3.5" />
          Couldn't find that PIN — double-check.
        </p>
      )}
    </div>
  )
}
