'use client'

import { useState, useTransition } from 'react'
import Link from 'next/link'
import { Eye, EyeOff, Lock, Mail } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { GoogleIcon, GithubIcon } from '@/components/login/social-icons'
import { signInWithGoogle } from '@/lib/auth/actions'

export function LoginCard() {
  const [showPassword, setShowPassword] = useState(false)
  const [isPending, startTransition] = useTransition()

  return (
    <section className="relative flex flex-1 items-center justify-center px-5 py-10 sm:px-8 lg:w-[60%] lg:py-14">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-white/[0.03] p-6 shadow-2xl shadow-black/40 backdrop-blur-sm sm:p-8">
        <header className="text-center">
          <h2 className="text-2xl font-bold tracking-tight text-white">
            Welcome back
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            Sign in to continue to FlowPilot AI
          </p>
        </header>

        {/* Social auth */}
        <div className="mt-8 flex flex-col gap-3">
          <Button
            type="button"
            size="lg"
            disabled={isPending}
            onClick={() => {
              startTransition(async () => {
                await signInWithGoogle()
              })
            }}
            className="h-12 w-full bg-white text-base font-medium text-[#0b1120] shadow-sm transition-colors hover:bg-white/90"
          >
            <GoogleIcon className="size-5" />
            {isPending ? 'Connecting...' : 'Continue with Google'}
          </Button>

          <Button
            type="button"
            size="lg"
            variant="outline"
            disabled
            className="h-12 w-full cursor-not-allowed border-white/10 bg-white/[0.02] text-base font-medium text-slate-400 hover:bg-white/[0.02]"
          >
            <GithubIcon className="size-5" />
            Continue with GitHub
            <span className="ml-1 rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[11px] font-medium text-slate-400">
              Coming soon
            </span>
          </Button>
        </div>

        {/* Divider */}
        <div className="my-6 flex items-center gap-4">
          <span className="h-px flex-1 bg-white/10" />
          <span className="text-xs font-medium uppercase tracking-wider text-slate-500">
            or
          </span>
          <span className="h-px flex-1 bg-white/10" />
        </div>

        {/* Form */}
        <form className="flex flex-col gap-5" onSubmit={(e) => e.preventDefault()}>
          <div className="flex flex-col gap-2">
            <label
              htmlFor="email"
              className="text-sm font-medium text-slate-300"
            >
              Email
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-500" />
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@company.com"
                className="h-12 w-full rounded-xl border border-white/10 bg-white/[0.03] pl-10 pr-4 text-sm text-white placeholder:text-slate-500 outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/30"
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <label
                htmlFor="password"
                className="text-sm font-medium text-slate-300"
              >
                Password
              </label>
              <Link
                href="#"
                className="text-sm font-medium text-primary transition-colors hover:text-primary/80"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-500" />
              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Enter your password"
                className="h-12 w-full rounded-xl border border-white/10 bg-white/[0.03] pl-10 pr-11 text-sm text-white placeholder:text-slate-500 outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/30"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-md text-slate-500 transition-colors hover:text-slate-300"
              >
                {showPassword ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </button>
            </div>
          </div>

          <Button
            type="submit"
            size="lg"
            className="mt-1 h-12 w-full bg-primary text-base font-medium text-primary-foreground shadow-sm transition-all hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/20"
          >
            Sign in
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-400">
          {"Don't have an account? "}
          <Link
            href="#"
            className="font-semibold text-primary transition-colors hover:text-primary/80"
          >
            Create account
          </Link>
        </p>

        <p className="mt-4 text-center text-xs leading-relaxed text-slate-500">
          By continuing you agree to the{' '}
          <Link href="#" className="underline underline-offset-2 hover:text-slate-400">
            Terms
          </Link>{' '}
          and{' '}
          <Link href="#" className="underline underline-offset-2 hover:text-slate-400">
            Privacy Policy
          </Link>
          .
        </p>
      </div>
    </section>
  )
}
