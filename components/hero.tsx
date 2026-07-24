import Link from 'next/link'
import { ArrowRight, Play, Check, ShieldCheck, Sparkles, Zap } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { DashboardPreview } from '@/components/dashboard-preview'

const badges = [
  { label: 'No Code', icon: Check },
  { label: 'AI Powered', icon: Sparkles },
  { label: 'Secure', icon: ShieldCheck },
  { label: 'Free to Start', icon: Zap },
]

export function Hero() {
  return (
    <section className="relative overflow-hidden pt-28 pb-16 sm:pt-32 lg:pt-40 lg:pb-24">
      {/* Ambient background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
      >
        <div className="absolute left-1/2 top-0 h-[520px] w-[820px] -translate-x-1/2 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute right-[8%] top-24 h-[320px] w-[320px] rounded-full bg-accent/10 blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,var(--color-border)_1px,transparent_0)] [background-size:32px_32px] opacity-40 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]" />
      </div>

      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-5 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:gap-10 lg:px-8">
        <div className="reveal in-view flex flex-col items-start">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground shadow-sm">
            <span className="flex size-1.5 rounded-full bg-success" />
            Now in public beta — build your first workflow free
          </span>

          <h1 className="mt-6 text-pretty text-4xl font-bold leading-[1.05] tracking-tight text-foreground sm:text-5xl lg:text-6xl">
            Build AI-Powered Workflows Using{' '}
            <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              Natural Language
            </span>
          </h1>

          <p className="mt-6 max-w-xl text-pretty text-lg leading-relaxed text-muted-foreground">
            Describe your workflow in plain English. FlowPilot AI automatically
            generates, executes, and manages intelligent workflows — without
            writing a single line of code.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button
              render={<Link href="/login" />}
              nativeButton={false}
              size="lg"
              className="group h-12 px-6 text-base shadow-sm"
            >
              Get Started Free
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="h-12 bg-card px-6 text-base"
            >
              <Play className="size-4" />
              Watch Demo
            </Button>
          </div>

          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-3">
            {badges.map(({ label, icon: Icon }) => (
              <li
                key={label}
                className="flex items-center gap-2 text-sm font-medium text-muted-foreground"
              >
                <span className="flex size-5 items-center justify-center rounded-full bg-success/10 text-success">
                  <Icon className="size-3" />
                </span>
                {label}
              </li>
            ))}
          </ul>
        </div>

        <div className="reveal in-view animate-float lg:justify-self-end">
          <DashboardPreview />
        </div>
      </div>
    </section>
  )
}
