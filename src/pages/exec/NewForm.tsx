import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { AlertTriangle, Check, ChevronRight, Save, Send } from 'lucide-react'
import { useAuth } from '@/lib/auth'
import { supabase } from '@/lib/supabase'
import { buildDefaultValues, useFormFields } from '@/lib/form-fields'
import type { FormField, Submission } from '@/lib/db/types'
import { Button } from '@/components/ui/Button'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { Field } from '@/components/form/Field'
import { cn } from '@/lib/cn'

const AUTOSAVE_MS = 2500

// Keys whose values are denormalized into top-level submission columns.
// Match the seeded form_fields keys 1:1.
const DENORM_KEYS = [
  'customer_name',
  'contact_number',
  'email',
  'site_address',
  'pincode',
  'exec_remarks',
] as const

type Status = 'idle' | 'saving' | 'saved' | 'error'

export function NewForm() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const { fields, groups, loading, error } = useFormFields()

  if (loading || !fields || !groups) return <FormSkeleton />
  if (error) return <FormError message={error} />

  return (
    <NewFormInner
      fields={fields}
      groups={groups}
      userId={user!.id}
      onSubmitted={() => navigate('/submissions')}
    />
  )
}

interface InnerProps {
  fields: FormField[]
  groups: { section: string; fields: FormField[] }[]
  userId: string
  onSubmitted: () => void
}

function NewFormInner({ fields, groups, userId, onSubmitted }: InnerProps) {
  const [draftId, setDraftId] = useState<string | null>(null)
  const [hydrated, setHydrated] = useState(false)
  const [status, setStatus] = useState<Status>('idle')
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const initialDefaults = useMemo(() => buildDefaultValues(fields), [fields])

  const form = useForm<Record<string, unknown>>({
    defaultValues: initialDefaults,
    mode: 'onSubmit',
  })

  const { control, handleSubmit, reset, formState } = form

  // ─── Hydrate: load existing draft, if any ─────────────────────────────────
  useEffect(() => {
    let active = true
    ;(async () => {
      const { data, error } = await supabase
        .from('submissions')
        .select('*')
        .eq('created_by', userId)
        .eq('status', 'draft')
        .order('updated_at', { ascending: false })
        .limit(1)
        .maybeSingle()
      if (!active) return
      if (error) {
        console.error('draft hydrate failed', error)
      }
      if (data) {
        setDraftId(data.id)
        const merged = buildDefaultValues(
          fields,
          (data.answers ?? {}) as Record<string, unknown>,
        )
        reset(merged)
      }
      setHydrated(true)
    })()
    return () => {
      active = false
    }
  }, [userId, fields, reset])

  // ─── Autosave on change ───────────────────────────────────────────────────
  const values = useWatch({ control })
  const lastSavedJson = useRef<string>('')
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const saveDraft = useCallback(
    async (vals: Record<string, unknown>) => {
      const answersOnly = pickAnswers(vals, fields)
      const denorm = pickDenorm(answersOnly)
      try {
        setStatus('saving')
        if (draftId) {
          const { error } = await supabase
            .from('submissions')
            .update({ answers: answersOnly, ...denorm })
            .eq('id', draftId)
          if (error) throw error
        } else {
          const { data, error } = await supabase
            .from('submissions')
            .insert({
              created_by: userId,
              status: 'draft',
              answers: answersOnly,
              ...denorm,
            })
            .select('id')
            .single()
          if (error) throw error
          if (data) setDraftId(data.id)
        }
        setStatus('saved')
      } catch (e) {
        console.error('autosave failed', e)
        setStatus('error')
      }
    },
    [draftId, fields, userId],
  )

  useEffect(() => {
    if (!hydrated) return
    const json = JSON.stringify(values)
    if (json === lastSavedJson.current) return
    lastSavedJson.current = json
    if (saveTimer.current) clearTimeout(saveTimer.current)
    saveTimer.current = setTimeout(() => {
      void saveDraft(values as Record<string, unknown>)
    }, AUTOSAVE_MS)
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current)
    }
  }, [values, hydrated, saveDraft])

  // ─── Submit ───────────────────────────────────────────────────────────────
  async function onSubmit(vals: Record<string, unknown>) {
    setSubmitting(true)
    setSubmitError(null)
    try {
      if (saveTimer.current) clearTimeout(saveTimer.current)

      const answers = pickAnswers(vals, fields)
      const denorm = pickDenorm(answers)
      const payload: Partial<Submission> = {
        answers,
        ...denorm,
        status: 'submitted',
        submitted_at: new Date().toISOString(),
      }

      if (draftId) {
        const { error } = await supabase
          .from('submissions')
          .update(payload)
          .eq('id', draftId)
        if (error) throw error
      } else {
        const { error } = await supabase
          .from('submissions')
          .insert({ created_by: userId, ...payload } as never)
        if (error) throw error
      }
      onSubmitted()
    } catch (e) {
      setSubmitError(e instanceof Error ? e.message : 'Could not submit. Try again.')
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 pb-32">
      <div className="flex items-baseline justify-between gap-3">
        <h1 className="font-display text-2xl font-bold text-ink-900">New site form</h1>
        <SaveIndicator status={status} />
      </div>

      {groups.map((g) => (
        <Card key={g.section}>
          <CardHeader>
            <h2 className="font-display text-sm font-bold uppercase tracking-wider text-ink-500">
              {g.section}
            </h2>
          </CardHeader>
          <CardBody className="space-y-5">
            {g.fields.map((f) => (
              <Field key={f.id} field={f} control={control} disabled={submitting} />
            ))}
          </CardBody>
        </Card>
      ))}

      {submitError && (
        <div className="flex items-center gap-2 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-100">
          <AlertTriangle className="h-4 w-4" />
          {submitError}
        </div>
      )}

      {Object.keys(formState.errors).length > 0 && (
        <div className="flex items-center gap-2 rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-800 ring-1 ring-amber-100">
          <AlertTriangle className="h-4 w-4" />
          Some required fields are missing. Scroll up to fix.
        </div>
      )}

      <div className="fixed inset-x-0 bottom-16 z-20 px-4 pb-2 sm:bottom-20">
        <div className="mx-auto max-w-3xl">
          <Button type="submit" size="lg" full loading={submitting}>
            <Send className="h-4 w-4" />
            Submit form
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </form>
  )
}

