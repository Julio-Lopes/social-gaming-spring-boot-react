import {
  IconDeviceGamepad2,
  IconHome,
  IconLibrary,
  IconLogout,
  IconMenu2,
  IconSearch,
  IconTrophy,
  IconUser,
  IconUsers,
  IconX,
} from '@tabler/icons-react'
import { type FormEvent, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAppDispatch } from '../app/hooks'
import { logout } from '../features/auth/authSlice'
import { useCurrentUser } from '../features/profile/useCurrentUser'
import { useNotificationsSocket } from '../realtime/useNotificationsSocket'
import { Avatar } from './Avatar'
import { NotificationBell } from './NotificationBell'
import { ThemeToggle } from './ThemeToggle'

const navItems = [
  { to: '/', icon: IconHome, label: 'Feed' },
  { to: '/catalogo', icon: IconLibrary, label: 'Catálogo' },
  { to: '/comunidades', icon: IconUsers, label: 'Comunidades' },
  { to: '/rankings', icon: IconTrophy, label: 'Rankings' },
]

export function AppLayout() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { data: user } = useCurrentUser()
  const [search, setSearch] = useState('')
  const [profileOpen, setProfileOpen] = useState(false)
  const [navOpen, setNavOpen] = useState(false)
  const profileRef = useRef<HTMLDivElement>(null)

  useNotificationsSocket()

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!search.trim()) return
    navigate(`/buscar?q=${encodeURIComponent(search.trim())}`)
    setNavOpen(false)
  }

  const handleLogout = () => {
    setProfileOpen(false)
    dispatch(logout())
  }

  return (
    <div className="flex min-h-screen flex-col">
      <div className="sticky top-0 z-30 p-3">
        <header className="flex items-center gap-2 rounded-topbar border border-border bg-surface px-4 py-3 shadow-panel backdrop-blur-md">

          {/* Logo */}
          <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-accent text-accent-contrast">
            <IconDeviceGamepad2 size={20} />
          </span>

          {/* Nav desktop */}
          <nav className="hidden flex-shrink-0 items-center gap-1 sm:flex">
            {navItems.map(({ to, icon: Icon, label }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                aria-label={label}
                title={label}
                className={({ isActive }) =>
                  `flex h-9 w-9 items-center justify-center rounded-lg transition-colors ${
                    isActive ? 'bg-badge-bg text-badge-text' : 'text-muted hover:text-text'
                  }`
                }
              >
                <Icon size={20} />
              </NavLink>
            ))}
          </nav>

          {/* Busca */}
          <form onSubmit={handleSearch} className="flex min-w-0 flex-1 items-center gap-2">
            <div className="flex min-w-0 flex-1 items-center gap-2 rounded-lg border border-border bg-bg px-3 py-2 text-sm transition-colors focus-within:border-accent">
              <IconSearch size={16} className="flex-shrink-0 text-muted" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar..."
                className="min-w-0 flex-1 bg-transparent text-text outline-none placeholder:text-muted"
              />
            </div>
          </form>

          <ThemeToggle />
          <NotificationBell />

          {/* Avatar + dropdown de perfil */}
          <div className="relative flex-shrink-0" ref={profileRef}>
            <button
              onClick={() => setProfileOpen((v) => !v)}
              aria-label="Menu do perfil"
              className="flex-shrink-0"
            >
              <Avatar username={user?.username ?? '?'} avatarUrl={user?.avatarUrl} size={36} />
            </button>

            {profileOpen && (
              <>
                <button
                  className="fixed inset-0 z-10 cursor-default"
                  aria-hidden="true"
                  onClick={() => setProfileOpen(false)}
                />
                <div className="absolute right-0 top-full z-20 mt-2 w-44 overflow-hidden rounded-xl border border-border bg-surface shadow-panel">
                  <Link
                    to="/perfil"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2 px-4 py-3 text-sm text-text transition-colors hover:bg-bg"
                  >
                    <IconUser size={16} className="text-muted" />
                    Meu perfil
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 px-4 py-3 text-sm text-score-low transition-colors hover:bg-bg"
                  >
                    <IconLogout size={16} />
                    Sair
                  </button>
                </div>
              </>
            )}
          </div>

          {/* Botão de nav mobile */}
          <button
            onClick={() => setNavOpen((v) => !v)}
            aria-label="Navegação"
            className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg text-muted transition-colors hover:text-text sm:hidden"
          >
            {navOpen ? <IconX size={20} /> : <IconMenu2 size={20} />}
          </button>
        </header>

        {/* Nav mobile dropdown */}
        {navOpen && (
          <div className="mt-2 rounded-xl border border-border bg-surface p-2 shadow-panel backdrop-blur-md sm:hidden">
            {navItems.map(({ to, icon: Icon, label }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                onClick={() => setNavOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive ? 'bg-badge-bg text-badge-text' : 'text-muted hover:text-text'
                  }`
                }
              >
                <Icon size={18} />
                {label}
              </NavLink>
            ))}
          </div>
        )}
      </div>

      <main className="min-w-0 flex-1">
        <Outlet />
      </main>
    </div>
  )
}