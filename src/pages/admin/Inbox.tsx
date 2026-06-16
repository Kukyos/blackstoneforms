import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight, Inbox as InboxIcon, MapPin, Phone, Radio } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import type { Submission } from '@/lib/db/types'
import type { SubmissionStatus } from '@/lib/status'
import { Card, CardBody } from '@/components/ui/Card'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { cn } from '@/lib/cn'

type Filter = 'all' | SubmissionStatus

const FILTERS: { value: Filter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'submitted', label: 'New' },
  { value: 'under_review', label: 'Reviewing' },
  { value: 'quoted', label: 'Quoted' },
  { value: 'closed', label: 'Closed' },
]

function fmt(iso: string) {
  return new Date(iso).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function AdminInbox() {
  const [items, setItems] = useState<Submission[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [filter, setFilter] = useState<Filter>('all')
  const [live, setLive] = useState(false)

  useEffect(() => {
    let active = true
    ;(async () => {
      // Admin RLS already lets us see all; we skip drafts.
      const { data, error } = await supabase
        .from('submissions')
        .select('*')
        .neq('status', 'draft')
        .order('updated_at', { ascending: false })
      if (!active) return
      if (error) setError(error.message)
      else setItems((data ?? []) as Submission[])
    })()

    // Realtime: keep the list in sync as execs submit or anyone updates.
    const ch = supabase
      .channel('admin-inbox')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'submissions' },
        (payload) => {
          setItems((prev) => {
            if (!prev) return prev
            const row = (payload.new ?? payload.old) as Submission
            if (payload.eventType === 'DELETE') {
              return prev.filter((s) => s.id !== row.id)
            }
            const next = (payload.new ?? row) as Submission
            if (next.status === 'draft') return prev.filter((s) => s.id !== next.id)
            const idx = prev.findIndex((s) => s.id === next.id)
            if (idx === -1) return [next, ...prev]
            const copy = prev.slice()
            copy[idx] = next
            return copy.sort((a, b) => (a.updated_at < b.updated_at ? 1 : -1))
          })
        },
      )
      .subscribe((status) => setLive(status === 'SUBSCRIBED'))

    return () => {
      active = false
      void supabase.removeChannel(ch)
    }
  }, [])

  const filtered = useMemo(() => {
    if (!items) return null
    if (filter === 'all') return items
    return items.filter((s) => s.status === filter)
  }, [items, filter])

  return (
    <div className="space-y-4">
      <div className="flex items-baseline justify-between gap-3">
        <h1 className="font-display text-2xl font-bold text-ink-900">Inbox</h1>
        <span
          className={cn(
            'inline-flex items-center gap-1.5 text-xs font-medium',
            live ? 'text-emerald-600' : 'text-ink-400',
          )}
          title={live ? 'Realtime connected' : 'Realtime offline'}
        >
          <Radio className={cn('h-3.5 w-3.5', live && 'animate-pulse')} />
          {live ? 'Live' : 'Reconnecting…'}
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => {
          const count = items?.filter((s) => f.value === 'all' || s.status === f.value).length ?? 0
          const active = filter === f.value
          return (
            <button
              key={f.value}
              type="button"
              onClick={() => setFilter(f.value)}
              className={cn(
                'inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-sm font-semibold ring-1 transition-colors',
                active
                  ? 'bg-ink-900 text-white ring-ink-900'
                  : 'bg-white text-ink-700 ring-ink-200 hover:bg-ink-50',
              )}
            >
              {f.label}
              <span
                className={cn(
                  'rounded-full px-1.5 text-xs',
                  active ? 'bg-white/15 text-white' : 'bg-ink-100 text-ink-500',
                )}
              >
                {count}
              </span>
            </button>
          )
        })}
      </div>

      {error && (
        <Card>
          <CardBody className="text-sm text-red-700">{error}</CardBody>
        </Card>
      )}

      {!items && !error && <ListSkeleton />}

      {filtered && filtered.length === 0 && (
        <Card>
          <CardBody className="flex flex-col items-center gap-3 py-12 text-center">
            <InboxIcon className="h-8 w-8 text-ink-300" />
            <p className="text-sm font-medium text-ink-500">
              {filter === 'all' ? 'No submissions yet.' : `Nothing in "${filter.replace('_', ' ')}".`}
            </p>
          </CardBody>
        </Card>
      )}

      {filtered && filtered.length > 0 && (
        <ul className="space-y-3">
          {filtered.map((s) => (
            <li key={s.id}>
              <Link
                to={`/admin/submissions/${s.id}`}
                className="block rounded-3xl focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-300"
              >
                <Card className="transition-shadow hover:shadow-pop">
                  <CardBody className="flex items-start gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="truncate text-base font-semibold text-ink-900">
                          {s.customer_name || (
                            <span className="italic text-ink-400">Unnamed customer</span>
                          )}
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
                        <span>· {fmt(s.updated_at)}</span>
                      </div>
                      {s.quoted_price != null && (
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
