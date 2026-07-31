'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { Check, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'

const plans = [
  {
    name: 'Free',
    priceMonthly: 0,
    priceYearly: 0,
    desc: 'Perfect for exploring FlowPilot capabilities.',
    features: [
      'Limited workflow executions',
      'Limited AI generations',
      'Basic integrations',
      'Community support'
    ],
    cta: 'Get Started',
    popular: false
  },
  {
    name: 'Pro',
    priceMonthly: 29,
    priceYearly: 19,
    desc: 'Power up your productivity with full AI support.',
    features: [
      'Higher execution limits',
      'Unlimited AI workflow generation',
      'Gmail Integration',
      'Google Drive Integration',
      'Priority Support',
      'Workflow History',
      'Advanced Analytics'
    ],
    cta: 'Choose Pro',
    popular: true
  },
  {
    name: 'Team',
    priceMonthly: 79,
    priceYearly: 59,
    desc: 'Collaborate with your team to automate everything.',
    features: [
      'Everything in Pro',
      'Shared Workspaces',
      'Team Members',
      'Team Collaboration',
      'Audit Logs',
      'Role Management',
      'Priority Processing'
    ],
    cta: 'Invite Team',
    popular: false
  },
  {
    name: 'Enterprise',
    priceMonthly: 'Custom',
    priceYearly: 'Custom',
    desc: 'Tailored security, control, and dedicated support.',
    features: [
      'Unlimited Workflows',
      'Unlimited Executions',
      'Single Sign-On (SSO)',
      'Dedicated Support Coordinator',
      'Custom Integrations',
      'Service Level Agreement (SLA)',
      'Advanced Security Standards'
    ],
    cta: 'Contact Sales',
    popular: false
  }
]

export function Pricing() {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly')

  return (
    <section id="pricing" className="relative py-20 md:py-28 overflow-hidden bg-[#0b1120] text-white">
      {/* Background radial overlays */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute left-1/2 top-1/2 h-[600px] w-[900px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/5 blur-3xl opacity-50" />
      </div>

      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8 space-y-12">
        {/* Header */}
        <div className="text-center space-y-4 max-w-2xl mx-auto">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 border border-primary/25 px-3 py-1 text-xs font-semibold text-primary uppercase tracking-wide font-sans">
            Pricing Plans
          </span>
          <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl font-sans">
            Flexible Pricing for Any Scale
          </h2>
          <p className="text-sm text-slate-400 font-sans">
            From solo experimenters to scale enterprises, build intelligent automations without barriers.
          </p>

          {/* Toggle */}
          <div className="flex items-center justify-center gap-3 pt-4">
            <span className={`text-xs font-medium transition-colors font-sans ${billingCycle === 'monthly' ? 'text-white' : 'text-slate-500'}`}>
              Monthly billing
            </span>
            <button
              onClick={() => setBillingCycle(billingCycle === 'monthly' ? 'yearly' : 'monthly')}
              className="relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent bg-slate-800 transition-colors duration-200 focus:outline-none"
              role="switch"
              aria-checked={billingCycle === 'yearly'}
            >
              <span
                className={`pointer-events-none inline-block size-5 transform rounded-full bg-primary shadow ring-0 transition duration-200 ease-in-out ${
                  billingCycle === 'yearly' ? 'translate-x-5 bg-white' : 'translate-x-0'
                }`}
              />
            </button>
            <span className={`text-xs font-medium transition-colors font-sans ${billingCycle === 'yearly' ? 'text-white' : 'text-slate-500'} flex items-center gap-1.5`}>
              Yearly billing
              <span className="rounded-full bg-success/15 border border-success/30 px-1.5 py-0.5 text-[9px] font-bold text-success uppercase">
                Save 30%
              </span>
            </span>
          </div>
        </div>

        {/* Pricing Cards Grid */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 items-stretch pt-4">
          {plans.map((plan) => {
            const isCustom = typeof plan.priceMonthly === 'string'
            const price = billingCycle === 'monthly' ? plan.priceMonthly : plan.priceYearly

            return (
              <div
                key={plan.name}
                className={`relative flex flex-col rounded-3xl border bg-white/[0.02] p-6 shadow-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl ${
                  plan.popular
                    ? 'border-primary shadow-primary/5 bg-primary/[0.01]'
                    : 'border-white/10'
                }`}
              >
                {plan.popular && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 inline-flex items-center gap-1 rounded-full bg-primary px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary-foreground shadow font-sans">
                    <Sparkles className="size-3" />
                    Most Popular
                  </span>
                )}

                <div className="space-y-1.5">
                  <h3 className="text-lg font-bold text-white font-sans">{plan.name}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed min-h-[32px] font-sans">
                    {plan.desc}
                  </p>
                </div>

                <div className="my-5 flex items-baseline gap-1 border-b border-white/10 pb-5">
                  {isCustom ? (
                    <span className="text-3xl font-extrabold tracking-tight text-white font-sans">
                      {price}
                    </span>
                  ) : (
                    <>
                      <span className="text-sm font-semibold text-slate-400 font-sans">$</span>
                      <span className="text-4xl font-extrabold tracking-tight text-white font-sans">
                        {price}
                      </span>
                      <span className="text-xs font-medium text-slate-500 font-sans">
                        /month
                      </span>
                    </>
                  )}
                </div>

                <ul className="flex-1 space-y-3 mb-6 text-xs text-slate-400 font-sans">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5">
                      <Check className="size-4 shrink-0 text-primary mt-0.5" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>

                <Button
                  render={<Link href="/login" />}
                  nativeButton={false}
                  className={`w-full h-11 text-xs font-semibold justify-center font-sans ${
                    plan.popular
                      ? 'bg-primary text-primary-foreground hover:bg-primary/90 hover:scale-[1.01]'
                      : 'bg-white/5 border border-white/10 hover:bg-white/10 text-slate-200 hover:scale-[1.01]'
                  } transition-all duration-200`}
                >
                  {plan.cta}
                </Button>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
