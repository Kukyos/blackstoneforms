import { Controller, type Control } from 'react-hook-form'
import type { FormField } from '@/lib/db/types'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { ChipRow, MultiChipRow } from './ChipRow'
import { Stepper } from './Stepper'
import { PincodeField } from './PincodeField'

interface Props {
  field: FormField
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  control: Control<any>
  disabled?: boolean
  onPincodeArea?: (area: { name: string; district: string; state: string } | null) => void
}

export function Field({ field: f, control, disabled, onPincodeArea }: Props) {
  const required = f.required
  const rules = required ? { required: 'This field is required' } : {}

  return (
    <div>
      <label htmlFor={f.key} className="field-label">
        {f.label}
        {required && <span className="ml-1 text-red-500">*</span>}
      </label>

      <Controller
        name={f.key}
        control={control}
        rules={rules}
        render={({ field: { value, onChange, onBlur, ref }, fieldState: { invalid, error } }) => {
          const common = { id: f.key, disabled, invalid }
          let input: React.ReactNode

          switch (f.type) {
            case 'text':
              input = (
                <Input
                  {...common}
                  ref={ref}
                  type="text"
                  value={value ?? ''}
                  onChange={(e) => onChange(e.target.value)}
                  onBlur={onBlur}
                />
              )
              break
            case 'email':
              input = (
                <Input
                  {...common}
                  ref={ref}
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  value={value ?? ''}
                  onChange={(e) => onChange(e.target.value)}
                  onBlur={onBlur}
                />
              )
              break
            case 'phone':
              input = (
                <Input
                  {...common}
                  ref={ref}
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  value={value ?? ''}
                  onChange={(e) => onChange(e.target.value)}
                  onBlur={onBlur}
                  placeholder="+91 ..."
                />
              )
              break
            case 'number':
              input = (
                <Input
                  {...common}
                  ref={ref}
                  type="number"
                  inputMode="numeric"
                  value={value ?? ''}
                  onChange={(e) => {
                    const n = e.target.value
                    onChange(n === '' ? null : Number(n))
                  }}
                  onBlur={onBlur}
                />
              )
              break
            case 'date':
              input = (
                <Input
                  {...common}
                  ref={ref}
                  type="date"
                  value={value ?? ''}
                  onChange={(e) => onChange(e.target.value)}
                  onBlur={onBlur}
                />
              )
              break
            case 'textarea':
              input = (
                <Textarea
                  {...common}
                  ref={ref}
                  value={value ?? ''}
                  onChange={(e) => onChange(e.target.value)}
                  onBlur={onBlur}
                  rows={4}
                />
              )
              break
            case 'pincode':
              input = (
                <PincodeField
                  value={value ?? ''}
                  onChange={onChange}
                  onAreaResolved={onPincodeArea}
                  invalid={invalid}
                  disabled={disabled}
                />
              )
              break
            case 'chips':
              input = (
                <ChipRow
                  value={value ?? null}
                  options={f.options ?? []}
                  onChange={onChange}
                  invalid={invalid}
                  disabled={disabled}
                />
              )
              break
            case 'multichips':
              input = (
                <MultiChipRow
                  value={Array.isArray(value) ? (value as string[]) : []}
                  options={f.options ?? []}
                  onChange={onChange}
                  invalid={invalid}
                  disabled={disabled}
                />
              )
              break
            case 'select':
              input = (
                <select
                  id={f.key}
                  value={value ?? ''}
                  onChange={(e) => onChange(e.target.value)}
                  disabled={disabled}
                  className="block w-full rounded-xl border border-ink-200 bg-white px-4 py-3 text-ink-900 focus:border-gold-300 focus:outline-none focus:ring-2 focus:ring-gold-300"
                >
                  <option value="" disabled>Select…</option>
                  {(f.options ?? []).map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              )
              break
            case 'stepper':
              input = (
                <Stepper
                  value={typeof value === 'number' ? value : null}
                  onChange={onChange}
                  min={f.min}
                  max={f.max}
                  step={f.step}
                  invalid={invalid}
                  disabled={disabled}
                />
              )
              break
            default:
              input = (
                <Input
                  {...common}
                  ref={ref}
                  value={value ?? ''}
                  onChange={(e) => onChange(e.target.value)}
                />
              )
          }

          return (
            <>
              {input}
              {f.helper && !error && <p className="field-help">{f.helper}</p>}
              {error && <p className="field-error">{error.message ?? 'Required'}</p>}
            </>
          )
        }}
      />
    </div>
  )
}
