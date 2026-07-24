import { ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Reveal } from '@/components/reveal'
import Link from 'next/link'

export function CTA() {
  return (
    <section className="py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl border border-border bg-foreground px-6 py-16 text-center sm:px-12 sm:py-20">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
            >
              <div className="absolute left-1/4 top-0 h-72 w-72 -translate-x-1/2 rounded-full bg-primary/30 blur-3xl" />
              <div className="absolute right-1/4 bottom-0 h-72 w-72 translate-x-1/2 rounded-full bg-accent/25 blur-3xl" />
            </div>
            <div className="relative">
              <h2 className="mx-auto max-w-2xl text-balance text-3xl font-bold tracking-tight text-background sm:text-4xl lg:text-5xl">
                Ready to automate your work?
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-pretty text-lg leading-relaxed text-background/70">
                Join the next generation of AI-powered productivity. Build your
                first workflow in minutes — no credit card required.
              </p>
              <div className="mt-8 flex justify-center">
                <Button
                  render={<Link href="/login" />}
                  nativeButton={false}
                  size="lg"
                  className="group h-12 bg-background px-7 text-base text-foreground shadow-sm hover:bg-background/90"
                >
                  Get Started for Free
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                </Button>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
