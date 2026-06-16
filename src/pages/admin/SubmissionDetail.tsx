import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { AlertTriangle, ArrowLeft, CheckCircle2, Eye, Send } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/lib/auth'
import { fetchFormFields } from '@/lib/form-fields'
import type { FormField, Submission } from '@/lib/db/types'
import type { SubmissionStatus } from '@/lib/status'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { Button } from '@/components/ui/Button'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { SubmissionAnswers } from '@/components/SubmissionAnswers'

export function AdminSubmissionDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { profile } = useAuth()
  const [submission, setSubmission] = useState<Submission | null>(null)
  const [fields, setFields] = useState<FormField[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  // editable admin response fields
  const [price, setPrice] = useState<string>('')
  const [adminRemarks, setAdminRemarks] = useState<string>('')
  const [verifiedBy, setVerifiedBy] = useState<string>('')
  const [saving, setSaving] = useState<null | 'review' | 'quote' | 'close'>(null)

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
      const sub = data as Submission | null
      setSubmission(sub)
      setFields(allFields)
      if (sub) {
        setPrice(sub.quoted_price != null ? String(sub.quoted_price) : '')
        setAdminRemarks(sub.admin_remarks ?? '')
        setVerifiedBy(sub.verified_by ?? profile?.full_name ?? '')
      }
    })()
    return () => {
      active = false
    }
  }, [id, profile])

  async function transition(action: 'review' | 'quote' | 'close') {
    if (!submission) return
    setSaving(action)
    setError(null)
    try {
      const patch: Partial<Submission> & Record<string, unknown> = {}
      if (action === 'review') {
        patch.status = 'under_review' as SubmissionStatus
      } else if (action === 'quote') {
        const n = Number(price)
        if (!price || Number.isNaN(n) || n <= 0) {
          throw new Error('Enter a quote amount before sending.')
        }
        patch.status = 'quoted' as SubmissionStatus
        patch.quoted_price = n
        patch.admin_remarks = adminRemarks || null
        patch.verified_by = verifiedBy || null
        patch.admin_id = profile?.id ?? null
        patch.quoted_at = new Date().toISOString()
      } else if (action === 'close') {
        patch.status = 'closed' as SubmissionStatus
      }
      const { data, error } = await supabase
        .from('submissions')
        .update(patch)
        .eq('id', submission.id)
        .select('*')
        .single()
      if (error) throw error
      setSubmission(data as Submission)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Save failed.')
    } finally {
      setSaving(null)
    }
  }

  if (error && !submission) {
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
  const canClose = submission.status === 'quoted'

  return (
    <div className="space-y-6 pb-16">
      <button
        type="button"
        onClick={() => navigate('/admin/inbox')}
        className="inline-flex items-center gap-1 text-sm font-medium text-ink-500 hover:text-ink-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to inbox
      </button>

      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="font-display text-2xl font-bold text-ink-900">
          {submission.customer_name || 'Unnamed customer'}
        </h1>
        <StatusBadge status={submission.status} />
      </div>

      <Card>
        <CardHeader>
          <h2 className="font-display text-sm font-bold uppercase tracking-wider text-ink-500">
            Quote response
          </h2>
        </CardHeader>
        <CardBody className="space-y-4">
          <div>
            <label className="field-label" htmlFor="price">
              Quoted price (₹)
            </label>
            <Input
              id="price"
              type="number"
              inputMode="numeric"
              min={0}
              step={1000}
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="e.g. 850000"
              disabled={saving !== null}
            />
          </div>
          <div>
            <label className="field-label" htmlFor="admin-remarks">
              Notes for the executive
            </label>
            <Textarea
              id="admin-remarks"
              rows={3}
              value={adminRemarks}
              onChange={(e) => setAdminRemarks(e.target.value)}
              placeholder="Custom shaft fab needed · 6-week lead time · etc."
              disabled={saving !== null}
            />
          </div>
          <div>
            <label className="field-label" htmlFor="verified-by">
              Verified by
            </label>
            <Input
              id="verified-by"
              value={verifiedBy}
              onChange={(e) => setVerifiedBy(e.target.value)}
              placeholder="Your name"
              disabled={saving !== null}
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 rounded-xl bg-red-50 px-3 py-2.5 text-sm text-red-700 ring-1 ring-red-100">
              <AlertTriangle className="h-4 w-4" />
              {error}
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            {submission.status === 'submitted' && (
              <Button
                type="button"
                variant="secondary"
                size="md"
                loading={saving === 'review'}
                onClick={() => transition('review')}
              >
                <Eye className="h-4 w-4" />
                Mark under review
              </Button>
            )}
            <Button
              type="button"
              variant="primary"
              size="md"
              loading={saving === 'quote'}
              onClick={() => transition('quote')}
            >
              <Send className="h-4 w-4" />
              {submission.status === 'quoted' ? 'Update quote' : 'Send quote'}
            </Button>
            {canClose && (
              <Button
                type="button"
                variant="ghost"
                size="md"
                loading={saving === 'close'}
                onClick={() => transition('close')}
              >
                <CheckCircle2 className="h-4 w-4" />
                Close out
              </Button>
            )}
          </div>
          {submission.quoted_at && (
            <p className="text-xs text-ink-400">
              Last quoted {new Date(submission.quoted_at).toLocaleString('en-IN')}
            </p>
          )}
        </CardBody>
      </Card>

      <SubmissionAnswers fields={fields} answers={answers} />

      <p className="text-center text-xs text-ink-400">
        Submitted by exec ·{' '}
        <Link to={`/admin/inbox`} className="underline">return to inbox</Link>
      </p>
    </div>
  )
}
