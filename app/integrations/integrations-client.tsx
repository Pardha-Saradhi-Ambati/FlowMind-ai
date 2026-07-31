'use client'

import { useState } from 'react'
import { DashboardLayout } from '@/components/dashboard-layout'
import { Button } from '@/components/ui/button'
import { Check, Plus } from 'lucide-react'

// Custom SVGs for premium look
const GoogleDriveIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" width="24" height="24" {...props}>
    <path fill="#0F9D58" d="M12 2L2 19.5h4L14 5.5z" />
    <path fill="#4285F4" d="M22 19.5L17 11h-9.5l2.5 4.5h7z" />
    <path fill="#FFBA00" d="M12.5 15.5l-4.5-8L3 15.5h9z" />
  </svg>
)

const GmailIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" width="24" height="24" {...props}>
    <path fill="#EA4335" d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2z" />
    <path fill="#EA4335" d="M22 6v8l-10-6L2 14V6l10 6z" />
  </svg>
)

const SlackIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" width="24" height="24" {...props}>
    <path fill="#E01E5A" d="M5.04 15.13a2.5 2.5 0 10-2.5 2.5h2.5v-2.5zM6.29 15.13a2.5 2.5 0 005 0v-5.04a2.5 2.5 0 00-5 0v5.04z" />
    <path fill="#36C5F0" d="M8.87 5.04a2.5 2.5 0 102.5-2.5v2.5H8.87zM8.87 6.29a2.5 2.5 0 000 5h5.04a2.5 2.5 0 000-5H8.87z" />
    <path fill="#2EB67D" d="M18.96 8.87a2.5 2.5 0 102.5-2.5h-2.5v2.5zM17.71 8.87a2.5 2.5 0 00-5 0v5.04a2.5 2.5 0 005 0V8.87z" />
    <path fill="#ECB22E" d="M15.13 18.96a2.5 2.5 0 10-2.5 2.5v-2.5h2.5zM15.13 17.71a2.5 2.5 0 000-5h-5.04a2.5 2.5 0 000 5h5.04z" />
  </svg>
)

const DiscordIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 127.14 96.36" width="24" height="24" {...props}>
    <path fill="#5865F2" d="M107.7,8.07A105.15,105.15,0,0,0,77.26,0a77.19,77.19,0,0,0-3.3,6.83A96.67,96.67,0,0,0,53.22,6.83,77.19,77.19,0,0,0,49.88,0,105.15,105.15,0,0,0,19.44,8.07C3.66,31.58-1.86,54.65,1,77.53A105.73,105.73,0,0,0,32,96.36a77.7,77.7,0,0,0,6.63-10.85,68.43,68.43,0,0,1-10.5-5c.88-.65,1.72-1.33,2.53-2a75.76,75.76,0,0,0,73,0c.81.71,1.65,1.39,2.53,2a68.86,68.86,0,0,1-10.5,5A78.29,78.29,0,0,0,95.14,85.51a77.7,77.7,0,0,0,6.63,10.85,105.73,105.73,0,0,0,31-18.83C129.87,50.78,123.63,28,107.7,8.07ZM42.45,65.69C36.18,65.69,31,60,31,53S36.18,40.36,42.45,40.36,53.83,46,53.83,53,48.72,65.69,42.45,65.69Zm42.24,0C78.41,65.69,73.24,60,73.24,53S78.41,40.36,84.69,40.36,96.07,46,96.07,53,91,65.69,84.69,65.69Z" />
  </svg>
)

const NotionIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" width="24" height="24" {...props}>
    <path fill="currentColor" d="M4.2 3h15.6c.7 0 1.2.5 1.2 1.2v15.6c0 .7-.5 1.2-1.2 1.2H4.2c-.7 0-1.2-.5-1.2-1.2V4.2C3 3.5 3.5 3 4.2 3zm.4 2.8v12.7c0 .2.1.3.3.3h1c.2 0 .3-.1.3-.3V8.5l7.9 10.3c.1.1.2.2.3.2h1.3c.2 0 .3-.1.3-.3V6.2c0-.2-.1-.3-.3-.3h-1c-.2 0-.3.1-.3.3v7.3L6.3 5.9c-.1-.1-.2-.2-.3-.2H4.9c-.2 0-.3.1-.3.3z" />
  </svg>
)

interface Integration {
  id: string
  name: string
  description: string
  icon: React.ComponentType<any>
  connected: boolean
  connectedAt?: string | null
  comingSoon?: boolean
}

