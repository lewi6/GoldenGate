import { NavLink, Navigate, Outlet, useNavigate } from 'react-router-dom'
import {
  CalendarDays,
  CircleDollarSign,
  LayoutDashboard,
  LogOut,
  BedDouble,
  ClipboardList,
} from 'lucide-react'
import { useApp } from '@/store/app-store'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const links = [
  { to: '/owner', label: 'Today', icon: LayoutDashboard, end: true },
  { to: '/owner/calendar', label: 'Calendar', icon: CalendarDays },
  { to: '/owner/rooms', label: 'Rooms', icon: BedDouble },
  { to: '/owner/bookings', label: 'Bookings', icon: ClipboardList },
  { to: '/owner/finance', label: 'Finance', icon: CircleDollarSign },
]

export function OwnerLayout() {
  const { session, logout } = useApp()
  const navigate = useNavigate()

  if (!session) return <Navigate to="/owner/login" replace />

  return (
    <div className="flex min-h-screen bg-muted/40">
      <aside className="hidden w-64 shrink-0 flex-col bg-sidebar text-sidebar-foreground md:flex">
        <div className="border-b border-sidebar-border px-5 py-5">
          <p className="font-[family-name:var(--font-heading)] text-xl text-sidebar-primary">
            Golden Flame
          </p>
          <p className="mt-1 text-xs text-sidebar-foreground/70">Owner console</p>
        </div>
        <nav className="flex flex-1 flex-col gap-1 p-3">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors',
                  isActive
                    ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                    : 'text-sidebar-foreground/80 hover:bg-sidebar-accent/60',
                )
              }
            >
              <Icon className="h-4 w-4" />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-sidebar-border p-4">
          <p className="text-sm font-medium">{session.name}</p>
          <p className="text-xs text-sidebar-foreground/60">{session.email}</p>
          <Button
            variant="ghost"
            size="sm"
            className="mt-3 w-full justify-start text-sidebar-foreground hover:bg-sidebar-accent"
            onClick={() => {
              logout()
              navigate('/owner/login')
            }}
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </Button>
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-border bg-white px-4 py-3 md:px-8">
          <div>
            <p className="text-xs uppercase tracking-wide text-muted-foreground">Property</p>
            <p className="font-medium">Golden Flame</p>
          </div>
          <div className="flex gap-2 overflow-x-auto md:hidden">
            {links.map(({ to, label, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  cn(
                    'rounded-full px-3 py-1 text-xs whitespace-nowrap',
                    isActive ? 'bg-primary text-primary-foreground' : 'bg-muted',
                  )
                }
              >
                {label}
              </NavLink>
            ))}
          </div>
        </header>
        <main className="flex-1 p-4 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
