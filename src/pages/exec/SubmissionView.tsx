import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, AlertTriangle } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import type { FormField, Submission } from '@/lib/db/types'
import { fetchFormFields } from '@/lib/form-fields'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { SubmissionAnswers } from '@/components/SubmissionAnswers'

export function SubmissionView() {
  const { id } = useParams<{ id: string }>()
  const [submission, setSubmission] = useState<Submission | null>(null)
  const [fields, setFields] = useState<FormField[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!id) return
    let active = true
    ;(async () => {
      const [{ data, error }, allFields] = await Promise.all([
        supabase.from('submissions').select('*').eq('id', id).maybeSingle(),
        fetchFormFields(),
      ])
      if (!active) return
      if (error) {
        setError(error.message)
        return
      }
      setSubmission((data as Submission | null) ?? null)
      setFields(allFields)
    })()
    return () => {
      active = false
    }
  }, [id])

  if (error) {
    return (
      <Card>
        <CardBody className="flex flex-col items-center gap-2 py-12 text-center">
          <AlertTriangle className="h-8 w-8 text-red-500" />
          <p className="text-sm text-red-700">{error}</p>
        </CardBody>
      </Card>
    )
  }
  if (!submission || !fields) {
    return (
      <div className="space-y-3">
        <div className="h-7 w-56 animate-pulse rounded bg-ink-100" />
        <div className="h-32 animate-pulse rounded-3xl bg-ink-100" />
      </div>
    )
  }

  const answers = (submission.answers ?? {}) as Record<string, unknown>

  return (
    <div className="space-y-6 pb-10">
      <Link
        to="/submissions"
        className="inline-flex items-center gap-1 text-sm font-medium text-ink-500 hover:text-ink-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to my forms
      </Link>

      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="font-display text-2xl font-bold text-ink-900">
          {submission.customer_name || 'Unnamed customer'}
        </h1>
        <StatusBadge status={submission.status} />
      </div>

      {(submission.status === 'quoted' || submission.admin_remarks) && (
        <Card>
          <CardHeader>
            <h2 className="font-display text-sm font-bold uppercase tracking-wider text-emerald-700">
              Admin response
            </h2>
          </CardHeader>
          <CardBody className="space-y-3">
            {submission.quoted_price != null && (
              <div>
                <div className="text-xs font-semibold uppercase tracking-wide text-ink-400">Quote</div>
                <div className="font-display text-2xl font-bold text-ink-900">
                  ₹{Number(submission.quoted_price).toLocaleString('en-IN')}
                </div>
              </div>
            )}
            {submission.admin_remarks && (
              <div>
                <div className="text-xs font-semibold uppercase tracking-wide text-ink-400">Notes</div>
                <p className="whitespace-pre-wrap text-sm text-ink-700">{submission.admin_remarks}</p>
              </div>
            )}
            {submission.verified_by && (
              <div className="text-xs text-ink-400">Verified by {submission.verified_by}</div>
            )}
          </CardBody>
        </Card>
      )}

      <SubmissionAnswers fields={fields} answers={answers} />
    </div>
  )
}
