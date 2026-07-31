import type { Metadata } from 'next'
import { LoginBrandPanel } from '@/components/login/login-brand-panel'
import { LoginCard } from '@/components/login/login-card'

export const metadata: Metadata = {
  title: 'Sign In — FlowPilot AI',
  description:
    'Sign in to FlowPilot AI, your AI Copilot for intelligent workflow automation.',
}

export default function LoginPage() {
  const githubEnabled = !!(process.env.GITHUB_CLIENT_ID || process.env.NEXT_PUBLIC_GITHUB_CLIENT_ID);

  return (
    <main className="relative flex min-h-screen w-full flex-col bg-[#0b1120] text-white lg:flex-row">
      {/* Ambient background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -left-24 top-0 h-[520px] w-[520px] rounded-full bg-primary/20 blur-3xl" />
        <div className="absolute bottom-0 right-0 h-[420px] w-[420px] rounded-full bg-accent/15 blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.06)_1px,transparent_0)] [background-size:32px_32px] [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_75%)]" />
      </div>

      <LoginBrandPanel />
      <LoginCard githubEnabled={githubEnabled} />
    </main>
  )
}
