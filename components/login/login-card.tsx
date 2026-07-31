'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Eye, EyeOff, Lock, Mail, AlertCircle, CheckCircle2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { GoogleIcon, GithubIcon } from '@/components/login/social-icons'
import { signInWithGoogle, signInWithGithub, signInWithEmail, signUpWithEmail } from '@/lib/auth/actions'

export function LoginCard({ githubEnabled }: { githubEnabled: boolean }) {
  const router = useRouter()
  const [showPassword, setShowPassword] = useState(false)
  const [isPending, startTransition] = useTransition()
  
  const [mode, setMode] = useState<'signin' | 'signup'>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg(null)
    setSuccessMsg(null)

    if (!email.trim() || !password) {
      setErrorMsg("Please fill out all required fields.")
      return
    }

    if (mode === 'signup') {
      if (password.length < 6) {
        setErrorMsg("Password must be at least 6 characters long.")
        return
      }
      if (password !== confirmPassword) {
        setErrorMsg("Passwords do not match.")
        return
      }

      startTransition(async () => {
        try {
          const res = await signUpWithEmail(email.trim(), password)
          if (res.success) {
            setSuccessMsg("Account created successfully! Redirecting you...")
            setTimeout(() => {
              router.push('/workspace')
            }, 1500)
          } else {
            setErrorMsg(res.error || "Failed to create account.")
          }
        } catch (err: any) {
          setErrorMsg(err.message || "An unexpected error occurred.")
        }
      })
    } else {
      startTransition(async () => {
        try {
          const res = await signInWithEmail(email.trim(), password)
          if (res.success) {
            setSuccessMsg("Signed in successfully! Redirecting you...")
            setTimeout(() => {
              router.push('/workspace')
            }, 1000)
          } else {
            setErrorMsg(res.error || "Invalid email or password.")
          }
        } catch (err: any) {
          setErrorMsg(err.message || "An unexpected error occurred.")
        }
      })
    }
  }

  return (
    <section className="relative flex flex-1 items-center justify-center px-5 py-10 sm:px-8 lg:w-[60%] lg:py-14">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-white/[0.03] p-6 shadow-2xl shadow-black/40 backdrop-blur-sm sm:p-8">
        <header className="text-center">
          <h2 className="text-2xl font-bold tracking-tight text-white font-sans">
            {mode === 'signin' ? 'Welcome back' : 'Create an account'}
          </h2>
          <p className="mt-2 text-sm text-slate-400 font-sans">
            {mode === 'signin' 
              ? 'Sign in to continue to FlowPilot AI' 
              : 'Sign up to get started with FlowPilot AI'
            }
          </p>
        </header>

        {/* Feedback Messages */}
        {errorMsg && (
          <div className="mt-6 rounded-xl border border-destructive/20 bg-destructive/10 p-3.5 flex items-start gap-2.5 text-xs text-destructive font-semibold font-sans">
            <AlertCircle className="size-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="mt-6 rounded-xl border border-success/20 bg-success/10 p-3.5 flex items-start gap-2.5 text-xs text-success font-semibold font-sans">
            <CheckCircle2 className="size-4 shrink-0 mt-0.5" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Social auth */}
        <div className="mt-6 flex flex-col gap-3">
          <Button
            type="button"
            size="lg"
            disabled={isPending}
            onClick={() => {
              startTransition(async () => {
                await signInWithGoogle()
              })
            }}
            className="h-12 w-full bg-white text-base font-medium text-[#0b1120] shadow-sm transition-colors hover:bg-white/90 font-sans"
          >
            <GoogleIcon className="size-5" />
            {isPending ? 'Connecting...' : 'Continue with Google'}
          </Button>

          {githubEnabled ? (
            <Button
              type="button"
              size="lg"
              variant="outline"
              disabled={isPending}
              onClick={() => {
                startTransition(async () => {
                  await signInWithGithub()
                })
              }}
              className="h-12 w-full border-white/10 bg-white/[0.02] text-base font-medium text-white hover:bg-white/10 transition-colors font-sans"
            >
              <GithubIcon className="size-5" />
              Continue with GitHub
            </Button>
          ) : (
            <Button
              type="button"
              size="lg"
              variant="outline"
              disabled
              className="h-12 w-full cursor-not-allowed border-white/10 bg-white/[0.02] text-base font-medium text-slate-500 font-sans hover:bg-white/[0.02] relative"
              title="GitHub OAuth is not configured on the server."
            >
              <GithubIcon className="size-5 text-slate-600" />
              Continue with GitHub
              <span className="ml-2 rounded-full border border-white/5 bg-white/5 px-2 py-0.5 text-[9px] font-medium text-slate-500">
                Disabled
              </span>
            </Button>
          )}
        </div>

        {/* Divider */}
        <div className="my-6 flex items-center gap-4">
          <span className="h-px flex-1 bg-white/10" />
          <span className="text-xs font-medium uppercase tracking-wider text-slate-500 font-sans">
            or
          </span>
          <span className="h-px flex-1 bg-white/10" />
        </div>

        {/* Form */}
        <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
          <div className="flex flex-col gap-2">
            <label
              htmlFor="email"
              className="text-sm font-medium text-slate-300 font-sans"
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
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                required
                className="h-12 w-full rounded-xl border border-white/10 bg-white/[0.03] pl-10 pr-4 text-sm text-white placeholder:text-slate-500 outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/30 font-sans"
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <label
                htmlFor="password"
                className="text-sm font-medium text-slate-300 font-sans"
              >
                Password
              </label>
              {mode === 'signin' && (
                <Link
                  href="#"
                  className="text-sm font-medium text-primary transition-colors hover:text-primary/80 font-sans"
                >
                  Forgot password?
                </Link>
              )}
            </div>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-500" />
              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
                className="h-12 w-full rounded-xl border border-white/10 bg-white/[0.03] pl-10 pr-11 text-sm text-white placeholder:text-slate-500 outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/30 font-sans"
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

          {/* Confirm Password input field for sign up */}
          {mode === 'signup' && (
            <div className="flex flex-col gap-2 animate-fade-in">
              <label
                htmlFor="confirmPassword"
                className="text-sm font-medium text-slate-300 font-sans"
              >
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-500" />
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm your password"
                  required
                  className="h-12 w-full rounded-xl border border-white/10 bg-white/[0.03] pl-10 pr-11 text-sm text-white placeholder:text-slate-500 outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/30 font-sans"
                />
              </div>
            </div>
          )}

          <Button
            type="submit"
            size="lg"
            disabled={isPending}
            className="mt-1 h-12 w-full bg-primary text-base font-medium text-primary-foreground shadow-sm transition-all hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/20 font-sans"
          >
            {isPending 
              ? 'Loading...' 
              : mode === 'signin' 
                ? 'Sign in' 
                : 'Sign up'
            }
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-400 font-sans">
          {mode === 'signin' ? "Don't have an account? " : "Already have an account? "}
          <button
            type="button"
            onClick={() => {
              setMode(mode === 'signin' ? 'signup' : 'signin')
              setErrorMsg(null)
              setSuccessMsg(null)
            }}
            className="font-semibold text-primary transition-colors hover:text-primary/80 outline-none"
          >
            {mode === 'signin' ? 'Create account' : 'Sign in'}
          </button>
        </p>

        <p className="mt-4 text-center text-xs leading-relaxed text-slate-500 font-sans">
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
