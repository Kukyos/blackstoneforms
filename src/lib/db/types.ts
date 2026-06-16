import type { SubmissionStatus } from '../status'

export type Role = 'exec' | 'admin'

export type FieldType =
  | 'text'
  | 'textarea'
  | 'number'
  | 'stepper'
  | 'select'      // single-select dropdown
  | 'chips'       // single-select chip row
  | 'multichips'  // multi-select chip row
  | 'radio'
  | 'date'
  | 'phone'
  | 'email'
  | 'pincode'     // triggers area autofill

export interface FieldOption {
  value: string
  label: string
}

export interface FormField {
  id: string
  section: string
  key: string
  label: string
  type: FieldType
  options: FieldOption[] | null
  required: boolean
  default_value: string | null
  min: number | null
  max: number | null
  step: number | null
  helper: string | null
  sort_order: number
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface Profile {
  id: string
  full_name: string
  email: string
  role: Role
  phone: string | null
  branch: string | null
  created_at: string
  updated_at: string
}

export interface Submission {
  id: string
  created_by: string
  status: SubmissionStatus
  answers: Record<string, unknown>
  customer_name: string | null
  contact_number: string | null
  email: string | null
  site_address: string | null
  pincode: string | null
  exec_remarks: string | null
  quoted_price: number | null
  admin_remarks: string | null
  admin_id: string | null
  verified_by: string | null
  created_at: string
  updated_at: string
  submitted_at: string | null
  quoted_at: string | null
}

// Minimal Database type used by the supabase client generic.
// Insert/Update are intentionally permissive (Partial<Row>) so the SDK
// doesn't fight our denormalized-write helpers — runtime validation is
// already enforced by the Postgres schema + RLS policies.
type TableShape<R> = {
  Row: R
  Insert: Partial<R>
  Update: Partial<R>
  Relationships: []
}

export interface Database {
  public: {
    Tables: {
      profiles: TableShape<Profile>
      form_fields: TableShape<FormField>
      submissions: TableShape<Submission>
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: {
      submission_status: 'draft' | 'submitted' | 'under_review' | 'quoted' | 'closed'
      app_role: 'exec' | 'admin'
    }
    CompositeTypes: Record<string, never>
  }
}
