import type { FormField } from '@/lib/db/types'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { groupBySection } from '@/lib/form-fields'

interface Props {
  fields: FormField[]
  answers: Record<string, unknown>
}

export function SubmissionAnswers({ fields, answers }: Props) {
  const groups = groupBySection(fields)
  return (
    <div className="space-y-4">
      {groups.map((g) => (
        <Card key={g.section}>
          <CardHeader>
            <h2 className="font-display text-sm font-bold uppercase tracking-wider text-ink-500">
              {g.section}
            </h2>
          </CardHeader>
          <CardBody>
            <dl className="grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2">
              {g.fields.map((f) => (
                <div key={f.id} className="min-w-0">
                  <dt className="text-xs font-semibold uppercase tracking-wide text-ink-400">
                    {f.label}
                  </dt>
                  <dd className="mt-0.5 text-sm text-ink-900 break-words">
                    {renderAnswer(answers[f.key], f)}
                  </dd>
                </div>
              ))}
            </dl>
          </CardBody>
        </Card>
      ))}
    </div>
  )
}

function renderAnswer(value: unknown, field: FormField) {
  if (value == null || value === '') return <span className="text-ink-300">—</span>
  if (Array.isArray(value)) {
    if (value.length === 0) return <span className="text-ink-300">—</span>
    return value
      .map((v) => field.options?.find((o) => o.value === v)?.label ?? String(v))
      .join(', ')
  }
  if (field.options) {
    return field.options.find((o) => o.value === value)?.label ?? String(value)
  }
  if (typeof value === 'string' && field.type === 'textarea') {
    return <span className="whitespace-pre-wrap">{value}</span>
  }
  return String(value)
}
