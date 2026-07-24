import {
  FileText,
  ScanText,
  Bot,
  Save,
  BellRing,
  Check,
  Sparkles,
  ArrowDown,
} from 'lucide-react'

const nodes = [
  { label: 'Upload PDF', icon: FileText },
  { label: 'Extract Text', icon: ScanText },
  { label: 'AI Summary', icon: Bot },
  { label: 'Save Result', icon: Save },
  { label: 'Notify User', icon: BellRing },
]

export function DashboardPreview() {
  return (
    <div className="w-full max-w-md rounded-2xl border border-border bg-card shadow-[0_24px_80px_-24px_rgba(15,23,42,0.28)]">
      {/* Window chrome */}
      <div className="flex items-center gap-2 border-b border-border px-4 py-3">
        <span className="flex gap-1.5" aria-hidden="true">
          <span className="size-2.5 rounded-full bg-border" />
          <span className="size-2.5 rounded-full bg-border" />
          <span className="size-2.5 rounded-full bg-border" />
        </span>
        <div className="ml-2 flex items-center gap-1.5 rounded-md bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
          <Sparkles className="size-3 text-primary" />
          FlowPilot Copilot
        </div>
        <span className="ml-auto flex items-center gap-1 text-xs text-muted-foreground">
          <span className="size-1.5 rounded-full bg-success" />
          Live
        </span>
      </div>

      <div className="space-y-4 p-4">
        {/* Chat */}
        <div className="flex justify-end">
          <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-primary px-3.5 py-2.5 text-sm leading-relaxed text-primary-foreground">
            When I upload a PDF, summarize it and save the output.
          </div>
        </div>

        <div className="flex items-start gap-2.5">
          <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-accent/10 text-accent">
            <Bot className="size-4" />
          </span>
          <div className="rounded-2xl rounded-tl-sm border border-border bg-muted px-3.5 py-2.5">
            <p className="flex items-center gap-1.5 text-sm font-medium text-foreground">
              <Check className="size-4 text-success" />
              Workflow generated successfully
            </p>
          </div>
        </div>

        {/* Workflow nodes */}
        <div className="rounded-xl border border-border bg-muted/50 p-3">
          <div className="flex flex-col items-center gap-1.5">
            {nodes.map((node, i) => (
              <div key={node.label} className="flex w-full flex-col items-center">
                <div className="flex w-full items-center gap-2.5 rounded-lg border border-border bg-card px-3 py-2 shadow-sm">
                  <span className="flex size-6 items-center justify-center rounded-md bg-primary/10 text-primary">
                    <node.icon className="size-3.5" />
                  </span>
                  <span className="text-sm font-medium text-foreground">
                    {node.label}
                  </span>
                  <Check className="ml-auto size-3.5 text-success" />
                </div>
                {i < nodes.length - 1 && (
                  <ArrowDown
                    className="my-0.5 size-3 text-muted-foreground/50"
                    aria-hidden="true"
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-2">
          <Stat
            label="Status"
            value="Completed"
            valueClass="text-success"
            withDot
          />
          <Stat label="Exec. Time" value="2.3 sec" />
          <Stat label="Success Rate" value="99.8%" />
        </div>
      </div>
    </div>
  )
}

function Stat({
  label,
  value,
  valueClass = 'text-foreground',
  withDot = false,
}: {
  label: string
  value: string
  valueClass?: string
  withDot?: boolean
}) {
  return (
    <div className="rounded-lg border border-border bg-card px-3 py-2.5">
      <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </p>
      <p
        className={`mt-1 flex items-center gap-1 text-sm font-semibold ${valueClass}`}
      >
        {withDot && (
          <span className="size-1.5 rounded-full bg-success" aria-hidden="true" />
        )}
        {value}
      </p>
    </div>
  )
}
