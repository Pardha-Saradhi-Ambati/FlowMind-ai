import { SiteHeader } from '@/components/site-header'
import { Hero } from '@/components/hero'
import { LogoCloud } from '@/components/logo-cloud'
import { Features } from '@/components/features'
import { HowItWorks } from '@/components/how-it-works'
import { Comparison } from '@/components/comparison'
import { Pricing } from '@/components/pricing'
import { Testimonials } from '@/components/testimonials'
import { CTA } from '@/components/cta'
import { SiteFooter } from '@/components/site-footer'

export default function Page() {
  return (
    <>
      <SiteHeader />
      <main>
        <Hero />
        <LogoCloud />
        <Features />
        <HowItWorks />
        <Comparison />
        <Pricing />
        <Testimonials />
        <CTA />
      </main>
      <SiteFooter />
    </>
  )
}
