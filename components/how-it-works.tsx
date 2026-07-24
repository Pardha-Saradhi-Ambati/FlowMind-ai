import { MessageSquareText, Wand2, PlayCircle, LineChart, ArrowRight } from 'lucide-react'
import { Reveal } from '@/components/reveal'

const steps = [
  {
    icon: MessageSquareText,
    title: 'Describe',
    description: 'Tell the AI what you want in plain English.',
  },
  {
    icon: Wand2,
    title: 'Generate',
    description: 'AI builds the complete workflow for you.',
  },
  {
    icon: PlayCircle,
    title: 'Execute',
    description: 'Run it automatically, every single time.',
  },
  {
    icon: LineChart,
    title: 'Monitor',
    description: 'See analytics and optimize continuously.',
  },
]

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="scroll-mt-20 border-y border-border bg-muted/40 py-20 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <span className="text-sm font-semibold text-primary">How it works</span>
          <h2 className="mt-3 text-balance text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            From idea to automation in four steps
          </h2>
        </Reveal>

        <div className="relative mt-16">
          <div
            aria-hidden="true"
            className="absolute left-0 right-0 top-7 hidden h-px bg-gradient-to-r from-transparent via-border to-transparent lg:block"
          />
          <ol className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
            {steps.map((step, i) => (
              <Reveal as="li" key={step.title} delay={i * 100} className="relative">
                <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
                  <div className="relative flex size-14 items-center justify-center rounded-2xl border border-border bg-card shadow-sm">
                    <step.icon className="size-6 text-primary" />
                    <span className="absolute -right-2 -top-2 flex size-6 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                      {i + 1}
                    </span>
                  </div>
                  <h3 className="mt-5 text-lg font-semibold text-foreground">
                    {step.title}
                  </h3>
                  <p className="mt-2 max-w-[15rem] text-sm leading-relaxed text-muted-foreground">
                    {step.description}
                  </p>
                </div>
                {i < steps.length - 1 && (
                  <ArrowRight
                    aria-hidden="true"
                    className="mx-auto mt-6 size-5 rotate-90 text-muted-foreground/40 lg:hidden"
                  />
                )}
              </Reveal>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
