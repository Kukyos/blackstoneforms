import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from '@/lib/auth'
import { Boot } from '@/pages/Boot'
import { Login } from '@/pages/Login'
import { SetPin } from '@/pages/SetPin'
import { Unlock } from '@/pages/Unlock'
import { Unconfigured } from '@/pages/Unconfigured'
import { Shell } from '@/components/Shell'
import { NewForm } from '@/pages/exec/NewForm'
import { MySubmissions } from '@/pages/exec/MySubmissions'
import { SubmissionView } from '@/pages/exec/SubmissionView'
import { AdminInbox } from '@/pages/admin/Inbox'
import { AdminSubmissionDetail } from '@/pages/admin/SubmissionDetail'
import { FormEditor } from '@/pages/admin/FormEditor'

export function AppRouter() {
  const { phase, profile } = useAuth()

  if (phase === 'boot') return <Boot />
  if (phase === 'unconfigured') return <Unconfigured />
  if (phase === 'signed_out') return <Login />
  if (phase === 'set_pin') return <SetPin />
  if (phase === 'locked') return <Unlock />

  // Phase = 'unlocked'
  const isAdmin = profile?.role === 'admin'
  const home = isAdmin ? '/admin/inbox' : '/new'

  return (
    <Routes>
      <Route element={<Shell />}>
        {isAdmin ? (
          <>
            <Route path="/admin/inbox" element={<AdminInbox />} />
            <Route path="/admin/submissions/:id" element={<AdminSubmissionDetail />} />
            <Route path="/admin/form" element={<FormEditor />} />
          </>
        ) : (
          <>
            <Route path="/new" element={<NewForm />} />
            <Route path="/submissions" element={<MySubmissions />} />
            <Route path="/submissions/:id" element={<SubmissionView />} />
          </>
        )}
        <Route path="*" element={<Navigate to={home} replace />} />
      </Route>
    </Routes>
  )
}
