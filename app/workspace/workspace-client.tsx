'use client'

import { useState, useTransition, useRef, useEffect } from 'react'
import Link from 'next/link'
import { Logo } from '@/components/logo'
import { FlowCanvas } from '@/components/flow/canvas'
import { Button } from '@/components/ui/button'
import { signOut } from '@/lib/auth/actions'
import {
  LayoutDashboard,
  Play,
  Check,
  Sparkles,
  ArrowRight,
  Bot,
  LogOut,
  Plus,
  Search,
  Settings,
  Database,
  Activity,
  FileText,
  ScanText,
  Save,
  BellRing,
  ArrowDown,
  Menu,
  X,
  Zap,
  RefreshCw,
  Clock,
  ExternalLink,
  ChevronRight,
  LayoutGrid,
  Globe,
  Mail,
  Calendar,
  Layers,
  AlertTriangle,
  Download,
  ChevronDown,
  ChevronUp,
  HardDrive,
} from 'lucide-react'

// Define types for workspace
interface WorkflowNode {
  label: string
  icon: any
  description?: string
}

interface Workflow {
  id: string
  name: string
  description?: string
  status: 'Active' | 'Paused' | 'Failed'
  successRate: string
  runCount: number
  lastRun: string
  trigger: string
  nodes: WorkflowNode[]
  execTime: string
  confidence: string
  complexity: 'Low' | 'Medium' | 'High'
  category: string
}

function getIconForNodeType(type: string) {
  const t = type.toLowerCase();
  if (t.includes('upload') || t.includes('file') || t.includes('pdf')) return FileText;
  if (t.includes('extract') || t.includes('text') || t.includes('ocr') || t.includes('scan')) return ScanText;
  if (t.includes('ai') || t.includes('bot') || t.includes('gpt') || t.includes('llm') || t.includes('process') || t.includes('summary')) return Bot;
  if (t.includes('save') || t.includes('db') || t.includes('database') || t.includes('store') || t.includes('sheets') || t.includes('drive')) return HardDrive;
  if (t.includes('slack') || t.includes('alert') || t.includes('bell') || t.includes('notify') || t.includes('notification')) return BellRing;
  if (t.includes('webhook') || t.includes('trigger') || t.includes('zap')) return Zap;
  if (t.includes('http') || t.includes('api') || t.includes('web') || t.includes('client')) return Globe;
  if (t.includes('mail') || t.includes('email') || t.includes('message') || t.includes('gmail')) return Mail;
  if (t.includes('schedule') || t.includes('cron') || t.includes('monday') || t.includes('calendar') || t.includes('time')) return Calendar;
  if (t.includes('delay')) return Clock;
  if (t.includes('condition')) return AlertTriangle;
  return Layers;
}


const initialWorkflows: Workflow[] = [
  {
    id: 'wf-1',
    name: 'Invoice PDF Summarizer',
    status: 'Active',
    successRate: '99.3%',
    runCount: 142,
    lastRun: '2 mins ago',
    trigger: 'Email received with subject "invoice"',
    execTime: '1.8 sec',
    confidence: '98%',
    complexity: 'Medium',
    category: 'Documents',
    nodes: [
      { label: 'Upload PDF', icon: FileText, description: 'Extracts attachment invoice PDF' },
      { label: 'Extract Text', icon: ScanText, description: 'Extract raw text using OCR' },
      { label: 'AI Summary', icon: Bot, description: 'Summarize fields and extract key values' },
      { label: 'Save Result', icon: Save, description: 'Write invoice metadata into database' },
      { label: 'Notify User', icon: BellRing, description: 'Send Slack confirmation alert' },
    ],
  },
  {
    id: 'wf-2',
    name: 'Shopify Order Sheet Sync',
    status: 'Active',
    successRate: '100%',
    runCount: 89,
    lastRun: '1 hour ago',
    trigger: 'New order completed in Shopify store',
    execTime: '1.2 sec',
    confidence: '95%',
    complexity: 'Low',
    category: 'Payments',
    nodes: [
      { label: 'Order Trigger', icon: Zap, description: 'Webhook triggers on order.created' },
      { label: 'Format Order', icon: ScanText, description: 'Clean items and customer details' },
      { label: 'Google Sheets', icon: Save, description: 'Append customer and price row' },
      { label: 'Slack Admin Alert', icon: BellRing, description: 'Post brief to #sales channel' },
    ],
  },
  {
    id: 'wf-3',
    name: 'GitHub Issue Slack Alert',
    status: 'Paused',
    successRate: '94.2%',
    runCount: 35,
    lastRun: '2 days ago',
    trigger: 'New issue opened in repository',
    execTime: '0.8 sec',
    confidence: '92%',
    complexity: 'Low',
    category: 'Productivity',
    nodes: [
      { label: 'GitHub Hook', icon: Database, description: 'Webhook triggers on issue.opened' },
      { label: 'Analyze Issue', icon: Bot, description: 'Assess description severity' },
      { label: 'Slack Alert', icon: BellRing, description: 'Notify dev team on priority' },
    ],
  },
  {
    id: 'wf-4',
    name: 'CRM Contact HubSpot Sync',
    status: 'Failed',
    successRate: '82.5%',
    runCount: 12,
    lastRun: '1 day ago',
    trigger: 'New lead submitted on website contact form',
    execTime: '2.4 sec',
    confidence: '88%',
    complexity: 'High',
    category: 'CRM',
    nodes: [
      { label: 'Form Trigger', icon: Zap, description: 'New contact form entry received' },
      { label: 'Check Duplicates', icon: Bot, description: 'Scan HubSpot for matching emails' },
      { label: 'Create Record', icon: Save, description: 'Write details to HubSpot CRM' },
    ],
  },
]

const suggestedPrompts = [
  {
    title: 'Summarize Uploaded PDFs',
    desc: 'Extract key metrics and write AI summaries.',
    category: 'Documents',
    prompt: 'When I upload a PDF, summarize it using AI, save it to Google Drive, and email me.',
  },
  {
    title: 'Resume Analyzer',
    desc: 'Extract applicant names, skills, and match score.',
    category: 'Recruiting',
    prompt: 'When a resume PDF is uploaded, parse it, use AI to extract the name, skills, and overall score, save it to Google Drive, and email a summary.',
  },
  {
    title: 'Invoice Extractor',
    desc: 'Read billing details, line items, and store them.',
    category: 'Finance',
    prompt: 'When an invoice PDF is uploaded, parse the invoice, extract the total amount and merchant name using AI, and email the results.',
  },
  {
    title: 'Weekly Report',
    desc: 'Generate a recurring weekly automation report.',
    category: 'Productivity',
    prompt: 'Generate a weekly report every Monday and send it to Slack.',
  },
  {
    title: 'Backup to Google Drive',
    desc: 'Upload files automatically to Drive.',
    category: 'Storage',
    prompt: 'When I upload a PDF, extract the text, and back up the document to Google Drive.',
  },
  {
    title: 'Gmail Auto Responder',
    desc: 'Filter emails and reply with templates.',
    category: 'Email',
    prompt: 'When a Gmail attachment arrives, summarize it and store it in Google Drive.',
  },
  {
    title: 'Research Paper Summarizer',
    desc: 'Synthesize long academic articles.',
    category: 'Research',
    prompt: 'When a research paper PDF is uploaded, extract the main arguments and save the summary to Google Drive.',
  },
  {
    title: 'Medical Coding Assistant',
    desc: 'Map clinical charts to coding schema.',
    category: 'Healthcare',
    prompt: 'When a medical chart PDF is uploaded, summarize the patient diagnosis and email it to the physician.',
  },
]