function SaveIndicator({ status }: { status: Status }) {
  const cls = 'inline-flex items-center gap-1.5 text-xs font-medium'
  if (status === 'saving')
    return (
      <span className={cn(cls, 'text-ink-400')}>
        <Save className="h-3.5 w-3.5 animate-pulse" />
        Saving…
      </span>
    )
  if (status === 'saved')
    return (
      <span className={cn(cls, 'text-emerald-600')}>
        <Check className="h-3.5 w-3.5" />
        Draft saved
      </span>
    )
  if (status === 'error')
    return (
      <span className={cn(cls, 'text-red-600')}>
        <AlertTriangle className="h-3.5 w-3.5" />
        Save failed
      </span>
    )
  return null
}

function FormSkeleton() {
  return (
    <div className="space-y-4">
      <div className="h-7 w-44 animate-pulse rounded bg-ink-100" />
      {[1, 2, 3].map((i) => (
        <Card key={i}>
          <CardBody className="space-y-4">
            <div className="h-3 w-24 animate-pulse rounded bg-ink-100" />
            <div className="h-11 animate-pulse rounded-xl bg-ink-100" />
            <div className="h-11 animate-pulse rounded-xl bg-ink-100" />
          </CardBody>
        </Card>
      ))}
    </div>
  )
}

function FormError({ message }: { message: string }) {
  return (
    <Card>
      <CardBody className="flex flex-col items-center gap-2 py-12 text-center">
        <AlertTriangle className="h-8 w-8 text-red-500" />
        <p className="text-sm font-medium text-ink-700">Could not load the form fields.</p>
        <p className="max-w-xs text-xs text-ink-400">{message}</p>
      </CardBody>
    </Card>
  )
}

function pickAnswers(
  values: Record<string, unknown>,
  fields: FormField[],
): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  for (const f of fields) out[f.key] = values[f.key] ?? null
  return out
}

function pickDenorm(answers: Record<string, unknown>) {
  const out: Record<string, string | null> = {}
  for (const k of DENORM_KEYS) {
    const v = answers[k]
    out[k] = typeof v === 'string' && v.length > 0 ? v : null
  }
  return out
}
