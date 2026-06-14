import { IconDeviceGamepad2 } from '@tabler/icons-react'
import type { ReactNode } from 'react'
import { ThemeToggle } from '../../components/ThemeToggle'

interface AuthCardProps {
  title: string
  children: ReactNode
}

export function AuthCard({ title, children }: AuthCardProps) {
  return (
    <div className="min-h-screen">
      <div className="p-4">
        <header className="flex items-center justify-between gap-3 rounded-topbar border border-border bg-surface px-5 py-3 shadow-panel backdrop-blur-md">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent text-accent-contrast">
              <IconDeviceGamepad2 size={20} />
            </span>
            <p className="font-display text-base font-bold">NexusPlay</p>
          </div>
          <ThemeToggle />
        </header>
      </div>

      <div className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm rounded-panel border border-border bg-surface p-6 shadow-panel backdrop-blur-md">
          <h1 className="mb-5 font-display text-xl font-bold">{title}</h1>
          {children}
        </div>
      </div>
    </div>
  )
}