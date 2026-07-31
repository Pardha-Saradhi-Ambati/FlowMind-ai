'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { DashboardLayout } from '@/components/dashboard-layout'
import { Activity, RefreshCw, Search, Filter } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface Run {
  id: string
  workflowName: string
  status: string
  startedAt: string
  duration: string
  fileName: string | null
  error?: string | null
}

export default function RunsClient({ user }: { user: any }) {
  const router = useRouter()
  const [runs, setRuns] = useState<Run[]>([])
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const [searchQuery, setSearchQuery] = useState<string>('')
  const [statusFilter, setStatusFilter] = useState<string>('all')

  const fetchRuns = async () => {
    setIsLoading(true)
    try {
      const response = await fetch('/api/runs')
      const data = await response.json()
      if (response.ok && data.runs) {
        const mapped = data.runs.map((item: any) => {
          const wName = item.workflows?.name || 'Unnamed Workflow'
          const res = item.result || {}
          const fileName = item.file_name || res.filename || res.pdfName || null

          return {
            id: item.id,
            workflowName: wName,
            status: item.status || 'completed',
            startedAt: item.started_at || new Date().toISOString(),
            duration: item.duration_ms ? `${item.duration_ms}ms` : 'N/A',
            fileName,
            error: item.error_message || res.error?.message || null
          }
        })
        setRuns(mapped)
      }
    } catch (err) {
      console.warn('Unable to query workflow run history from API:', err)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchRuns()
  }, [])

  const filteredRuns = runs.filter((run) => {
    const query = searchQuery.toLowerCase()
    const matchesSearch = 
      run.workflowName.toLowerCase().includes(query) ||
      (run.fileName || '').toLowerCase().includes(query) ||
      run.status.toLowerCase().includes(query)
    
    const matchesStatus = statusFilter === 'all' || 
      (statusFilter === 'completed' && (run.status.toLowerCase() === 'completed' || run.status.toLowerCase() === 'success')) ||
      (statusFilter === 'failed' && run.status.toLowerCase() === 'failed') ||
      (statusFilter === 'running' && run.status.toLowerCase() === 'running')

    return matchesSearch && matchesStatus
  })

  return (
    <DashboardLayout user={user}>
      <main className="mx-auto max-w-4xl px-5 py-10 md:py-16 space-y-8 animate-fade-in">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/80 pb-4">
          <div className="flex flex-col gap-1.5">
            <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
              Runs History
            </h1>
            <p className="text-sm text-muted-foreground">
              Monitor and audit your workflow executions in real-time.
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={fetchRuns}
            disabled={isLoading}
            className="flex items-center gap-1.5 h-9 border-border bg-card/60 hover:bg-card/80 text-foreground transition-all shrink-0 self-start sm:self-auto"
          >
            <RefreshCw className={`size-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 size-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search workflows or files..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-9 pl-9 pr-4 rounded-xl border border-border bg-card/45 text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:border-primary transition-colors"
            />
          </div>
          <div className="relative w-full sm:w-48 shrink-0">
            <Filter className="absolute left-3 top-2.5 size-4 text-muted-foreground" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full h-9 pl-9 pr-8 rounded-xl border border-border bg-card/45 text-sm text-foreground focus:outline-none focus:border-primary transition-colors appearance-none cursor-pointer font-sans"
            >
              <option value="all">All Statuses</option>
              <option value="completed">Completed</option>
              <option value="failed">Failed</option>
              <option value="running">Running</option>
            </select>
          </div>
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 text-center rounded-2xl border border-border bg-card/25 shadow-inner">
            <div className="size-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            <p className="text-sm text-muted-foreground mt-3">Loading runs history...</p>
          </div>
        ) : filteredRuns.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center rounded-2xl border border-border bg-card/25 shadow-inner">
            <div className="flex size-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground mb-4">
              <Activity className="size-6 text-muted-foreground/60" />
            </div>
            <h3 className="text-lg font-bold text-foreground">No executions found</h3>
            <p className="text-sm text-muted-foreground max-w-md mt-2 px-6">
              {searchQuery || statusFilter !== 'all' 
                ? 'No runs match your search queries or active filters.'
                : "Your workflows haven't run yet. Once trigger conditions occur, executions will appear here."}
            </p>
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
                    <th scope="col" className="px-6 py-4">Uploaded PDF</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {filteredRuns.map((run) => {
                    const statusLower = run.status.toLowerCase()
                    const isSuccess = statusLower === 'completed' || statusLower === 'success'
                    const isFailed = statusLower === 'failed'

                    return (
                      <tr
                        key={run.id}
                        onClick={() => router.push(`/runs/${run.id}`)}
                        className="hover:bg-muted/10 cursor-pointer transition-colors duration-200"
                      >
                        <td className="px-6 py-4 font-semibold text-foreground">{run.workflowName}</td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold border ${
                            isSuccess
                              ? 'bg-success/10 text-success border-success/20'
                              : isFailed
                                ? 'bg-destructive/10 text-destructive border-destructive/20'
                                : 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20'
                          }`}>
                            <span className={`size-1.5 rounded-full ${
                              isSuccess
                                ? 'bg-success'
                                : isFailed
                                  ? 'bg-destructive'
                                  : 'bg-yellow-500 animate-pulse'
                            }`} />
                            {run.status.charAt(0).toUpperCase() + run.status.slice(1)}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-xs">{new Date(run.startedAt).toLocaleString("en-US")}</td>
                        <td className="px-6 py-4 text-xs font-medium text-foreground">{run.duration}</td>
                        <td className="px-6 py-4 text-xs font-medium text-slate-200 truncate max-w-48">
                          {run.fileName || <span className="text-slate-500 italic">None</span>}
                        </td>
                      </tr>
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
