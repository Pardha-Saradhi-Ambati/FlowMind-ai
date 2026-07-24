import Image from 'next/image'
import { Star } from 'lucide-react'
import { Reveal } from '@/components/reveal'

const testimonials = [
  {
    quote:
      'FlowPilot AI replaced three separate tools for us. I describe what I need and it just works — our ops team ships automations in minutes.',
    name: 'Sarah Chen',
    role: 'Head of Operations, Northwind',
    avatar: '/avatars/avatar-1.png',
  },
  {
    quote:
      'The Copilot genuinely improves our workflows over time. It feels less like software and more like a teammate who never sleeps.',
    name: 'Marcus Reyes',
    role: 'VP Engineering, Aperture',
    avatar: '/avatars/avatar-2.png',
  },
  {
    quote:
      'We automated our entire document pipeline without a single engineer. The analytics give us confidence everything is running smoothly.',
    name: 'Elena Kowalski',
    role: 'Director of Product, Orbital',
    avatar: '/avatars/avatar-3.png',
  },
]

export function Testimonials() {
  return (
    <section
      id="testimonials"
      className="scroll-mt-20 border-y border-border bg-muted/40 py-20 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <span className="text-sm font-semibold text-primary">Testimonials</span>
          <h2 className="mt-3 text-balance text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Loved by fast-moving teams
          </h2>
        </Reveal>

        <div className="mt-14 grid grid-cols-1 gap-5 md:grid-cols-3">
          {testimonials.map((t, i) => (
            <Reveal key={t.name} delay={i * 100}>
              <figure className="flex h-full flex-col rounded-2xl border border-border bg-card p-6 shadow-sm">
                <div className="flex gap-0.5" aria-label="5 out of 5 stars">
                  {Array.from({ length: 5 }).map((_, s) => (
                    <Star
                      key={s}
                      className="size-4 fill-primary text-primary"
                      aria-hidden="true"
                    />
                  ))}
                </div>
                <blockquote className="mt-4 flex-1 text-pretty text-sm leading-relaxed text-foreground">
                  {`“${t.quote}”`}
                </blockquote>
                <figcaption className="mt-6 flex items-center gap-3">
                  <Image
                    src={t.avatar || '/placeholder.svg'}
                    alt={t.name}
                    width={44}
                    height={44}
                    className="size-11 rounded-full object-cover"
                  />
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      {t.name}
                    </p>
                    <p className="text-xs text-muted-foreground">{t.role}</p>
                  </div>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
