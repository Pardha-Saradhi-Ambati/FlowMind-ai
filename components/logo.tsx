import { cn } from '@/lib/utils'

export function Logo({
  className,
  showWordmark = true,
}: {
  className?: string
  showWordmark?: boolean
}) {
  return (
    <span className={cn('flex items-center gap-2.5', className)}>
      <span
        aria-hidden="true"
        className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm"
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
      {showWordmark && (
        <span className="text-lg font-semibold tracking-tight text-foreground">
          FlowPilot AI
        </span>
      )}
    </span>
  )
}