export default function IntegrationsClient({
  user,
  initialDriveIntegration,
  initialGmailIntegration,
}: {
  user: any
  initialDriveIntegration: any
  initialGmailIntegration: any
}) {
  const [integrations, setIntegrations] = useState<Integration[]>([
    {
      id: 'google-drive',
      name: 'Google Drive',
      description: 'Store generated PDFs, backup files, and read document contents directly.',
      icon: GoogleDriveIcon,
      connected: initialDriveIntegration ? initialDriveIntegration.connected : false,
      connectedAt: initialDriveIntegration && initialDriveIntegration.connected ? initialDriveIntegration.updated_at : null,
    },
    {
      id: 'gmail',
      name: 'Gmail',
      description: 'Monitor incoming emails, parse attachments, and send automated email notifications.',
      icon: GmailIcon,
      connected: initialGmailIntegration ? initialGmailIntegration.connected : false,
      connectedAt: initialGmailIntegration && initialGmailIntegration.connected ? initialGmailIntegration.updated_at : null,
    },
    {
      id: 'slack',
      name: 'Slack',
      description: 'Post messages to channels, trigger actions from user commands, and send team alerts.',
      icon: SlackIcon,
      connected: false,
    },
    {
      id: 'discord',
      name: 'Discord',
      description: 'Interact with community channels, broadcast notifications, and configure chat hooks.',
      icon: DiscordIcon,
      connected: false,
    },
    {
      id: 'notion',
      name: 'Notion',
      description: 'Sync database records, append page blocks, and retrieve structured meeting notes.',
      icon: NotionIcon,
      connected: false,
      comingSoon: true,
    },
  ])

  const handleToggleConnection = async (id: string) => {
    if (id === 'google-drive') {
      const drive = integrations.find((i) => i.id === 'google-drive')
      if (drive && drive.connected) {
        // Disconnect integration via API POST
        try {
          const res = await fetch('/api/integrations/google/disconnect', {
            method: 'POST',
          })
          if (res.ok) {
            setIntegrations((prev) =>
              prev.map((item) =>
                item.id === 'google-drive'
                  ? { ...item, connected: false, connectedAt: null }
                  : item
              )
            )
          } else {
            console.error('Failed to disconnect Google Drive.')
          }
        } catch (err) {
          console.error('Network error during Google Drive disconnection:', err)
        }
      } else {
        // Start Google OAuth flow via authorize endpoint redirect
        window.location.href = '/api/integrations/google/authorize'
      }
    } else if (id === 'gmail') {
      const gmail = integrations.find((i) => i.id === 'gmail')
      if (gmail && gmail.connected) {
        // Disconnect integration via API POST
        try {
          const res = await fetch('/api/integrations/gmail/disconnect', {
            method: 'POST',
          })
          if (res.ok) {
            setIntegrations((prev) =>
              prev.map((item) =>
                item.id === 'gmail'
                  ? { ...item, connected: false, connectedAt: null }
                  : item
              )
            )
          } else {
            console.error('Failed to disconnect Gmail.')
          }
        } catch (err) {
          console.error('Network error during Gmail disconnection:', err)
        }
      } else {
        // Start Google OAuth flow via authorize endpoint redirect
        window.location.href = '/api/integrations/gmail/authorize'
      }
    } else {
      // Mock toggle connection state for other integrations
      setIntegrations((prev) =>
        prev.map((integration) =>
          integration.id === id
            ? {
                ...integration,
                connected: !integration.connected,
                connectedAt: !integration.connected ? new Date().toISOString() : null,
              }
            : integration
        )
      )
    }
  }

  return (
    <DashboardLayout user={user}>
      <main className="mx-auto max-w-4xl px-5 py-10 md:py-16 space-y-8 animate-fade-in">
        <div className="flex flex-col gap-1.5 border-b border-border/80 pb-4">
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            Integrations
          </h1>
          <p className="text-sm text-muted-foreground">
            Connect FlowPilot AI with your daily tools to execute end-to-end automation pipelines.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          {integrations.map((integration) => {
            const Icon = integration.icon
            return (
              <div
                key={integration.id}
                className="group relative flex flex-col justify-between rounded-2xl border border-border bg-card/25 p-6 shadow-sm transition-all duration-300 hover:scale-[1.01] hover:bg-card/40 hover:shadow-md"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between">
                    <div className="flex size-12 items-center justify-center rounded-2xl bg-muted/60 text-foreground group-hover:scale-105 transition-transform duration-300">
                      <Icon className="size-6 text-foreground" />
                    </div>
                    {integration.comingSoon ? (
                      <span className="rounded-full bg-primary/10 border border-primary/20 px-2.5 py-0.5 text-[10px] font-bold text-primary uppercase tracking-wider">
                        Coming Soon
                      </span>
                    ) : (
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold border transition-all ${
                          integration.connected
                            ? 'bg-success/10 text-success border-success/20'
                            : 'bg-muted text-muted-foreground border-border'
                        }`}
                      >
                        <span
                          className={`size-1.5 rounded-full ${
                            integration.connected ? 'bg-success animate-pulse' : 'bg-muted-foreground'
                          }`}
                        />
                        {integration.connected ? 'Connected' : 'Not Connected'}
                      </span>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <h3 className="text-base font-bold text-foreground">{integration.name}</h3>
                    <p className="text-xs text-muted-foreground leading-relaxed">{integration.description}</p>
                    {integration.connected && integration.connectedAt && (
                      <p className="text-[10px] text-success/80 font-semibold mt-1">
                        Connected on: {new Date(integration.connectedAt).toLocaleDateString("en-US")}
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-6 pt-2">
                  <Button
                    type="button"
                    variant={integration.connected ? 'outline' : 'default'}
                    disabled={integration.comingSoon}
                    onClick={() => handleToggleConnection(integration.id)}
                    className={`w-full justify-center gap-1.5 transition-all duration-200 hover:scale-[1.01] active:scale-98 ${
                      integration.connected
                        ? 'border-border/80 hover:bg-muted/80 text-foreground'
                        : 'bg-primary text-primary-foreground hover:bg-primary/90'
                    } ${integration.comingSoon ? 'cursor-not-allowed opacity-50' : ''}`}
                  >
                    {integration.connected ? (
                      <>
                        <Check className="size-4" />
                        Disconnect
                      </>
                    ) : (
                      <>
                        <Plus className="size-4" />
                        Connect
                      </>
                    )}
                  </Button>
                </div>
              </div>
            )
          })}
        </div>
      </main>
    </DashboardLayout>
  )
}
