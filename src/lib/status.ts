export type SubmissionStatus =
  | 'draft'
  | 'submitted'
  | 'under_review'
  | 'quoted'
  | 'closed'

export const STATUS_META: Record<
  SubmissionStatus,
  { label: string; dot: string; bg: string; text: string; ring: string }
> = {
  draft: {
    label: 'Draft',
    dot: 'bg-status-draft',
    bg: 'bg-slate-100',
    text: 'text-slate-700',
    ring: 'ring-slate-200',
  },
  submitted: {
    label: 'Submitted',
    dot: 'bg-status-submit',
    bg: 'bg-blue-50',
    text: 'text-blue-700',
    ring: 'ring-blue-200',
  },
  under_review: {
    label: 'Under review',
    dot: 'bg-status-review',
    bg: 'bg-amber-50',
    text: 'text-amber-700',
    ring: 'ring-amber-200',
  },
  quoted: {
    label: 'Quoted',
    dot: 'bg-status-quoted',
    bg: 'bg-emerald-50',
    text: 'text-emerald-700',
    ring: 'ring-emerald-200',
  },
  closed: {
    label: 'Closed',
    dot: 'bg-status-closed',
    bg: 'bg-slate-100',
    text: 'text-slate-600',
    ring: 'ring-slate-200',
  },
}
