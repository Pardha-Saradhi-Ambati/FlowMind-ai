'use client'

import { useState, useTransition } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Logo } from '@/components/logo'
import { Button } from '@/components/ui/button'
import { signOut } from '@/lib/auth/actions'
import {
  LayoutDashboard,
  Activity,
  Database,
  Settings,
  LogOut,
  Menu,
  X,
} from 'lucide-react'

interface DashboardLayoutProps {
  user: any
  children: React.ReactNode
}

export function DashboardLayout({ user, children }: DashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(false)
  const [isPending, startSignOutTransition] = useTransition()
  const pathname = usePathname()

  const navItems = [
    {
      label: 'AI Workspace',
      href: '/workspace',
      icon: LayoutDashboard,
    },
    {
      label: 'Runs History',
      href: '/runs',
      icon: Activity,
    },
    {
      label: 'Integrations',
      href: '/integrations',
      icon: Database,
    },
    {
      label: 'Settings',
      href: '/settings',
      icon: Settings,
    },
  ]

  return (
    <div className="relative flex min-h-screen bg-background text-foreground transition-colors duration-300">
      {/* Background decorations */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute left-1/4 top-0 h-[480px] w-[720px] -translate-x-1/2 rounded-full bg-primary/5 blur-3xl opacity-60" />
        <div className="absolute right-1/4 bottom-0 h-[380px] w-[580px] translate-x-1/2 rounded-full bg-accent/5 blur-3xl opacity-50" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,var(--color-border)_1px,transparent_0)] [background-size:32px_32px] opacity-25" />
      </div>

      {/* Sidebar Navigation */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-border bg-card/65 backdrop-blur-xl transition-all duration-300 md:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-0 hidden md:flex'
        }`}
      >
        <div className="flex h-16 items-center border-b border-border px-6">
          <Logo />
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="ml-auto rounded-lg p-1.5 hover:bg-muted transition-colors duration-200 md:hidden"
            aria-label="Close Sidebar"
          >
            <X className="size-4" />
          </button>
        </div>

        <nav className="flex-1 space-y-1.5 px-4 py-6">
          <span className="px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground/60">
            Navigation
          </span>
          {navItems.map((item) => {
            const isActive = pathname === item.href
            const Icon = item.icon
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-all duration-200 hover:scale-[1.01] ${
                  isActive
                    ? 'bg-primary/10 font-semibold text-primary'
                    : 'font-medium text-muted-foreground hover:bg-muted hover:text-foreground'
                }`}
              >
                <Icon className="size-4" />
                {item.label}
              </Link>
            )
          })}
        </nav>

        {/* User profile & logout */}
        <div className="border-t border-border p-4 bg-muted/30">
          <div className="flex items-center gap-3 px-2 py-1.5">
            <div className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground font-semibold shadow-sm transition-transform duration-300 hover:scale-105">
              {user?.email ? user.email.charAt(0).toUpperCase() : 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-muted-foreground truncate">Signed in as</p>
              <p className="text-sm font-medium text-foreground truncate">{user?.email || 'User'}</p>
            </div>
          </div>
          <div className="mt-3">
            <Button
              variant="outline"
              disabled={isPending}
              onClick={() => {
                startSignOutTransition(async () => {
                  await signOut()
                })
              }}
              className="w-full justify-center gap-2 border-border/80 hover:bg-muted/80 hover:text-foreground transition-all duration-200 hover:scale-[1.01] active:scale-98"
            >
              <LogOut className="size-4" />
              {isPending ? 'Signing out...' : 'Sign Out'}
            </Button>
          </div>
        </div>
      </aside>

      {/* Main Workspace Frame */}
      <div className="flex flex-1 flex-col md:pl-64">
        {/* Top Header */}
        <header className="flex h-16 items-center justify-between border-b border-border bg-card/40 backdrop-blur-md px-6 sticky top-0 z-30">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 hover:bg-muted transition-colors duration-200 md:hidden"
              aria-label="Open Sidebar"
            >
              <Menu className="size-5" />
            </button>
            <Logo showWordmark={false} className="md:hidden" />
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground bg-muted/50 border border-border px-2 py-0.5 rounded-md hidden md:inline">
              v1.0 Studio
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5 rounded-full bg-success/10 border border-success/20 px-3 py-1 text-xs font-semibold text-success">
              <span className="size-1.5 rounded-full bg-success animate-pulse" />
              Connected
            </span>
          </div>
        </header>

        {/* Center-focused UI layout container */}
        <div className="flex-1 overflow-y-auto">
          {children}
        </div>
      </div>
    </div>
  )
}
