import Link from 'next/link'
import { Workflow, ShieldCheck, Building2 } from 'lucide-react'

const highlights = [
  {
    icon: Workflow,
    title: 'AI Workflow Builder',
    description: 'Turn plain-English prompts into running automations.',
  },
  {
    icon: ShieldCheck,
    title: 'Secure Authentication',
    description: 'Enterprise-grade security for every account.',
  },
  {
    icon: Building2,
    title: 'Enterprise Ready',
    description: 'Scales with your team, from startup to Fortune 500.',
  },
]

export function LoginBrandPanel() {
  return (
    <section className="relative flex flex-col justify-between px-6 py-10 sm:px-10 lg:w-[40%] lg:px-12 lg:py-14">
      <Link
        href="/"
        className="group inline-flex w-fit items-center gap-2.5 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <span
          aria-hidden="true"
          className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm transition-transform group-hover:scale-105"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M3.4 10.8 19.5 4.3c.8-.3 1.6.5 1.3 1.3l-6.5 16.1c-.3.8-1.5.8-1.8-.1l-2.4-6.6a1 1 0 0 0-.6-.6l-6.6-2.4c-.9-.3-.9-1.5-.1-1.8Z"
              fill="currentColor"
              strokeLinejoin="round"
            />
          </svg>
        </span>
        <span className="text-lg font-semibold tracking-tight text-white">
          FlowPilot AI
        </span>
      </Link>

      <div className="mt-12 max-w-md lg:mt-0">
        <h1 className="text-balance text-3xl font-bold leading-[1.1] tracking-tight text-white sm:text-4xl">
          Your AI Copilot for Intelligent Workflow Automation.
        </h1>
        <p className="mt-4 text-pretty leading-relaxed text-slate-400">
          Describe what you want to automate in natural language, and FlowPilot
          AI builds, executes, and manages the workflow for you — no code
          required.
        </p>

        <ul className="mt-10 flex flex-col gap-5">
          {highlights.map(({ icon: Icon, title, description }) => (
            <li key={title} className="flex items-start gap-4">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-primary">
                <Icon className="size-5" />
              </span>
              <div>
                <p className="text-sm font-semibold text-white">{title}</p>
                <p className="text-sm leading-relaxed text-slate-400">
                  {description}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <p className="mt-12 hidden text-sm text-slate-500 lg:block">
        {'\u00A9'} {new Date().getFullYear()} FlowPilot AI. All rights reserved.
      </p>
    </section>
  )
}
