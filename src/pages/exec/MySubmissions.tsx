import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ClipboardList, ChevronRight, MapPin, Phone } from 'lucide-react'
import { useAuth } from '@/lib/auth'
import { supabase } from '@/lib/supabase'
import type { Submission } from '@/lib/db/types'
import { Card, CardBody } from '@/components/ui/Card'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { Button } from '@/components/ui/Button'

function fmtDate(iso: string) {
  const d = new Date(iso)
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function MySubmissions() {
  const { user } = useAuth()
  const [items, setItems] = useState<Submission[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!user) return
    let active = true
    ;(async () => {
      const { data, error } = await supabase
        .from('submissions')
        .select('*')
        .eq('created_by', user.id)
        .order('updated_at', { ascending: false })
      if (!active) return
      if (error) {
        setError(error.message)
        return
      }
      setItems((data ?? []) as Submission[])
    })()
    return () => {
      active = false
    }
  }, [user])

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold text-ink-900">My forms</h1>
        <Link to="/new">
          <Button size="sm" variant="primary">
            + New form
          </Button>
        </Link>
      </div>

      {error && (
        <Card>
          <CardBody className="text-sm text-red-700">{error}</CardBody>
        </Card>
      )}

      {!items && !error && <ListSkeleton />}

      {items && items.length === 0 && (
        <Card>
          <CardBody className="flex flex-col items-center gap-3 py-12 text-center">
            <ClipboardList className="h-8 w-8 text-ink-300" />
            <p className="text-sm font-medium text-ink-500">No submissions yet.</p>
            <p className="max-w-sm text-xs text-ink-400">
              Tap "+ New form" to capture your first site spec. Status badges
              will update here in real time when the admin responds.
            </p>
          </CardBody>
        </Card>
      )}

      {items && items.length > 0 && (
        <ul className="space-y-3">
          {items.map((s) => (
            <li key={s.id}>
              <Link
                to={`/submissions/${s.id}`}
                className="block focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-300 rounded-3xl"
              >
                <Card className="transition-shadow hover:shadow-pop">
                  <CardBody className="flex items-start gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="truncate text-base font-semibold text-ink-900">
                          {s.customer_name || <span className="italic text-ink-400">Unnamed customer</span>}
                        </h3>
                        <StatusBadge status={s.status} />
                      </div>
                      <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-xs text-ink-500">
                        {s.pincode && (
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {s.pincode}
                          </span>
                        )}
                        {s.contact_number && (
                          <span className="inline-flex items-center gap-1">
                            <Phone className="h-3 w-3" />
                            {s.contact_number}
                          </span>
                        )}
                        <span>· {fmtDate(s.updated_at)}</span>
                      </div>
                      {s.status === 'quoted' && s.quoted_price != null && (
                        <p className="mt-2 text-sm font-semibold text-emerald-700">
                          Quote: ₹{Number(s.quoted_price).toLocaleString('en-IN')}
                        </p>
                      )}
                    </div>
                    <ChevronRight className="h-4 w-4 shrink-0 text-ink-300" />
                  </CardBody>
                </Card>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function ListSkeleton() {
  return (
    <ul className="space-y-3">
      {[1, 2, 3].map((i) => (
        <li key={i}>
          <Card>
            <CardBody>
              <div className="h-4 w-40 animate-pulse rounded bg-ink-100" />
              <div className="mt-3 h-3 w-60 animate-pulse rounded bg-ink-100" />
            </CardBody>
          </Card>
        </li>
      ))}
    </ul>
  )
}
