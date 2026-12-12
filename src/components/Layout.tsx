import { NavLink, Outlet } from 'react-router-dom'

export default function Layout() {
  return (
    <div className="flex flex-col min-h-[100svh]">
      <header className="border-b border-border bg-canvas-raised/60 backdrop-blur-sm sticky top-0 z-10">
        <nav className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
          <NavLink to="/" className="text-accent font-semibold text-lg tracking-tight">
            phupha
          </NavLink>
          <div className="flex gap-1">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-accent/15 text-accent-glow'
                    : 'text-ink-muted hover:text-ink hover:bg-surface-hover'
                }`
              }
            >
              Journal
            </NavLink>
            <NavLink
              to="/year"
              className={({ isActive }) =>
                `px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-accent/15 text-accent-glow'
                    : 'text-ink-muted hover:text-ink hover:bg-surface-hover'
                }`
              }
            >
              Year Recap
            </NavLink>
          </div>
        </nav>
      </header>
      <main className="flex-1 max-w-2xl mx-auto w-full px-4 py-6">
        <Outlet />
      </main>
      <footer className="border-t border-border py-4 text-center text-xs text-ink-muted">
        <p>Built with Netlify AI Gateway</p>
        <p>
          Made by the team behind{' '}
          <a
            href="https://www.amaphupho.co.za"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block py-2 underline hover:text-accent transition-colors"
          >
            amaphupho
          </a>
          .
        </p>
      </footer>
    </div>
  )
}
