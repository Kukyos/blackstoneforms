import { useEffect, useState } from 'react'
import { supabase } from './supabase'
import type { FormField } from './db/types'

export interface FieldGroup {
  section: string
  fields: FormField[]
}

let cache: FormField[] | null = null
let inflight: Promise<FormField[]> | null = null

export async function fetchFormFields(force = false): Promise<FormField[]> {
  if (!force && cache) return cache
  if (!force && inflight) return inflight
  inflight = (async () => {
    const { data, error } = await supabase
      .from('form_fields')
      .select('*')
      .eq('is_active', true)
      .order('sort_order', { ascending: true })
    if (error) throw error
    cache = (data ?? []) as FormField[]
    return cache
  })()
  try {
    return await inflight
  } finally {
    inflight = null
  }
}

export function invalidateFormFields() {
  cache = null
}

export function groupBySection(fields: FormField[]): FieldGroup[] {
  const groups = new Map<string, FormField[]>()
  for (const f of fields) {
    const arr = groups.get(f.section) ?? []
    arr.push(f)
    groups.set(f.section, arr)
  }
  return Array.from(groups, ([section, fs]) => ({ section, fields: fs }))
}

/** Pure helper: derive react-hook-form default values from a list of fields. */
export function buildDefaultValues(
  fields: FormField[],
  overrides: Record<string, unknown> = {},
): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  const todayStr = new Date().toISOString().slice(0, 10) // yyyy-mm-dd
  for (const f of fields) {
    if (overrides[f.key] !== undefined) {
      out[f.key] = overrides[f.key]
      continue
    }
    switch (f.type) {
      case 'multichips':
        out[f.key] = []
        break
      case 'date':
        out[f.key] = f.default_value ?? todayStr
        break
      case 'stepper':
      case 'number':
        out[f.key] = f.default_value != null ? Number(f.default_value) : null
        break
      default:
        out[f.key] = f.default_value ?? ''
    }
  }
  return out
}

export function useFormFields() {
  const [groups, setGroups] = useState<FieldGroup[] | null>(cache ? groupBySection(cache) : null)
  const [fields, setFields] = useState<FormField[] | null>(cache)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(!cache)

  useEffect(() => {
    let active = true
    setLoading(true)
    fetchFormFields()
      .then((list) => {
        if (!active) return
        setFields(list)
        setGroups(groupBySection(list))
        setLoading(false)
      })
      .catch((e: unknown) => {
        if (!active) return
        setError(e instanceof Error ? e.message : 'Could not load form fields')
        setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  return { fields, groups, loading, error }
}
