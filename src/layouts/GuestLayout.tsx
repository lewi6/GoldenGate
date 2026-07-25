import { Link, Outlet } from 'react-router-dom'
import { Flame } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function GuestLayout() {
  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_#f7f0e4_0%,_#ffffff_55%)]">
      <header className="sticky top-0 z-40 border-b border-border/70 bg-white/80 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/20 text-primary">
              <Flame className="h-5 w-5" />
            </span>
            <span className="font-[family-name:var(--font-heading)] text-xl tracking-tight">
              Golden Flame
            </span>
          </Link>
          <nav className="flex items-center gap-2">
            <Button variant="ghost" asChild>
              <a href="#rooms">Rooms</a>
            </Button>
            <Button variant="outline" asChild>
              <Link to="/owner/login">Owner</Link>
            </Button>
          </nav>
        </div>
      </header>
      <main>
        <Outlet />
      </main>
      <footer className="mt-20 border-t border-border bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-10 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>© {new Date().getFullYear()} Golden Flame. Warm stays, honest hospitality.</p>
          <p>Hosted by Michael · Usually responds within an hour</p>
        </div>
      </footer>
    </div>
  )
}
