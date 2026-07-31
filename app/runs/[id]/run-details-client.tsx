'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { DashboardLayout } from '@/components/dashboard-layout'
import { 
  ArrowLeft, Download, ExternalLink, FileText, Sparkles, Terminal, 
  CheckCircle2, XCircle, AlertCircle, Calendar, Clock, Mail, HardDrive 
} from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function RunDetailsClient({ user, runId }: { user: any, runId: string }) {
  const router = useRouter()
  const [run, setRun] = useState<any>(null)
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  useEffect(() => {
    async function fetchRunDetails() {
      setIsLoading(true)
      try {
        const response = await fetch(`/api/runs/${runId}`)
        const data = await response.json()
        if (response.ok && data.success && data.run) {
          setRun(data.run)
        } else {
          setErrorMessage(data.error || "Failed to load run details.")
        }
      } catch (err: any) {
        console.error("Failed to load run details:", err)
        setErrorMessage("A network error occurred while loading execution details.")
      } finally {
        setIsLoading(false)
      }
    }
    fetchRunDetails()
  }, [runId])

  const downloadSummary = () => {
    if (!run) return
    const res = run.result || {}
    const summaryText = run.summary || res.ai_summary || res.aiSummary || "No summary available."
    const blob = new Blob([summaryText], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `summary-${runId.substring(0, 8)}.txt`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const downloadLogs = () => {
    if (!run || !run.logs) return
    
    const formattedLogs = Array.isArray(run.logs)
      ? run.logs.map((log: any) => {
          if (typeof log === 'string') return log;
          if (log && typeof log === 'object' && log.message) {
            const level = String(log.level || 'info').toUpperCase();
            return `[${log.timestamp || ''}] ${level}: ${log.message}`;
          }
          return String(log);
        }).join('\n')
      : JSON.stringify(run.logs, null, 2);

    const blob = new Blob([formattedLogs], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `logs-${runId.substring(0, 8)}.txt`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  if (isLoading) {
    return (
      <DashboardLayout user={user}>
        <div className="flex flex-col items-center justify-center min-h-[50vh] py-20 text-center">
          <div className="size-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-sm text-muted-foreground mt-4 font-semibold">Loading execution details...</p>
        </div>
      </DashboardLayout>
    )
  }

  if (errorMessage || !run) {
    return (
      <DashboardLayout user={user}>
        <main className="mx-auto max-w-4xl px-5 py-10 md:py-16 space-y-6 animate-fade-in">
          <Button
            variant="outline"
            onClick={() => router.push('/runs')}
            className="flex items-center gap-1.5 h-9 border-border bg-card/60 text-foreground transition-all font-sans"
          >
            <ArrowLeft className="size-4" />
            Back to Runs
          </Button>
          <div className="rounded-2xl border border-destructive/20 bg-destructive/10 p-6 text-center space-y-4 shadow-sm">
            <AlertCircle className="size-12 text-destructive mx-auto" />
            <h3 className="text-lg font-bold text-foreground">Failed to Load Execution</h3>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-md mx-auto font-sans">
              {errorMessage || "The run details could not be found or you do not have permission to view them."}
            </p>
          </div>
        </main>
      </DashboardLayout>
    )
  }

  const workflowName = run.workflows?.name || 'Unnamed Workflow'
  const statusLower = run.status.toLowerCase()
  const isCompleted = statusLower === 'completed' || statusLower === 'success'
  const isFailed = statusLower === 'failed'

  const res = run.result || {}
  const pdfName = run.file_name || res.filename || res.pdfName || null
  const pdfPageCount = run.page_count !== null && run.page_count !== undefined ? run.page_count : (res.page_count || res.pdfPageCount || null)
  const pdfWordCount = run.word_count !== null && run.word_count !== undefined ? run.word_count : (res.word_count || res.pdfWordCount || null)
  const aiSummary = run.summary || res.ai_summary || res.aiSummary || null
  
  const driveStatus = run.drive_status || res.drive_status || null
  const driveUrl = run.drive_url || res.drive_url || null

  const emailStatus = run.email_status || res.email_status || null
  const recipient = run.recipient || res.recipient || null
  const emailSubject = run.subject || res.subject || null

  return (
    <DashboardLayout user={user}>
      <main className="mx-auto max-w-4xl px-5 py-10 md:py-16 space-y-8 animate-fade-in">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/80 pb-4">
          <div className="space-y-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => router.push('/runs')}
              className="flex items-center gap-1.5 h-8 border-border bg-card/60 text-foreground transition-all mb-1 text-[11px] font-semibold font-sans"
            >
              <ArrowLeft className="size-3.5" />
              Back to Runs
            </Button>
            <div className="flex items-center gap-3">
              <h1 className="text-xl font-extrabold tracking-tight text-foreground sm:text-2xl font-sans">
                Run #{runId.substring(0, 8)}
              </h1>
              <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold border ${
                isCompleted
                  ? 'bg-success/10 text-success border-success/20'
                  : isFailed
                    ? 'bg-destructive/10 text-destructive border-destructive/20'
                    : 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20'
              }`}>
                {isCompleted ? <CheckCircle2 className="size-3.5" /> : isFailed ? <XCircle className="size-3.5" /> : <Clock className="size-3.5" />}
                {run.status.toUpperCase()}
              </span>
            </div>
            <p className="text-xs text-muted-foreground font-sans">
              Executed workflow blueprint for <strong className="text-slate-300">{workflowName}</strong>
            </p>
          </div>
          
          <div className="flex gap-2">
            {aiSummary && (
              <Button
                variant="outline"
                size="sm"
                onClick={downloadSummary}
                className="flex items-center gap-1.5 h-9 border-border bg-card/60 text-foreground transition-all text-xs font-semibold font-sans"
              >
                <Download className="size-3.5" />
                Summary
              </Button>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={downloadLogs}
              className="flex items-center gap-1.5 h-9 border-border bg-card/60 text-foreground transition-all text-xs font-semibold font-sans"
            >
              <Download className="size-3.5" />
              Logs
            </Button>
          </div>
        </div>

        {/* Info Grid */}
        <div className="grid gap-5 sm:grid-cols-2">
          {/* Metadata Card */}
          <div className="rounded-2xl border border-border bg-card/25 p-5 space-y-4 shadow-sm">
            <h3 className="text-sm font-bold text-foreground flex items-center gap-2 font-sans">
              <Sparkles className="size-4 text-primary" />
              Execution Metadata
            </h3>
            <div className="space-y-2.5 text-xs font-sans">
              <div className="flex items-center justify-between border-b border-border/40 pb-2">
                <span className="text-muted-foreground flex items-center gap-1.5"><Calendar className="size-3.5" /> Started At</span>
                <span className="text-foreground font-medium">{new Date(run.started_at).toLocaleString("en-US")}</span>
              </div>
              <div className="flex items-center justify-between border-b border-border/40 pb-2">
                <span className="text-muted-foreground flex items-center gap-1.5"><Clock className="size-3.5" /> Duration</span>
                <span className="text-foreground font-semibold">{run.duration_ms ? `${run.duration_ms}ms` : 'N/A'}</span>
              </div>
              <div className="flex items-center justify-between border-b border-border/40 pb-2 text-foreground font-semibold">
                <span className="text-muted-foreground font-normal flex items-center gap-1.5"><FileText className="size-3.5" /> Uploaded PDF</span>
                <span className="truncate max-w-48 text-slate-200">{pdfName || 'N/A'}</span>
              </div>
              <div className="flex items-center justify-between border-b border-border/40 pb-2">
                <span className="text-muted-foreground flex items-center gap-1.5">Page Count</span>
                <span className="text-foreground font-medium">{pdfPageCount || 'N/A'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground flex items-center gap-1.5">Word Count</span>
                <span className="text-foreground font-medium">{pdfWordCount || 'N/A'}</span>
              </div>
            </div>
          </div>

          {/* Integration Status Card */}
          <div className="rounded-2xl border border-border bg-card/25 p-5 space-y-4 shadow-sm">
            <h3 className="text-sm font-bold text-foreground flex items-center gap-2 font-sans">
              <HardDrive className="size-4 text-accent" />
              Integrations Execution Status
            </h3>
            
            <div className="space-y-4 text-xs font-sans">
              {/* Google Drive Status */}
              <div className="space-y-2 border-b border-border/40 pb-3">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground font-semibold flex items-center gap-1.5">
                    <HardDrive className="size-3.5 text-success" />
                    Google Drive Storage
                  </span>
                  <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold border ${
                    driveStatus === 'completed' 
                      ? 'bg-success/10 text-success border-success/20'
                      : driveStatus === 'failed'
                        ? 'bg-destructive/10 text-destructive border-destructive/20'
                        : 'bg-muted text-muted-foreground border-border'
                  }`}>
                    {driveStatus ? driveStatus.toUpperCase() : 'SKIPPED'}
                  </span>
                </div>
                {driveUrl && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => window.open(driveUrl, '_blank')}
                    className="flex items-center gap-1.5 h-8 border-border bg-card/60 text-foreground text-[10px] font-semibold w-full justify-center transition-all font-sans"
                  >
                    <ExternalLink className="size-3.5 text-muted-foreground" />
                    Open Google Drive File
                  </Button>
                )}
              </div>

              {/* Gmail Status */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground font-semibold flex items-center gap-1.5">
                    <Mail className="size-3.5 text-primary" />
                    Gmail Dispatch
                  </span>
                  <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold border ${
                    emailStatus === 'completed' 
                      ? 'bg-success/10 text-success border-success/20'
                      : emailStatus === 'failed'
                        ? 'bg-destructive/10 text-destructive border-destructive/20'
                        : 'bg-muted text-muted-foreground border-border'
                  }`}>
                    {emailStatus ? emailStatus.toUpperCase() : 'SKIPPED'}
                  </span>
                </div>
                {emailStatus === 'completed' && (
                  <div className="bg-white/[0.01] border border-white/5 rounded-xl p-2.5 text-[10px] space-y-1">
                    <p className="text-slate-400">Recipient: <strong className="text-slate-200">{recipient}</strong></p>
                    <p className="text-slate-400">Subject: <strong className="text-slate-200">{emailSubject}</strong></p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* AI Summary Section */}
        {aiSummary && (
          <div className="rounded-2xl border border-border bg-card/25 p-6 space-y-3 shadow-sm">
            <h3 className="text-sm font-bold text-foreground flex items-center gap-2 border-b border-border/40 pb-2 font-sans">
              <Sparkles className="size-4 text-primary" />
              Generated AI Summary
            </h3>
            <div className="text-xs text-slate-200 leading-relaxed bg-black/25 rounded-xl p-4 border border-white/5 whitespace-pre-wrap font-sans">
              {aiSummary}
            </div>
          </div>
        )}

        {/* Logs Console */}
        <div className="rounded-2xl border border-border bg-[#0b1120] text-slate-300 p-5 space-y-4 font-mono text-xs shadow-inner">
          <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2 border-b border-white/10 pb-3 font-sans">
            <Terminal className="size-4 text-slate-400" />
            Execution Console Logs
          </h3>
          
          <div className="max-h-72 overflow-y-auto space-y-1.5 pt-1 scrollbar-thin scrollbar-thumb-white/10">
            {run.logs && Array.isArray(run.logs) && run.logs.length > 0 ? (
              run.logs.map((log: any, idx: number) => {
                let logText = "";
                let logColor = "text-slate-300";
                
                if (typeof log === 'string') {
                  logText = log;
                } else if (log && typeof log === 'object' && log.message) {
                  const level = String(log.level || 'info').toUpperCase();
                  const time = log.timestamp 
                    ? new Date(log.timestamp).toLocaleTimeString("en-US", { hour12: false })
                    : new Date().toLocaleTimeString("en-US", { hour12: false });
                  logText = `${time} ${level}: ${log.message}`;
                  
                  if (level === 'ERROR') logColor = "text-destructive font-bold";
                  else if (level === 'WARN') logColor = "text-yellow-500/90";
                  else if (level === 'INFO') logColor = "text-slate-400";
                }

                if (logText.includes("ERROR:")) logColor = "text-destructive font-bold";
                else if (logText.includes("WARN:")) logColor = "text-yellow-500/90";
                else if (logText.includes("INFO:")) logColor = "text-slate-400";

                return (
                  <div key={idx} className={`leading-relaxed whitespace-pre-wrap ${logColor}`}>
                    {logText}
                  </div>
                );
              })
            ) : (
              <div className="text-slate-500">No logs captured.</div>
            )}
          </div>
        </div>
      </main>
    </DashboardLayout>
  )
}