export default function WorkspaceClient({ user }: { user: any }) {
  const [workflows, setWorkflows] = useState<Workflow[]>([])
  const [selectedWorkflowId, setSelectedWorkflowId] = useState<string | null>(null)
  const [promptInput, setPromptInput] = useState<string>('')
  const [searchQuery, setSearchQuery] = useState<string>('')
  const [statusFilter, setStatusFilter] = useState<'All' | 'Active' | 'Paused' | 'Failed'>('All')
  const [isGenerating, setIsGenerating] = useState<boolean>(false)
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const [isPreviewLoading, setIsPreviewLoading] = useState<boolean>(false)
  const [generationLogs, setGenerationLogs] = useState<string[]>([])
  const [isPending, startSignOutTransition] = useTransition()

  const [selectedWorkflow, setSelectedWorkflow] = useState<Workflow | null>(null)
  const [selectedWorkflowJson, setSelectedWorkflowJson] = useState<any | null>(null)
  const blueprintRef = useRef<HTMLDivElement>(null)

  const [isTesting, setIsTesting] = useState<boolean>(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [activeStep, setActiveStep] = useState<number>(-1)
  const [isLogsExpanded, setIsLogsExpanded] = useState<boolean>(true)
  const logsEndRef = useRef<HTMLDivElement>(null)
  const [testResult, setTestResult] = useState<{
    status: 'Success' | 'Failed'
    durationMs: number
    logs: any[]
    pdfName?: string | null
    pdfPageCount?: number | null
    pdfWordCount?: number | null
    aiSummary?: string | null
    error?: { message: string; stack?: string } | null
    failedNodeId?: string | null
    driveUrl?: string | null
    driveStatus?: string | null
    emailStatus?: string | null
    recipient?: string | null
    subject?: string | null
  } | null>(null)

  const handleRunTest = async () => {
    if (!selectedWorkflow) return
    setIsTesting(true)
    setTestResult(null)
    setActiveStep(0)

    const totalNodes = selectedWorkflow.nodes.length
    const intervalId = setInterval(() => {
      setActiveStep((prev) => {
        if (prev < totalNodes - 1) {
          return prev + 1
        }
        return prev
      })
    }, 700)

    try {
      const formData = new FormData()
      if (selectedFile) {
        formData.append('file', selectedFile)
      }

      const response = await fetch(`/api/workflows/${selectedWorkflow.id}/run`, {
        method: 'POST',
        body: formData,
      })
      const data = await response.json()
      clearInterval(intervalId)

      if (response.ok && data.run) {
        const isCompleted = data.run.status === 'completed' || data.run.status === 'Success';
        
        let failedIndex = -1;
        if (!isCompleted && data.run.result?.failedNodeId) {
          if (selectedWorkflowJson?.nodes) {
            failedIndex = selectedWorkflowJson.nodes.findIndex(
              (node: any) => String(node.id) === String(data.run.result.failedNodeId)
            );
          }
          if (failedIndex === -1 && selectedWorkflow?.nodes) {
            failedIndex = selectedWorkflow.nodes.findIndex(
              (node: any) => String(node.id || node.label) === String(data.run.result.failedNodeId)
            );
          }
        }

        if (isCompleted) {
          setActiveStep(totalNodes);
        } else if (failedIndex !== -1) {
          setActiveStep(failedIndex);
        } else {
          setActiveStep(totalNodes);
        }
        
        // Extract results fields from execution engine payload output
        const result = data.run.result || {};
        const outputs = result.outputs || {};
        
        setTestResult({
          status: isCompleted ? 'Success' : 'Failed',
          durationMs: data.run.durationMs || data.run.duration_ms || 0,
          logs: data.run.logs || [],
          pdfName: result.pdfName || outputs.pdf?.fileName || outputs.pdf?.name || null,
          pdfPageCount: result.pdfPageCount !== undefined && result.pdfPageCount !== null ? result.pdfPageCount : (outputs.pdf?.pageCount !== undefined ? outputs.pdf.pageCount : null),
          pdfWordCount: result.pdfWordCount !== undefined && result.pdfWordCount !== null ? result.pdfWordCount : (outputs.pdf?.wordCount !== undefined ? outputs.pdf.wordCount : null),
          aiSummary: result.aiSummary || outputs.ai?.summary || null,
          error: result.error || null,
          failedNodeId: result.failedNodeId || null,
          driveUrl: result.driveUrl || result.drive_url || outputs.drive?.url || null,
          driveStatus: result.driveStatus || result.drive_status || outputs.drive?.status || null,
          emailStatus: result.emailStatus || result.email_status || outputs.email?.status || null,
          recipient: result.recipient || outputs.email?.recipient || null,
          subject: result.subject || outputs.email?.subject || null
        })
      } else {
        setTestResult({
          status: 'Failed',
          durationMs: 0,
          logs: [data.error || 'Failed to trigger workspace test execution.'],
          error: { message: data.error || 'Failed to trigger workspace test execution.' }
        })
      }
    } catch (err: any) {
      clearInterval(intervalId)
      setTestResult({
        status: 'Failed',
        durationMs: 0,
        logs: [err.message || 'A network error occurred during execution.'],
        error: { message: err.message || 'A network error occurred during execution.' }
      })
    } finally {
      setIsTesting(false)
    }
  }


  const loadWorkflowDetails = async (id: string) => {
    setIsPreviewLoading(true);
    setErrorMessage(null);
    try {
      const response = await fetch(`/api/workflows/${id}`);
      const data = await response.json();

      if (response.ok && data.success && data.workflow) {
        const wf = data.workflow;
        const wjson = wf.workflow_json;
        const mappedNodes = (wjson.nodes || []).map((n: any) => ({
          label: n.label || n.type || 'Workflow Node',
          icon: getIconForNodeType(n.type),
          description: n.configuration?.description || n.configuration?.summary || `Configured ${n.type} action.`
        }));

        const mapped: Workflow = {
          id: wf.id,
          name: wf.name,
          description: wf.description || undefined,
          status: (wf.status as 'Active' | 'Paused' | 'Failed') || 'Active',
          successRate: '100%',
          runCount: 0,
          lastRun: 'Just now',
          trigger: wjson.trigger?.type === 'schedule' 
            ? `Schedule: ${wjson.trigger.configuration?.cron || 'recurring'}` 
            : wjson.trigger?.type === 'webhook' 
              ? `Webhook trigger: ${wjson.trigger.configuration?.endpoint_url || 'endpoint'}`
              : wjson.trigger?.type === 'email'
                ? `Email trigger`
                : wjson.trigger?.type 
                  ? `${wjson.trigger.type} trigger`
                  : 'Manual trigger',
          nodes: mappedNodes,
          execTime: '1.5 sec',
          confidence: '96%',
          complexity: (wjson.metadata?.complexity as 'Low' | 'Medium' | 'High') || 'Medium',
          category: wjson.metadata?.category || 'Productivity'
        };
        setSelectedWorkflow(mapped);
        setSelectedWorkflowJson(wf.workflow_json);

        // Fetch and load latest run state automatically
        try {
          const latestRunRes = await fetch(`/api/workflows/${id}/latest-run`);
          const latestRunData = await latestRunRes.json();
          if (latestRunRes.ok && latestRunData.success && latestRunData.run) {
            const runRecord = latestRunData.run;
            const res = runRecord.result || {};
            const outputs = res.outputs || {};
            const isSuccess = runRecord.status === 'completed' || runRecord.status === 'success';
            
            setTestResult({
              status: isSuccess ? 'Success' : 'Failed',
              durationMs: runRecord.duration_ms || 0,
              logs: runRecord.logs || [],
              pdfName: runRecord.file_name || res.pdfName || outputs.pdf?.fileName || outputs.pdf?.name || null,
              pdfPageCount: runRecord.page_count !== null && runRecord.page_count !== undefined ? runRecord.page_count : (res.page_count || res.pdfPageCount || null),
              pdfWordCount: runRecord.word_count !== null && runRecord.word_count !== undefined ? runRecord.word_count : (res.word_count || res.pdfWordCount || null),
              aiSummary: runRecord.summary || res.ai_summary || res.aiSummary || null,
              error: runRecord.error_message ? { message: runRecord.error_message } : (res.error || null),
              failedNodeId: res.failedNodeId || null,
              driveUrl: runRecord.drive_url || res.drive_url || res.driveUrl || outputs.drive?.url || null,
              driveStatus: runRecord.drive_status || res.drive_status || outputs.drive?.status || null,
              emailStatus: runRecord.email_status || res.email_status || outputs.email?.status || null,
              recipient: runRecord.recipient || res.recipient || outputs.email?.recipient || null,
              subject: runRecord.subject || res.subject || outputs.email?.subject || null
            });

            // Set appropriate activeStep based on execution steps status
            if (isSuccess) {
              setActiveStep(mappedNodes.length);
            } else {
              const stepsArray = res.steps || [];
              const failedIndex = stepsArray.findIndex((s: any) => s.status === 'failed');
              if (failedIndex !== -1) {
                setActiveStep(failedIndex);
              } else {
                setActiveStep(mappedNodes.length);
              }
            }
          } else {
            setTestResult(null);
            setActiveStep(-1);
          }
        } catch (runErr) {
          console.warn("Failed to load latest run details:", runErr);
          setTestResult(null);
          setActiveStep(-1);
        }
      } else {
        setErrorMessage(data.error || "Failed to load workflow details from database.");
      }
    } catch (err) {
      console.error("Failed to load workflow details:", err);
      setErrorMessage("A network error occurred while loading workflow details.");
    } finally {
      setIsPreviewLoading(false);
    }
  };

  useEffect(() => {
    async function loadWorkflows() {
      setIsLoading(true);
      setErrorMessage(null);
      try {
        const response = await fetch("/api/workflows");
        const data = await response.json();

        if (response.ok && data.success && Array.isArray(data.workflows)) {
          const mapped = data.workflows.map((wf: any) => {
            const wjson = wf.workflow_json;
            const mappedNodes = (wjson.nodes || []).map((n: any) => ({
              label: n.label || n.type || 'Workflow Node',
              icon: getIconForNodeType(n.type),
              description: n.configuration?.description || n.configuration?.summary || `Configured ${n.type} action.`
            }));

            return {
              id: wf.id,
              name: wf.name,
              description: wf.description || undefined,
              status: (wf.status as 'Active' | 'Paused' | 'Failed') || 'Active',
              successRate: '100%',
              runCount: 0,
              lastRun: 'Just now',
              trigger: wjson.trigger?.type === 'schedule' 
                ? `Schedule: ${wjson.trigger.configuration?.cron || 'recurring'}` 
                : wjson.trigger?.type === 'webhook' 
                  ? `Webhook trigger: ${wjson.trigger.configuration?.endpoint_url || 'endpoint'}`
                  : wjson.trigger?.type === 'email'
                    ? `Email trigger`
                    : wjson.trigger?.type 
                      ? `${wjson.trigger.type} trigger`
                      : 'Manual trigger',
              nodes: mappedNodes,
              execTime: '1.5 sec',
              confidence: '96%',
              complexity: (wjson.metadata?.complexity as 'Low' | 'Medium' | 'High') || 'Medium',
              category: wjson.metadata?.category || 'Productivity'
            };
          });
          setWorkflows(mapped);
          
          if (mapped.length > 0) {
            setSelectedWorkflowId(mapped[0].id);
            loadWorkflowDetails(mapped[0].id);
          }
        } else {
          setErrorMessage(data.error || "Failed to load workflows from database.");
        }
      } catch (err) {
        console.error("Failed to load workflows:", err);
        setErrorMessage("A network error occurred while loading workflows.");
      } finally {
        setIsLoading(false);
      }
    }

    loadWorkflows();
  }, []);

  // Auto scroll logs console to bottom
  useEffect(() => {
    if (isLogsExpanded && logsEndRef.current) {
      logsEndRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [testResult?.logs, isLogsExpanded])

  const handleDownloadLogs = () => {
    if (!testResult || !testResult.logs) return
    const formattedLogs = testResult.logs.map((log: any) => {
      if (typeof log === 'string') return log;
      if (log && typeof log === 'object') {
        const time = log.timestamp 
          ? new Date(log.timestamp).toLocaleTimeString("en-US", { hour12: false })
          : new Date().toLocaleTimeString("en-US", { hour12: false });
        return `[${time}] ${String(log.level || 'info').toUpperCase()}: ${log.message}`;
      }
      return String(log);
    }).join('\n');

    const blob = new Blob([formattedLogs], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `execution-logs-${selectedWorkflow?.id || 'run'}.txt`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  // Auto-fill template prompt
  const handleSelectPrompt = (prompt: string) => {
    setPromptInput(prompt)
    if (errorMessage) setErrorMessage(null)
  }

  // Toggle active state
  const handleToggleStatus = (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    setWorkflows((prev) =>
      prev.map((w) => {
        if (w.id === id) {
          const newStatus = w.status === 'Active' ? 'Paused' : 'Active'
          return {
            ...w,
            status: newStatus,
          }
        }
        return w
      })
    )
  }

  // Filter recent workflows
  const filteredWorkflows = workflows.filter((w) => {
    const matchesSearch =
      w.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      w.trigger.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === 'All' || w.status === statusFilter
    return matchesSearch && matchesStatus
  })

  // Refactored dynamic AI workflow generation
  const handleGenerateWorkflow = async (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    
    if (!promptInput.trim()) {
      setErrorMessage("Please enter a prompt describing your workflow first.")
      return
    }

    if (isGenerating) return

    setIsGenerating(true)
    setErrorMessage(null)
    setGenerationLogs([])

    const logs = [
      'Analyzing automation instructions...',
      'Mapping trigger hook from input prompts...',
      'Configuring dynamic node schema...',
      'Validating Node parameters and security keys...',
      'Finalizing FlowPilot compilation...',
    ]

    // Start API request in parallel
    const apiPromise = fetch('/api/workflows/generate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ prompt: promptInput.trim() }),
    })

    try {
      // Simulate/animate compiler logs
      for (let i = 0; i < logs.length; i++) {
        await new Promise((resolve) => setTimeout(resolve, 350))
        setGenerationLogs((prev) => [...prev, logs[i]])
      }

      const response = await apiPromise
      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Failed to generate workflow. Invalid response from AI.")
      }

      const generated = data.workflow

      // Map dynamic nodes to frontend type structure (assigning Lucide icons)
      const mappedNodes = generated.nodes.map((n: any) => ({
        label: n.label || n.type || 'Workflow Node',
        icon: getIconForNodeType(n.type),
        description: n.configuration?.description || n.configuration?.summary || `Configured ${n.type} action.`
      }))

      const newId = data.workflowId || `wf-${Date.now()}`
      const newWorkflow: Workflow = {
        id: newId,
        name: generated.name,
        description: generated.description,
        status: 'Active',
        successRate: '100%',
        runCount: 0,
        lastRun: 'Just now',
        trigger: generated.trigger.type === 'schedule' 
          ? `Schedule: ${generated.trigger.configuration?.cron || 'recurring'}` 
          : generated.trigger.type === 'webhook' 
            ? `Webhook trigger: ${generated.trigger.configuration?.endpoint_url || 'endpoint'}`
            : generated.trigger.type === 'email'
              ? `Email trigger`
              : `${generated.trigger.type} trigger`,
        nodes: mappedNodes,
        execTime: '1.5 sec',
        confidence: '96%',
        complexity: (generated.metadata?.complexity as 'Low' | 'Medium' | 'High') || 'Medium',
        category: generated.metadata?.category || 'Productivity'
      }

      setWorkflows((prev) => [newWorkflow, ...prev])
      setSelectedWorkflowId(newId)
      setSelectedWorkflow(newWorkflow)
      setSelectedWorkflowJson(generated)
      setPromptInput('')

      // Scroll to preview after a brief tick
      setTimeout(() => {
        blueprintRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 100)

    } catch (err: any) {
      console.error("AI Generation Error:", err)
      setErrorMessage(err.message || "Failed to generate workflow. Please try again.")
    } finally {
      setIsGenerating(false)
    }
  }

  const handleSaveWorkflowJson = async (updatedJson: any) => {
    if (!selectedWorkflowId) return;
    try {
      const response = await fetch(`/api/workflows/${selectedWorkflowId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ workflow_json: updatedJson }),
      });
      const data = await response.json();
      if (response.ok && data.success && data.workflow) {
        // Update local workflows list state
        setWorkflows((prev) =>
          prev.map((w) => {
            if (w.id === selectedWorkflowId) {
              const wf = data.workflow;
              const wjson = wf.workflow_json;
              const mappedNodes = (wjson.nodes || []).map((n: any) => ({
                label: n.label || n.type || 'Workflow Node',
                icon: getIconForNodeType(n.type),
                description: n.configuration?.description || n.configuration?.summary || `Configured ${n.type} action.`
              }));
              return {
                ...w,
                nodes: mappedNodes,
              };
            }
            return w;
          })
        );
        setSelectedWorkflowJson(updatedJson);
        console.log("Workflow changes successfully autosaved to Supabase database.");
      } else {
        throw new Error(data.error || "Failed to save workflow changes.");
      }
    } catch (err: any) {
      console.error("Save workflow error:", err);
      setErrorMessage(err.message || "Failed to save edited workflow layout changes.");
    }
  };

  return (
    <div className="relative flex min-h-screen bg-background text-foreground transition-colors duration-300">
      {/* Background decorations */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute left-1/4 top-0 h-[480px] w-[720px] -translate-x-1/2 rounded-full bg-primary/5 blur-3xl opacity-60" />
        <div className="absolute right-1/4 bottom-0 h-[380px] w-[580px] translate-x-1/2 rounded-full bg-accent/5 blur-3xl opacity-50" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,var(--color-border)_1px,transparent_0)] [background-size:32px_32px] opacity-25" />
      </div>

      {/* Sidebar Navigation */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-border bg-card/65 backdrop-blur-xl transition-all duration-300 md:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-0 hidden md:flex'
          }`}
      >
        <div className="flex h-16 items-center border-b border-border px-6">
          <Logo />
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="ml-auto rounded-lg p-1.5 hover:bg-muted transition-colors duration-200 md:hidden"
            aria-label="Close Sidebar"
          >
            <X className="size-4" />
          </button>
        </div>

        <nav className="flex-1 space-y-1.5 px-4 py-6">
          <span className="px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground/60">
            Navigation
          </span>
          <Link href="/workspace" className="flex w-full items-center gap-3 rounded-xl bg-primary/10 px-3 py-2.5 text-sm font-semibold text-primary transition-all duration-200 hover:scale-[1.01]">
            <LayoutDashboard className="size-4" />
            AI Workspace
          </Link>
          <Link href="/runs" className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-all duration-200 hover:scale-[1.01]">
            <Activity className="size-4" />
            Runs History
          </Link>
          <Link href="/integrations" className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-all duration-200 hover:scale-[1.01]">
            <Database className="size-4" />
            Integrations
          </Link>
          <Link href="/settings" className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-all duration-200 hover:scale-[1.01]">
            <Settings className="size-4" />
            Settings
          </Link>
        </nav>

        {/* User profile & logout */}
        <div className="border-t border-border p-4 bg-muted/30">
          <div className="flex items-center gap-3 px-2 py-1.5">
            <div className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground font-semibold shadow-sm transition-transform duration-300 hover:scale-105">
              {user?.email ? user.email.charAt(0).toUpperCase() : 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-muted-foreground truncate">Signed in as</p>
              <p className="text-sm font-medium text-foreground truncate">{user?.email || 'User'}</p>
            </div>
          </div>
          <div className="mt-3">
            <Button
              variant="outline"
              disabled={isPending}
              onClick={() => {
                startSignOutTransition(async () => {
                  await signOut()
                })
              }}
              className="w-full justify-center gap-2 border-border/80 hover:bg-muted/80 hover:text-foreground transition-all duration-200 hover:scale-[1.01] active:scale-98"
            >
              <LogOut className="size-4" />
              {isPending ? 'Signing out...' : 'Sign Out'}
            </Button>
          </div>
        </div>
      </aside>

      {/* Main Workspace Frame */}
      <div className="flex flex-1 flex-col md:pl-64">
        {/* Top Header */}
        <header className="flex h-16 items-center justify-between border-b border-border bg-card/40 backdrop-blur-md px-6 sticky top-0 z-30">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 hover:bg-muted transition-colors duration-200 md:hidden"
              aria-label="Open Sidebar"
            >
              <Menu className="size-5" />
            </button>
            <Logo showWordmark={false} className="md:hidden" />
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground bg-muted/50 border border-border px-2 py-0.5 rounded-md hidden md:inline">
              v1.0 Studio
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5 rounded-full bg-success/10 border border-success/20 px-3 py-1 text-xs font-semibold text-success">
              <span className="size-1.5 rounded-full bg-success animate-pulse" />
              Connected
            </span>
          </div>
        </header>

        {/* Center-focused UI layout container */}
        <div className="flex-1 overflow-y-auto">
          <main className="mx-auto max-w-4xl px-5 py-10 md:py-16 space-y-12">

            {/* Title Section (Improvement 1) */}
            <div className="text-center space-y-2">
              <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
                Welcome back {user.user_metadata.full_name}!
              </h1>
              <p className="text-base text-muted-foreground">
                What would you like to automate today?
              </p>
            </div>

            {/* AI Prompt Card Section (Improvement 2 & 3) */}
            <div className="w-full md:w-[85%] mx-auto space-y-5">
              <form onSubmit={handleGenerateWorkflow} className="space-y-4 rounded-2xl border border-border bg-card p-6 shadow-sm">
                <div className="flex items-center gap-2 border-b border-border pb-3 mb-2">
                  <span className="flex size-7 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Sparkles className="size-4" />
                  </span>
                  <h2 className="text-lg font-bold text-foreground">AI Workflow Generator</h2>
                </div>
                <div className="relative rounded-2xl border border-border bg-card p-1 shadow-sm focus-within:border-primary/50 focus-within:ring-2 focus-within:ring-primary/20 transition-all duration-300 focus-within:shadow-[0_0_20px_rgba(37,99,235,0.08)]">
                  <textarea
                    value={promptInput}
                    onChange={(e) => {
                      setPromptInput(e.target.value)
                      if (errorMessage) setErrorMessage(null)
                    }}
                    disabled={isGenerating}
                    placeholder={`Describe your workflow...\n\nExample:\n"When a PDF is uploaded,\nsummarize it using AI\nand email me the result."`}
                    rows={6}
                    className="w-full resize-none border-0 bg-transparent p-4 text-sm text-foreground placeholder:text-muted-foreground/60 outline-none focus:ring-0 leading-relaxed"
                  />
                  <div className="flex items-center justify-between border-t border-border/80 px-4 py-2.5 bg-muted/20 rounded-b-2xl text-xs text-muted-foreground/80">
                    <span>Supports Stripe, Slack, Shopify, Gmail, HubSpot, Sheets</span>
                    <span className="font-medium">Markdown supported</span>
                  </div>
                </div>

                {/* Validation / error banner */}
                {errorMessage && (
                  <div className="rounded-xl border border-destructive/20 bg-destructive/10 p-3.5 text-xs text-destructive font-semibold">
                    {errorMessage}
                  </div>
                )}

                {/* Simulated build logger */}
                {isGenerating && (
                  <div className="rounded-xl border border-border bg-muted/40 p-4 font-mono text-xs text-muted-foreground space-y-1.5 transition-all">
                    <div className="flex items-center gap-2 text-primary font-semibold mb-1">
                      <RefreshCw className="size-3 animate-spin" />
                      <span>AI Copilot assembling blueprint...</span>
                    </div>
                    {generationLogs.map((log, i) => (
                      <div key={i} className="flex items-center gap-2 text-foreground/90 animate-fade-in">
                        <Check className="size-3 text-success shrink-0" />
                        <span>{log}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Generate & templates action buttons (Improvement 4) */}
                <div className="flex items-center justify-center gap-3 pt-1">
                  <Button
                    type="submit"
                    disabled={isGenerating}
                    className="h-10 px-6 font-semibold shadow-sm transition-all duration-200 hover:scale-[1.02] active:scale-98"
                  >
                    {isGenerating ? (
                      <>
                        <RefreshCw className="size-4 animate-spin mr-1.5" />
                        Generating Workflow...
                      </>
                    ) : (
                      <>
                        <Zap className="size-4 mr-1.5" />
                        Generate Workflow
                      </>
                    )}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      // Autofill a random prompt to browse
                      const randomPrompt = suggestedPrompts[Math.floor(Math.random() * suggestedPrompts.length)].prompt
                      handleSelectPrompt(randomPrompt)
                    }}
                    className="h-10 px-5 border-border transition-all duration-200 hover:bg-muted hover:scale-[1.01] active:scale-98"
                  >
                    Browse Templates
                  </Button>
                </div>

                <p className="text-center text-xs text-muted-foreground/80">
                  FlowPilot AI will understand your request and generate an intelligent workflow automatically.
                </p>
              </form>
            </div>

            {/* Suggested Template Cards Section (Improvement 5) */}
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-border/80 pb-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground/75">
                  Suggested Templates
                </h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {suggestedPrompts.map((item) => (
                  <button
                    key={item.title}
                    type="button"
                    onClick={() => handleSelectPrompt(item.prompt)}
                    disabled={isGenerating}
                    className="flex flex-col text-left h-full rounded-xl border border-border bg-card p-5 shadow-sm hover:border-primary/45 hover:-translate-y-1 hover:shadow-[0_12px_24px_-10px_rgba(37,99,235,0.12)] transition-all duration-300 group"
                  >
                    <div className="flex items-center justify-between w-full">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-primary/10 text-primary uppercase tracking-wide">
                        {item.category}
                      </span>
                    </div>
                    <span className="mt-3.5 text-sm font-bold text-foreground group-hover:text-primary transition-colors">
                      {item.title}
                    </span>
                    <span className="mt-1.5 text-xs text-muted-foreground leading-relaxed flex-1">
                      {item.desc}
                    </span>
                    <span className="mt-4 text-[10px] font-bold text-primary inline-flex items-center gap-1">
                      Use prompt
                      <ArrowRight className="size-3 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Recent Workflows Section with search & status filters (Improvement 6 & 7) */}
            <div className="space-y-5 pt-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/80 pb-3">
                <div className="flex items-center gap-2">
                  <span className="flex size-7 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Activity className="size-4" />
                  </span>
                  <h3 className="text-lg font-bold text-foreground">Recent Workflows</h3>
                </div>
                <span className="text-xs text-muted-foreground">
                  {filteredWorkflows.length} workflows found
                </span>
              </div>

              {/* Search & filters tools */}
              <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center">
                <div className="relative flex-1">
                  <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground/60" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search recent workflows..."
                    className="w-full rounded-xl border border-border bg-card pl-9 pr-4 py-2.5 text-xs text-foreground placeholder:text-muted-foreground/60 outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/20 transition-all duration-300"
                  />
                </div>
                <div className="flex items-center gap-1 border border-border rounded-xl bg-card p-1 self-start md:self-auto overflow-x-auto">
                  {(['All', 'Active', 'Paused', 'Failed'] as const).map((filter) => (
                    <button
                      key={filter}
                      type="button"
                      onClick={() => setStatusFilter(filter)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all duration-200 ${statusFilter === filter
                        ? 'bg-primary text-primary-foreground shadow-sm'
                        : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                        }`}
                    >
                      {filter}
                    </button>
                  ))}
                </div>
              </div>

              {/* Workflows mapping */}
              {isLoading ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <RefreshCw className="size-6 animate-spin text-primary" />
                  <p className="text-xs text-muted-foreground mt-2">Loading workflows...</p>
                </div>
              ) : filteredWorkflows.length === 0 ? (
                <div className="rounded-2xl border border-border border-dashed bg-card/25 py-12 px-6 text-center shadow-inner">
                  <p className="text-sm font-bold text-foreground">No workflows generated yet.</p>
                  <p className="text-xs text-muted-foreground mt-1.5">
                    Describe your first workflow above to get started.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredWorkflows.map((wf) => {
                    const isActive = wf.status === 'Active'
                    const isSelected = wf.id === selectedWorkflowId
                    return (
                      <div
                        key={wf.id}
                        onClick={() => {
                          if (wf.id !== selectedWorkflowId) {
                            setSelectedWorkflowId(wf.id);
                            loadWorkflowDetails(wf.id);
                          }
                        }}
                        className={`group flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border p-4 cursor-pointer transition-all duration-300 hover:shadow-md hover:scale-[1.005] ${isSelected
                          ? 'border-primary bg-primary/[0.02] shadow-[0_8px_30px_rgb(0,0,0,0.04)]'
                          : 'border-border bg-card/60 hover:border-border/80'
                          }`}
                      >
                        <div className="space-y-1.5 flex-1 min-w-0">
                          <div className="flex items-center gap-2.5">
                            <h4 className="text-sm font-bold text-foreground truncate group-hover:text-primary transition-colors">
                              {wf.name}
                            </h4>
                            <span
                              onClick={(e) => handleToggleStatus(wf.id, e)}
                              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold border transition-all hover:scale-105 ${isActive
                                ? 'bg-success/10 text-success border-success/20'
                                : wf.status === 'Failed'
                                  ? 'bg-destructive/10 text-destructive border-destructive/20'
                                  : 'bg-muted text-muted-foreground border-border'
                                }`}
                            >
                              <span className={`size-1.5 rounded-full ${isActive ? 'bg-success animate-pulse' : wf.status === 'Failed' ? 'bg-destructive' : 'bg-muted-foreground'}`} />
                              {wf.status}
                            </span>
                          </div>
                          <p className="text-xs text-muted-foreground truncate leading-relaxed">
                            <span className="font-semibold text-foreground/80">Trigger:</span> {wf.trigger}
                          </p>
                        </div>

                        <div className="flex items-center gap-4 sm:gap-6 border-t sm:border-t-0 border-border/80 pt-3 sm:pt-0 shrink-0 text-xs">
                          <div className="text-left sm:text-right">
                            <p className="text-[9px] font-semibold uppercase tracking-wider text-muted-foreground/60">Success Rate</p>
                            <p className="font-bold text-foreground mt-0.5">{wf.successRate}</p>
                          </div>
                          <div className="text-left sm:text-right">
                            <p className="text-[9px] font-semibold uppercase tracking-wider text-muted-foreground/60">Runs</p>
                            <p className="font-bold text-foreground mt-0.5">{wf.runCount}</p>
                          </div>
                          <div className="text-left sm:text-right">
                            <p className="text-[9px] font-semibold uppercase tracking-wider text-muted-foreground/60">Last Run</p>
                            <p className="font-bold text-foreground mt-0.5">{wf.lastRun}</p>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            {/* Workflow Preview Panel (Improvement 8 & 9) */}
            <div ref={blueprintRef} className="space-y-5 pt-4">
              <div className="flex items-center gap-2 border-b border-border/80 pb-3">
                <span className="flex size-7 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Sparkles className="size-4" />
                </span>
                <h3 className="text-lg font-bold text-foreground">Workflow Preview</h3>
              </div>

              {isPreviewLoading ? (
                <div className="flex flex-col items-center justify-center py-20 text-center rounded-2xl border border-border bg-card/25 shadow-inner">
                  <RefreshCw className="size-8 animate-spin text-primary" />
                  <p className="text-sm text-muted-foreground mt-3">Loading workflow details...</p>
                </div>
              ) : !selectedWorkflow ? (
                /* Empty state / placeholder by default */
                <div className="rounded-2xl border border-border border-dashed bg-card/20 py-16 px-6 text-center shadow-sm">
                  <p className="text-sm font-semibold text-muted-foreground/90">
                    Your generated workflow will appear here after you click Generate Workflow.
                  </p>
                </div>
              ) : (
                /* Render visual nodes Blueprint & specs */
                <div className="space-y-6 animate-fade-in duration-300">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-base font-bold text-foreground">{selectedWorkflow.name}</h4>
                      <p className="text-xs text-muted-foreground">{selectedWorkflow.description || 'Detailed automation schema mapping'}</p>
                    </div>
                    <button
                      onClick={(e) => handleToggleStatus(selectedWorkflow.id, e)}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition-all hover:scale-105 ${selectedWorkflow.status === 'Active'
                        ? 'bg-success/15 text-success border-success/30'
                        : 'bg-muted text-muted-foreground border-border'
                        }`}
                    >
                      <span className={`size-1.5 rounded-full ${selectedWorkflow.status === 'Active' ? 'bg-success' : 'bg-muted-foreground'}`} />
                      {selectedWorkflow.status === 'Active' ? 'Deactivate Flow' : 'Activate Flow'}
                    </button>
                  </div>

                  {/* AI Specs Metrics (Improvement 5) */}
                  <div className="grid grid-cols-3 gap-3">
                    <div className="rounded-xl border border-border bg-card px-3.5 py-3 shadow-sm text-left hover:shadow-md hover:-translate-y-0.5 transition-all duration-300">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/70">AI Confidence</p>
                      <p className="text-base font-extrabold text-primary mt-1">{selectedWorkflow.confidence}</p>
                    </div>
                    <div className="rounded-xl border border-border bg-card px-3.5 py-3 shadow-sm text-left hover:shadow-md hover:-translate-y-0.5 transition-all duration-300">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/70">Est. Exec Time</p>
                      <p className="text-base font-extrabold text-foreground mt-1">{selectedWorkflow.execTime}</p>
                    </div>
                    <div className="rounded-xl border border-border bg-card px-3.5 py-3 shadow-sm text-left hover:shadow-md hover:-translate-y-0.5 transition-all duration-300">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/70">Complexity</p>
                      <p className={`text-base font-extrabold mt-1 ${selectedWorkflow.complexity === 'High' ? 'text-destructive' : selectedWorkflow.complexity === 'Medium' ? 'text-accent' : 'text-success'}`}>
                        {selectedWorkflow.complexity}
                      </p>
                    </div>
                  </div>

                  {/* Visual Node Diagram */}
                  <div className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
                    <div className="flex items-center gap-2 border-b border-border px-4 py-3 bg-muted/10">
                      <span className="flex gap-1" aria-hidden="true">
                        <span className="size-2 rounded-full bg-border" />
                        <span className="size-2 rounded-full bg-border" />
                        <span className="size-2 rounded-full bg-border" />
                      </span>
                      <div className="ml-2 flex items-center gap-1.5 rounded-md bg-muted px-2.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                        <Sparkles className="size-2.5 text-primary" />
                        Flow Schema
                      </div>
                      <span className="ml-auto flex items-center gap-1 text-[10px] text-muted-foreground">
                        <Clock className="size-2.5" />
                        Autosaved
                      </span>
                    </div>

                    <div className="h-[450px] w-full bg-[#0b1120] relative">
                      {selectedWorkflowJson ? (
                        <FlowCanvas 
                          workflowJson={selectedWorkflowJson} 
                          onSave={handleSaveWorkflowJson} 
                        />
                      ) : (
                        <div className="flex items-center justify-center h-full text-xs text-muted-foreground">
                          Loading Flow Builder...
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Sandbox Run Test Trigger */}
                  <div className="rounded-xl border border-border bg-card p-4 shadow-sm flex flex-col gap-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="text-xs space-y-0.5">
                        <p className="font-bold text-foreground">Trigger Agent Sandbox Test</p>
                        <p className="text-muted-foreground">Upload a PDF and run the workflow</p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          onClick={handleRunTest}
                          disabled={selectedWorkflow.status === 'Failed' || isTesting}
                          className="h-9 font-semibold border-border transition-all duration-200 hover:scale-[1.01] active:scale-98 bg-primary text-primary-foreground hover:bg-primary/90"
                        >
                          {isTesting ? 'Running...' : '▶ Execute Workflow'}
                        </Button>
                        <Button
                          variant="outline"
                          onClick={() => window.open('https://supabase.com', '_blank')}
                          disabled={isTesting}
                          className="h-9 px-3 border-border transition-all duration-200 hover:bg-muted hover:scale-[1.01] active:scale-98"
                          aria-label="Open DB Schema"
                        >
                          <ExternalLink className="size-3.5 text-muted-foreground" />
                        </Button>
                      </div>
                    </div>
                    
                    {/* PDF File Upload Input */}
                    <div className="flex flex-col sm:flex-row sm:items-center gap-3 border-t border-border/40 pt-3">
                      <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 min-w-24">Upload PDF Document</label>
                      <div className="flex items-center gap-3 w-full sm:w-auto">
                        <input
                          type="file"
                          accept=".pdf"
                          disabled={isTesting}
                          onChange={(e) => {
                            const file = e.target.files?.[0] || null
                            setSelectedFile(file)
                          }}
                          className="text-xs text-slate-400 file:mr-3 file:py-1.5 file:px-3 file:rounded-xl file:border file:border-white/10 file:text-xs file:font-semibold file:bg-white/5 file:text-slate-200 hover:file:bg-white/10 cursor-pointer"
                        />
                        <Button
                          id="mock-pdf-btn"
                          type="button"
                          variant="outline"
                          disabled={isTesting}
                          onClick={() => {
                            const mockFile = new File([new ArrayBuffer(100)], "test.pdf", { type: "application/pdf" });
                            setSelectedFile(mockFile);
                          }}
                          className="h-8 text-[10px] font-semibold border-white/10 bg-white/5 text-slate-200 hover:bg-white/10 shrink-0"
                        >
                          Mock test.pdf
                        </Button>
                        {selectedFile && (
                          <span className="text-[10px] text-success font-medium flex items-center gap-1 shrink-0">
                            ✓ {selectedFile.name} ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Execution Terminal */}
                  {(isTesting || testResult) && (
                    <div className="rounded-xl border border-border bg-[#0b1120] text-slate-300 p-5 space-y-4 font-mono text-xs shadow-inner animate-fade-in">
                      <div className="flex items-center justify-between border-b border-white/10 pb-3">
                        <div className="flex items-center gap-2">
                          <span className={`size-2.5 rounded-full ${
                            isTesting 
                              ? 'bg-yellow-500 animate-ping' 
                              : testResult?.status === 'Success' 
                                ? 'bg-success' 
                                : 'bg-destructive'
                          }`} />
                          <span className="font-semibold text-slate-200">Sandbox Console Output</span>
                        </div>
                        <span className="text-slate-500 font-semibold">
                          {isTesting 
                            ? 'Running...' 
                            : `${testResult?.status === 'Success' ? 'Success' : 'Failed'} (${testResult?.durationMs}ms)`
                          }
                        </span>
                      </div>

                      {/* Progress Bar */}
                      {isTesting && (
                        <div className="space-y-1.5">
                          <div className="flex justify-between text-[10px] text-slate-400">
                            <span>Progress: {selectedWorkflow.nodes.length > 0 ? Math.min(100, Math.round(((activeStep + 1) / selectedWorkflow.nodes.length) * 100)) : 0}%</span>
                            <span>Node {activeStep + 1} of {selectedWorkflow.nodes.length}</span>
                          </div>
                          <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                            <div 
                              className="bg-primary h-1.5 rounded-full transition-all duration-300 ease-out" 
                              style={{ width: `${selectedWorkflow.nodes.length > 0 ? Math.min(100, Math.round(((activeStep + 1) / selectedWorkflow.nodes.length) * 100)) : 0}%` }}
                            />
                          </div>
                        </div>
                      )}

                      {/* Node Pipeline Steps */}
                      <div className="space-y-2 py-1 max-h-48 overflow-y-auto scrollbar-thin scrollbar-thumb-white/10">
                        {selectedWorkflow.nodes.map((node, i) => {
                          const failedNodeIndex = testResult?.status === 'Failed'
                            ? selectedWorkflow.nodes.findIndex((n: any) => String(n.id || n.label) === String(testResult.failedNodeId))
                            : -1;

                          let stepStatus: 'idle' | 'executing' | 'completed' | 'failed' | 'skipped' = 'idle';
                          
                          if (isTesting) {
                            if (i < activeStep) stepStatus = 'completed';
                            else if (i === activeStep) stepStatus = 'executing';
                            else stepStatus = 'idle';
                          } else if (testResult) {
                            if (testResult.status === 'Success') {
                              stepStatus = 'completed';
                            } else {
                              const failedIndex = failedNodeIndex !== -1 ? failedNodeIndex : activeStep;
                              if (i < failedIndex) stepStatus = 'completed';
                              else if (i === failedIndex) stepStatus = 'failed';
                              else stepStatus = 'skipped';
                            }
                          }

                          return (
                            <div key={node.label} className="flex items-center gap-3">
                              {stepStatus === 'completed' ? (
                                <span className="flex size-4 items-center justify-center rounded-full bg-success/20 text-success text-[10px] font-bold">✓</span>
                              ) : stepStatus === 'failed' ? (
                                <span className="flex size-4 items-center justify-center rounded-full bg-destructive/20 text-destructive text-[10px] font-bold">✗</span>
                              ) : stepStatus === 'executing' ? (
                                <span className="size-4 animate-spin rounded-full border border-yellow-500 border-t-transparent" />
                              ) : (
                                <span className="size-4 rounded-full bg-slate-800 border border-slate-700" />
                              )}
                              <span className={`text-[11px] ${
                                stepStatus === 'executing' 
                                  ? 'text-yellow-500 font-semibold' 
                                  : stepStatus === 'completed' 
                                    ? 'text-slate-200' 
                                    : stepStatus === 'failed' 
                                      ? 'text-destructive font-semibold' 
                                      : 'text-slate-500'
                              }`}>
                                {node.label}
                                {stepStatus === 'executing' && ' - ✔ Running'}
                                {stepStatus === 'completed' && ' - ✔ Completed'}
                                {stepStatus === 'failed' && ' - ✔ Failed'}
                                {stepStatus === 'skipped' && ' - ✔ Skipped'}
                              </span>
                            </div>
                          )
                        })}
                      </div>

                      {/* System Logs console */}
                      {testResult?.logs && testResult.logs.length > 0 && (
                        <div className="border-t border-white/10 pt-3 space-y-2">
                          <div className="flex items-center justify-between">
                            <button
                              type="button"
                              onClick={() => setIsLogsExpanded(!isLogsExpanded)}
                              className="text-[10px] font-bold text-slate-400 flex items-center gap-1 hover:text-slate-200 transition-colors uppercase tracking-wide font-sans"
                            >
                              {isLogsExpanded ? <ChevronUp className="size-3" /> : <ChevronDown className="size-3" />}
                              Detailed System Logs
                            </button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={handleDownloadLogs}
                              className="h-6 px-2 text-[9px] border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 flex items-center gap-1 font-sans font-semibold"
                            >
                              <Download className="size-3" />
                              Download Logs
                            </Button>
                          </div>

                          {isLogsExpanded && (
                            <div className="max-h-36 overflow-y-auto space-y-1 scrollbar-thin scrollbar-thumb-white/10 text-[10px] bg-black/30 rounded-xl p-3 border border-white/5 font-mono">
                              {testResult.logs.map((log, idx) => {
                                let logText = "";
                                let colorClass = "text-slate-300";
                                
                                if (typeof log === 'string') {
                                  logText = log;
                                } else if (log && typeof log === 'object') {
                                  const time = log.timestamp 
                                    ? new Date(log.timestamp).toLocaleTimeString("en-US", { hour12: false })
                                    : new Date().toLocaleTimeString("en-US", { hour12: false });
                                  const level = String(log.level || 'info').toUpperCase();
                                  logText = `[${time}] ${level}: ${log.message}`;
                                  
                                  if (level === 'ERROR') colorClass = "text-destructive font-semibold";
                                  else if (level === 'WARN') colorClass = "text-yellow-500/90";
                                  else if (level === 'INFO') colorClass = "text-slate-400";
                                }

                                if (logText.includes("ERROR:")) colorClass = "text-destructive font-semibold";
                                else if (logText.includes("WARN:")) colorClass = "text-yellow-500/90";
                                else if (logText.includes("INFO:")) colorClass = "text-slate-400";

                                return (
                                  <div key={idx} className={`leading-relaxed whitespace-pre-wrap ${colorClass}`}>
                                    {logText}
                                  </div>
                                );
                              })}
                              <div ref={logsEndRef} />
                            </div>
                          )}
                        </div>
                      )}

                      {/* Validation Error Card */}
                      {testResult && testResult.status === 'Failed' && (
                        <div className="border-t border-white/10 pt-4 mt-4 space-y-3">
                          <p className="text-[10px] font-extrabold text-destructive flex items-center gap-1.5 uppercase tracking-wider">
                            <AlertTriangle className="size-3.5" />
                            Workflow Execution Error
                          </p>
                          <div className="bg-destructive/10 border border-destructive/20 rounded-xl p-4 flex items-start gap-3">
                            <div className="size-8 rounded-lg bg-destructive/20 flex items-center justify-center text-destructive shrink-0 mt-0.5">
                              <X className="size-5" />
                            </div>
                            <div className="space-y-1">
                              <h4 className="text-xs font-bold text-slate-100">Validation Failed</h4>
                              <p className="text-[11px] text-slate-300 leading-relaxed">
                                {testResult.error?.message || "Workflow execution failed. Please verify configuration and inputs."}
                              </p>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* PDF Analysis Result Summary */}
                      {testResult && testResult.status === 'Success' && testResult.aiSummary && (
                        <div className="border-t border-white/10 pt-4 mt-4 space-y-3">
                          <p className="text-[10px] font-extrabold text-primary flex items-center gap-1.5 uppercase tracking-wider">
                            <Sparkles className="size-3.5" />
                            PDF AI Summary Results
                          </p>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-white/[0.02] border border-white/5 rounded-xl p-3 text-[11px]">
                            <div>
                              <span className="text-slate-500 font-medium">File Name</span>
                              <p className="text-slate-200 font-bold truncate mt-0.5">{testResult.pdfName || 'N/A'}</p>
                            </div>
                            <div>
                              <span className="text-slate-500 font-medium">Page Count</span>
                              <p className="text-slate-200 font-bold mt-0.5">{testResult.pdfPageCount || 'N/A'}</p>
                            </div>
                            <div>
                              <span className="text-slate-500 font-medium">Word Count</span>
                              <p className="text-slate-200 font-bold mt-0.5">{testResult.pdfWordCount || 'N/A'}</p>
                            </div>
                          </div>

                          {/* Integrations dispatch states */}
                          {(testResult.driveStatus || testResult.emailStatus) && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-white/[0.02] border border-white/5 rounded-xl p-3 text-[11px]">
                              {testResult.driveStatus && (
                                <div className="space-y-1">
                                  <span className="text-slate-500 font-medium flex items-center gap-1">
                                    <HardDrive className="size-3 text-success" />
                                    Google Drive Status
                                  </span>
                                  <p className="text-slate-200 font-bold flex items-center gap-2 mt-0.5">
                                    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-bold border ${
                                      testResult.driveStatus === 'completed' 
                                        ? 'bg-success/10 text-success border-success/20'
                                        : 'bg-destructive/10 text-destructive border-destructive/20'
                                    }`}>
                                      {testResult.driveStatus.toUpperCase()}
                                    </span>
                                    {testResult.driveUrl && (
                                      <a
                                        href={testResult.driveUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-primary hover:text-primary/80 flex items-center gap-0.5 text-[10px] font-sans"
                                      >
                                        <ExternalLink className="size-3" />
                                        Open Link
                                      </a>
                                    )}
                                  </p>
                                </div>
                              )}
                              {testResult.emailStatus && (
                                <div className="space-y-1">
                                  <span className="text-slate-500 font-medium flex items-center gap-1">
                                    <Mail className="size-3 text-primary" />
                                    Gmail Status
                                  </span>
                                  <p className="text-slate-200 font-bold mt-0.5">
                                    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-bold border ${
                                      testResult.emailStatus === 'completed' 
                                        ? 'bg-success/10 text-success border-success/20'
                                        : 'bg-destructive/10 text-destructive border-destructive/20'
                                    }`}>
                                      {testResult.emailStatus.toUpperCase()}
                                    </span>
                                    {testResult.recipient && (
                                      <span className="text-slate-400 text-[10px] ml-2 truncate max-w-[150px] inline-block align-bottom font-normal">
                                        to: {testResult.recipient}
                                      </span>
                                    )}
                                  </p>
                                </div>
                              )}
                            </div>
                          )}

                          <div className="bg-white/[0.02] border border-white/5 rounded-xl p-3.5 space-y-1.5">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">AI Generated Summary</span>
                            <div className="text-[11px] text-slate-200 leading-relaxed bg-black/25 rounded-lg p-2.5 border border-white/5 whitespace-pre-wrap font-sans">
                              {testResult.aiSummary}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

          </main>
        </div>
      </div>
    </div>
  )
}
