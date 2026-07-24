import { X, Check } from 'lucide-react'
import { Reveal } from '@/components/reveal'
import { Logo } from '@/components/logo'

const traditional = [
  'Manual workflow creation',
  'Complex, technical setup',
  'Dozens of clicks per task',
  'Difficult ongoing maintenance',
]

const flowpilot = [
  'Natural language input',
  'AI-generated workflows',
  'One-click automation',
  'Continuous optimization',
]

export function Comparison() {
  return (
    <section id="why" className="scroll-mt-20 py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <span className="text-sm font-semibold text-primary">Why FlowPilot AI</span>
          <h2 className="mt-3 text-balance text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            A smarter way to automate
          </h2>
          <p className="mt-4 text-pretty text-lg leading-relaxed text-muted-foreground">
            Leave manual, click-heavy builders behind and let AI do the heavy
            lifting.
          </p>
        </Reveal>

        <div className="mt-14 grid grid-cols-1 gap-5 lg:grid-cols-2">
          <Reveal>
            <div className="h-full rounded-2xl border border-border bg-card p-8">
              <h3 className="text-lg font-semibold text-muted-foreground">
                Traditional Automation
              </h3>
              <ul className="mt-6 space-y-4">
                {traditional.map((item) => (
                  <li key={item} className="flex items-center gap-3">
                    <span className="flex size-6 items-center justify-center rounded-full bg-secondary text-muted-foreground">
                      <X className="size-3.5" />
                    </span>
                    <span className="text-sm text-muted-foreground">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>

          <Reveal delay={100}>
            <div className="relative h-full overflow-hidden rounded-2xl border border-primary/30 bg-card p-8 shadow-[0_24px_70px_-30px_rgba(37,99,235,0.45)]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-16 -top-16 size-48 rounded-full bg-primary/10 blur-2xl"
              />
              <div className="flex items-center gap-2">
                <Logo showWordmark={false} />
                <h3 className="text-lg font-semibold text-foreground">
                  FlowPilot AI
                </h3>
              </div>
              <ul className="mt-6 space-y-4">
                {flowpilot.map((item) => (
                  <li key={item} className="flex items-center gap-3">
                    <span className="flex size-6 items-center justify-center rounded-full bg-success/15 text-success">
                      <Check className="size-3.5" />
                    </span>
                    <span className="text-sm font-medium text-foreground">
                      {item}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
