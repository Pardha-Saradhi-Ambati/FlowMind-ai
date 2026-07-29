'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { DashboardLayout } from '@/components/dashboard-layout'
import { Activity, Terminal } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

interface Run {
  id: string
  workflowName: string
  status: string
  startedAt: string
  duration: string
  logs: string[]
}

export default function RunsClient({ user }: { user: any }) {
  const [runs, setRuns] = useState<Run[]>([])
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const [expandedRunId, setExpandedRunId] = useState<string | null>(null)

  useEffect(() => {
    async function fetchRuns() {
      setIsLoading(true)
      try {
        const supabase = createClient()
        // Try querying the 'workflow_runs' table with workflow join
        const { data, error } = await supabase
          .from('workflow_runs')
          .select(`
            id,
            status,
            started_at,
            duration_ms,
            logs,
            workflows (
              name
            )
          `)
          .order('created_at', { ascending: false })

        if (!error && data) {
          const mapped = data.map((item: any) => {
            const rawLogs = item.logs || [];
            const formattedLogs = Array.isArray(rawLogs)
              ? rawLogs.map((log: any) => {
                  if (typeof log === 'string') return log;
                  if (log && typeof log === 'object' && log.message) {
                    const time = log.timestamp 
                      ? new Date(log.timestamp).toLocaleTimeString("en-US", { hour12: false })
                      : new Date().toLocaleTimeString("en-US", { hour12: false });
                    return `${time} ${String(log.level || 'info').toUpperCase()}: ${log.message}`;
                  }
                  return String(log);
                })
              : [];

            return {
              id: item.id,
              workflowName: (Array.isArray(item.workflows) ? item.workflows[0] : item.workflows)?.name || 'Unnamed Workflow',
              status: item.status || 'Completed',
              startedAt: item.started_at || new Date().toISOString(),
              duration: item.duration_ms ? `${item.duration_ms}ms` : 'N/A',
              logs: formattedLogs
            };
          })
          setRuns(mapped)
        } else {
          // Fallback to older 'runs' table structure if vorhanden
          const { data: altData, error: altError } = await supabase
            .from('runs')
            .select('*')
            .order('created_at', { ascending: false })
          
          if (!altError && altData) {
            const mapped = altData.map((item: any) => ({
              id: item.id,
              workflowName: item.workflow_name || item.name || 'Unnamed Workflow',
              status: item.status || 'Completed',
              startedAt: item.created_at || item.started_at || new Date().toISOString(),
              duration: item.duration || 'N/A',
              logs: []
            }))
            setRuns(mapped)
          }
        }
      } catch (err) {
        console.warn('Unable to query workflow run history from Supabase:', err)
      } finally {
        setIsLoading(false)
      }
    }

    fetchRuns()
  }, [])

  const toggleExpandRun = (id: string) => {
    setExpandedRunId((prev) => (prev === id ? null : id))
  }

  return (
    <DashboardLayout user={user}>
      <main className="mx-auto max-w-4xl px-5 py-10 md:py-16 space-y-8 animate-fade-in">
        <div className="flex flex-col gap-1.5 border-b border-border/80 pb-4">
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            Runs History
          </h1>
          <p className="text-sm text-muted-foreground">
            Monitor and audit your workflow executions in real-time.
          </p>
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 text-center rounded-2xl border border-border bg-card/25 shadow-inner">
            <div className="size-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            <p className="text-sm text-muted-foreground mt-3">Loading runs history...</p>
          </div>
        ) : runs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center rounded-2xl border border-border bg-card/25 shadow-inner">
            <div className="flex size-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground mb-4">
              <Activity className="size-6 text-muted-foreground/60" />
            </div>
            <h3 className="text-lg font-bold text-foreground">No workflow runs yet</h3>
            <p className="text-sm text-muted-foreground max-w-md mt-2 px-6">
              Your workflows haven't run yet. Once configured and triggered, execution records will appear here.
            </p>
            <Link
              href="/workspace"
              className="mt-6 inline-flex h-10 items-center justify-center rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-sm transition-all duration-200 hover:scale-[1.01] hover:bg-primary/90"
            >
              Go to Workspace
            </Link>
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-border bg-card/25 shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm text-muted-foreground">
                <thead className="bg-muted/40 text-xs font-semibold uppercase tracking-wider text-muted-foreground/80 border-b border-border">
                  <tr>
                    <th scope="col" className="px-6 py-4">Workflow Name</th>
                    <th scope="col" className="px-6 py-4">Status</th>
                    <th scope="col" className="px-6 py-4">Started At</th>
                    <th scope="col" className="px-6 py-4">Duration</th>
                    <th scope="col" className="px-6 py-4">Execution Result</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {runs.map((run) => {
                    const isExpanded = expandedRunId === run.id
                    return (
                      <React.Fragment key={run.id}>
                        <tr
                          onClick={() => toggleExpandRun(run.id)}
                          className="hover:bg-muted/10 cursor-pointer transition-colors duration-200"
                        >
                          <td className="px-6 py-4 font-semibold text-foreground">{run.workflowName}</td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold border ${
                              run.status === 'Completed' || run.status === 'Success'
                                ? 'bg-success/10 text-success border-success/20'
                                : run.status === 'Failed'
                                  ? 'bg-destructive/10 text-destructive border-destructive/20'
                                  : 'bg-muted text-muted-foreground border-border'
                            }`}>
                              <span className={`size-1.5 rounded-full ${
                                run.status === 'Completed' || run.status === 'Success'
                                  ? 'bg-success'
                                  : run.status === 'Failed'
                                    ? 'bg-destructive'
                                    : 'bg-muted-foreground'
                              }`} />
                              {run.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-xs">{new Date(run.startedAt).toLocaleString("en-US")}</td>
                          <td className="px-6 py-4 text-xs font-medium text-foreground">{run.duration}</td>
                          <td className="px-6 py-4">
                            <button
                              type="button"
                              className="text-xs font-bold text-primary hover:text-primary/80 transition-colors flex items-center gap-1"
                            >
                              <Terminal className="size-3.5" />
                              {isExpanded ? 'Hide Logs' : 'View Logs'}
                            </button>
                          </td>
                        </tr>

                        {isExpanded && (
                          <tr>
                            <td colSpan={5} className="px-6 py-4 bg-muted/10 border-t border-border/40">
                              <div className="rounded-xl border border-border bg-[#0b1120] text-slate-300 p-4 font-mono text-xs space-y-2 shadow-inner">
                                <div className="font-semibold text-slate-400 border-b border-white/10 pb-1.5 flex justify-between">
                                  <span>Execution Output Logs</span>
                                  <span className="text-[10px] text-slate-500 font-mono">Run ID: {run.id}</span>
                                </div>
                                <div className="max-h-60 overflow-y-auto space-y-1.5 pt-1 scrollbar-thin scrollbar-thumb-white/10">
                                  {run.logs && run.logs.length > 0 ? (
                                    run.logs.map((log: string, idx: number) => {
                                      let colorClass = "text-slate-300";
                                      if (log.includes("ERROR:")) colorClass = "text-destructive font-bold";
                                      else if (log.includes("WARN:")) colorClass = "text-yellow-500/90";
                                      else if (log.includes("INFO:")) colorClass = "text-slate-400";
                                      return (
                                        <div key={idx} className={`leading-relaxed whitespace-pre-wrap ${colorClass}`}>
                                          {log}
                                        </div>
                                      );
                                    })
                                  ) : (
                                    <div className="text-slate-500">No logs captured.</div>
                                  )}
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </DashboardLayout>
  )
}
