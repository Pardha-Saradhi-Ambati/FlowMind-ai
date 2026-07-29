'use client'

import { useTransition } from 'react'
import { DashboardLayout } from '@/components/dashboard-layout'
import { Button } from '@/components/ui/button'
import { signOut } from '@/lib/auth/actions'
import { LogOut, User, Mail, Shield } from 'lucide-react'

export default function SettingsClient({ user }: { user: any }) {
  const [isPending, startSignOutTransition] = useTransition()

  const fullName = user?.user_metadata?.full_name || 'User'
  const email = user?.email || ''
  const avatarUrl = user?.user_metadata?.avatar_url
  const initial = email ? email.charAt(0).toUpperCase() : 'U'

  // Connected provider is google since it's the primary oauth provider
  const provider = user?.app_metadata?.provider || 'google'

  return (
    <DashboardLayout user={user}>
      <main className="mx-auto max-w-4xl px-5 py-10 md:py-16 space-y-8 animate-fade-in">
        <div className="flex flex-col gap-1.5 border-b border-border/80 pb-4">
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            Settings
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage your account settings and authentication preferences.
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card/25 shadow-sm overflow-hidden">
          {/* Cover background decoration */}
          <div className="h-32 bg-gradient-to-r from-primary/10 via-accent/5 to-transparent border-b border-border/40 relative">
            <div className="absolute -bottom-10 left-8">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={fullName}
                  className="size-20 rounded-2xl border-2 border-border object-cover bg-background shadow-md transition-transform duration-300 hover:scale-105"
                />
              ) : (
                <div className="flex size-20 items-center justify-center rounded-2xl border-2 border-border bg-primary text-primary-foreground font-bold text-2xl shadow-md transition-transform duration-300 hover:scale-105">
                  {initial}
                </div>
              )}
            </div>
          </div>

          <div className="px-8 pt-16 pb-8 space-y-6">
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-1">
                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground/60 flex items-center gap-1.5">
                  <User className="size-3.5" />
                  Full Name
                </label>
                <div className="rounded-xl border border-border bg-muted/20 px-4 py-3 text-sm font-semibold text-foreground">
                  {fullName}
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground/60 flex items-center gap-1.5">
                  <Mail className="size-3.5" />
                  Email Address
                </label>
                <div className="rounded-xl border border-border bg-muted/20 px-4 py-3 text-sm font-semibold text-foreground truncate">
                  {email}
                </div>
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2 pt-2">
              <div className="space-y-1">
                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground/60 flex items-center gap-1.5">
                  <Shield className="size-3.5" />
                  Connected Provider
                </label>
                <div className="flex items-center gap-2 rounded-xl border border-border bg-muted/20 px-4 py-2.5 text-sm font-semibold text-foreground">
                  <svg className="size-4" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    />
                  </svg>
                  <span className="capitalize">{provider}</span>
                </div>
              </div>
            </div>

            <div className="border-t border-border/60 pt-6 flex justify-end">
              <Button
                variant="outline"
                disabled={isPending}
                onClick={() => {
                  startSignOutTransition(async () => {
                    await signOut()
                  })
                }}
                className="w-full sm:w-auto justify-center gap-2 border-destructive/20 hover:bg-destructive/10 hover:text-destructive text-foreground transition-all duration-200 hover:scale-[1.01] active:scale-98"
              >
                <LogOut className="size-4" />
                {isPending ? 'Signing out...' : 'Sign Out'}
              </Button>
            </div>
          </div>
        </div>
      </main>
    </DashboardLayout>
  )
}
