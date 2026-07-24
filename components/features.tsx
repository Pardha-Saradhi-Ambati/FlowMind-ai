import { MessagesSquare, Bot, BarChart3, ShieldCheck } from 'lucide-react'
import { Reveal } from '@/components/reveal'

const features = [
  {
    icon: MessagesSquare,
    title: 'AI Workflow Builder',
    description:
      'Create powerful workflows using simple conversations. Just describe the outcome and watch it come to life.',
  },
  {
    icon: Bot,
    title: 'AI Copilot',
    description:
      'Your intelligent assistant continuously monitors and improves your workflows so they get smarter over time.',
  },
  {
    icon: BarChart3,
    title: 'Execution Analytics',
    description:
      'Track every automation with detailed insights, run history, and real-time performance metrics.',
  },
  {
    icon: ShieldCheck,
    title: 'Enterprise Security',
    description:
      'Secure authentication, encrypted data, and scalable infrastructure trusted by modern teams.',
  },
]

export function Features() {
  return (
    <section id="features" className="scroll-mt-20 py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <span className="text-sm font-semibold text-primary">Features</span>
          <h2 className="mt-3 text-balance text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Everything you need to automate intelligently
          </h2>
          <p className="mt-4 text-pretty text-lg leading-relaxed text-muted-foreground">
            A complete platform designed around a conversational AI experience.
          </p>
        </Reveal>

        <div className="mt-14 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature, i) => (
            <Reveal key={feature.title} delay={i * 90}>
              <article className="group h-full rounded-2xl border border-border bg-card p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-[0_20px_50px_-24px_rgba(37,99,235,0.4)]">
                <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <feature.icon className="size-5" />
                </span>
                <h3 className="mt-5 text-lg font-semibold text-foreground">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {feature.description}
                </p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
