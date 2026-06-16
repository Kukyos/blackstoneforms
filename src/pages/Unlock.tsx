import { useState } from 'react'
import { LogOut } from 'lucide-react'
import { useAuth } from '@/lib/auth'
import { verifyPin } from '@/lib/pin'
import { Brand } from '@/components/Brand'
import { PinPad } from '@/components/PinPad'

export function Unlock() {
  const { user, profile, signOut, unlock } = useAuth()
  const [resetKey, setResetKey] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [checking, setChecking] = useState(false)

  async function onComplete(pin: string) {
    if (!user) return
    setChecking(true)
    setError(null)
    const ok = await verifyPin(user.id, pin)
    setChecking(false)
    if (ok) {
      unlock()
    } else {
      setError('Incorrect PIN. Try again.')
      setResetKey((k) => k + 1)
    }
  }

  const greeting = profile?.full_name?.split(' ')[0] ?? 'there'

  return (
    <div className="flex min-h-svh flex-col bg-ink-50">
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-10">
        <div className="mb-8 flex flex-col items-center text-center">
          <Brand className="mb-6" />
          <h1 className="font-display text-2xl font-bold text-ink-900">
            Welcome back, {greeting}
          </h1>
          <p className="mt-1.5 text-sm text-ink-500">Enter your PIN to continue.</p>
        </div>

        {error && (
          <div className="mx-auto mb-5 w-full max-w-xs rounded-xl bg-red-50 px-3 py-2.5 text-center text-sm text-red-700 ring-1 ring-red-100">
            {error}
          </div>
        )}

        <PinPad length={4} resetKey={resetKey} onComplete={onComplete} disabled={checking} />

        <button
          type="button"
          onClick={() => signOut()}
          className="mx-auto mt-8 inline-flex items-center gap-1.5 text-xs font-medium text-ink-400 hover:text-ink-700"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign out and use a different account
        </button>
      </div>
    </div>
  )
}
