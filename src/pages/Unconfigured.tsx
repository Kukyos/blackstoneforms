import { AlertTriangle } from 'lucide-react'
import { Brand } from '@/components/Brand'
import { Card, CardBody } from '@/components/ui/Card'

export function Unconfigured() {
  return (
    <div className="flex min-h-svh flex-col bg-ink-50">
      <div className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center px-4 py-10">
        <div className="mb-6 flex justify-center">
          <Brand />
        </div>
        <Card>
          <CardBody className="text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-600">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h1 className="font-display text-xl font-bold text-ink-900">
              Supabase not configured
            </h1>
            <p className="mt-2 text-sm text-ink-500">
              Create a Supabase project, then add these to <code className="rounded bg-ink-100 px-1.5 py-0.5 text-xs">.env.local</code>:
            </p>
            <pre className="mx-auto mt-4 max-w-xs overflow-x-auto rounded-xl bg-ink-900 px-4 py-3 text-left text-xs leading-relaxed text-ink-100">
{`VITE_SUPABASE_URL=https://...supabase.co
VITE_SUPABASE_ANON_KEY=...`}
            </pre>
            <p className="mt-4 text-xs text-ink-400">
              See <code className="rounded bg-ink-100 px-1.5 py-0.5">README.md</code> for full setup steps.
            </p>
          </CardBody>
        </Card>
      </div>
    </div>
  )
}
