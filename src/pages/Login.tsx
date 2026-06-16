import { useState } from 'react'
import { Eye, EyeOff, Lock } from 'lucide-react'
import { useAuth } from '@/lib/auth'
import { Brand } from '@/components/Brand'
import { Button } from '@/components/ui/Button'
import { Card, CardBody } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'

export function Login() {
  const { signIn } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!email || !password) return
    setBusy(true)
    setError(null)
    const { error } = await signIn(email.trim(), password)
    if (error) {
      setError(error)
      setBusy(false)
    }
    // success: auth state change in AuthProvider will navigate us to set_pin
  }

  return (
    <div className="flex min-h-svh flex-col bg-ink-50">
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-10">
        <div className="mb-8 flex flex-col items-center text-center">
          <Brand className="mb-6 scale-110" />
          <h1 className="font-display text-2xl font-bold text-ink-900">
            Sign in
          </h1>
          <p className="mt-1.5 text-sm text-ink-500">
            One-time sign-in per tablet. After this, use your PIN.
          </p>
        </div>

        <Card>
          <CardBody>
            <form onSubmit={onSubmit} className="space-y-4">
              <div>
                <label htmlFor="email" className="field-label">
                  Email
                </label>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@blackstoneelevators.in"
                />
              </div>
              <div>
                <label htmlFor="password" className="field-label">
                  Password
                </label>
                <div className="relative">
                  <Input
                    id="password"
                    type={show ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pr-12"
                  />
                  <button
                    type="button"
                    onClick={() => setShow((s) => !s)}
                    className="absolute inset-y-0 right-0 flex items-center px-3 text-ink-400 hover:text-ink-700"
                    aria-label={show ? 'Hide password' : 'Show password'}
                  >
                    {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="rounded-xl bg-red-50 px-3 py-2.5 text-sm text-red-700 ring-1 ring-red-100">
                  {error}
                </div>
              )}

              <Button type="submit" full size="lg" loading={busy}>
                <Lock className="h-4 w-4" />
                Sign in
              </Button>
            </form>
          </CardBody>
        </Card>

        <p className="mt-6 text-center text-xs text-ink-400">
          Don't have an account? Ask the admin to create one for you.
        </p>
      </div>
    </div>
  )
}
