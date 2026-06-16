import { NavLink, Outlet } from 'react-router-dom'
import { ClipboardList, Inbox, FilePlus2, Settings2, LogOut, User } from 'lucide-react'
import { useAuth } from '@/lib/auth'
import { Brand } from './Brand'
import { cn } from '@/lib/cn'

export function Shell() {
  const { profile, signOut } = useAuth()
  const isAdmin = profile?.role === 'admin'

  const navItems = isAdmin
    ? [
        { to: '/admin/inbox', label: 'Inbox', icon: Inbox },
        { to: '/admin/form', label: 'Form editor', icon: Settings2 },
      ]
    : [
        { to: '/new', label: 'New form', icon: FilePlus2 },
        { to: '/submissions', label: 'My forms', icon: ClipboardList },
      ]

  return (
    <div className="flex min-h-svh flex-col bg-ink-50">
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-ink-100 bg-white/95 px-4 py-3 backdrop-blur supports-[backdrop-filter]:bg-white/75">
        <Brand />
        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-2 rounded-full bg-ink-50 px-3 py-1.5 text-xs font-medium text-ink-700 ring-1 ring-ink-100 sm:flex">
            <User className="h-3.5 w-3.5" />
            {profile?.full_name ?? profile?.email ?? '...'}
            {isAdmin && (
              <span className="rounded bg-gold-100 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-gold-600">
                Admin
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() => signOut()}
            className="touch inline-flex items-center justify-center rounded-full p-2 text-ink-500 hover:bg-ink-100 hover:text-ink-900"
            aria-label="Sign out"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 pb-28 pt-4 sm:pb-6">
        <Outlet />
      </main>

      <nav
        className="fixed inset-x-0 bottom-0 z-30 border-t border-ink-100 bg-white/95 px-2 pb-[max(env(safe-area-inset-bottom),0.5rem)] pt-2 backdrop-blur sm:hidden"
        aria-label="Primary"
      >
        <div className="mx-auto flex max-w-xl items-stretch justify-around">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  'flex flex-1 flex-col items-center gap-1 rounded-xl px-3 py-2 text-[11px] font-medium transition-colors',
                  isActive ? 'text-ink-900' : 'text-ink-400',
                )
              }
            >
              {({ isActive }) => (
                <>
                  <item.icon
                    className={cn('h-5 w-5', isActive && 'text-gold-500')}
                  />
                  {item.label}
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>

      <nav
        className="sticky bottom-4 z-20 mx-auto hidden w-fit gap-1 rounded-full bg-white p-1 shadow-pop ring-1 ring-ink-100 sm:flex"
        aria-label="Primary"
      >
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-ink-900 text-white'
                  : 'text-ink-600 hover:bg-ink-50',
              )
            }
          >
            <item.icon className="h-4 w-4" />
            {item.label}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
