import { Reveal } from '@/components/reveal'
import {
  Box,
  Hexagon,
  Aperture,
  Command,
  Layers,
  Orbit,
} from 'lucide-react'

const companies = [
  { name: 'Northwind', icon: Box },
  { name: 'Hexa', icon: Hexagon },
  { name: 'Aperture', icon: Aperture },
  { name: 'Commandly', icon: Command },
  { name: 'Layerframe', icon: Layers },
  { name: 'Orbital', icon: Orbit },
]

export function LogoCloud() {
  return (
    <section className="border-y border-border bg-muted/40 py-14">
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <Reveal>
          <p className="text-center text-sm font-medium text-muted-foreground">
            Built for modern teams
          </p>
        </Reveal>
        <Reveal delay={80}>
          <ul className="mt-8 flex flex-wrap items-center justify-center gap-x-10 gap-y-6 sm:gap-x-14">
            {companies.map(({ name, icon: Icon }) => (
              <li
                key={name}
                className="flex items-center gap-2 text-muted-foreground/70 grayscale transition hover:text-foreground hover:grayscale-0"
              >
                <Icon className="size-6" aria-hidden="true" />
                <span className="text-lg font-semibold tracking-tight">
                  {name}
                </span>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  )
}
