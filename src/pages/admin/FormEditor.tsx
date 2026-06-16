import { Settings2 } from 'lucide-react'
import { Card, CardBody } from '@/components/ui/Card'

export function FormEditor() {
  return (
    <div className="space-y-4">
      <h1 className="font-display text-2xl font-bold text-ink-900">Form editor</h1>
      <Card>
        <CardBody className="flex flex-col items-center gap-3 py-12 text-center">
          <Settings2 className="h-8 w-8 text-ink-300" />
          <p className="text-sm font-medium text-ink-500">Phase 5.</p>
          <p className="max-w-sm text-xs text-ink-400">
            Rename fields, reorder, toggle visibility, add new chip options, and add new text/select fields. Existing field types stay locked to keep data clean.
          </p>
        </CardBody>
      </Card>
    </div>
  )
}
