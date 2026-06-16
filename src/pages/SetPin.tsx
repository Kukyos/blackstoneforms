import { useState } from 'react'
import { ShieldCheck } from 'lucide-react'
import { useAuth } from '@/lib/auth'
import { setPinForUser } from '@/lib/pin'
import { Brand } from '@/components/Brand'
import { PinPad } from '@/components/PinPad'

type Step = 'choose' | 'confirm' | 'saving'

export function SetPin() {
  const { user, markPinSet } = useAuth()
  const [step, setStep] = useState<Step>('choose')
  const [first, setFirst] = useState<string | null>(null)
  const [resetKey, setResetKey] = useState(0)
  const [error, setError] = useState<string | null>(null)

  async function onComplete(pin: string) {
    if (!user) return
    setError(null)

    if (step === 'choose') {
      setFirst(pin)
      setStep('confirm')
      setResetKey((k) => k + 1)
      return
    }

    if (step === 'confirm') {
      if (pin !== first) {
        setError("PINs don't match. Let's try again.")
        setFirst(null)
        setStep('choose')
        setResetKey((k) => k + 1)
        return
      }
      setStep('saving')
      try {
        await setPinForUser(user.id, pin)
        markPinSet()
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Could not save PIN.')
        setStep('choose')
        setFirst(null)
        setResetKey((k) => k + 1)
      }
    }
  }

  return (
    <div className="flex min-h-svh flex-col bg-ink-50">
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-10">
        <div className="mb-8 flex flex-col items-center text-center">
          <Brand className="mb-6" />
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-gold-100 text-gold-600">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h1 className="font-display text-2xl font-bold text-ink-900">
            {step === 'confirm' ? 'Confirm your PIN' : 'Set a 4-digit PIN'}
          </h1>
          <p className="mt-1.5 max-w-xs text-sm text-ink-500">
            {step === 'confirm'
              ? 'Re-enter the same 4 digits.'
              : 'Use this PIN to unlock the app on this tablet. Easier than your password every time.'}
          </p>
        </div>

        {error && (
          <div className="mx-auto mb-5 w-full max-w-xs rounded-xl bg-red-50 px-3 py-2.5 text-center text-sm text-red-700 ring-1 ring-red-100">
            {error}
          </div>
        )}

        <PinPad length={4} resetKey={resetKey} onComplete={onComplete} disabled={step === 'saving'} />
      </div>
    </div>
  )
}
